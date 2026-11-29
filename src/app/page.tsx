"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, FolderPlus, Loader2, Lock, Package, PackagePlus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { api, ApiClientError } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { InventoryStatsCards } from "@/components/products/InventoryStatsCards";
import { ProductFilterBar } from "@/components/products/ProductFilterBar";
import type { Category, PaginationMeta, Product } from "@/types/api";

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, per_page: 12, total: 0, pages: 1 });
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [page, setPage] = useState(1);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      const res = await api.categories.list({ per_page: 100 });
      setCategories(res.data);
    } catch {
      setCategories([]);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.products.list({
        q: searchQuery || undefined,
        category_id: selectedCategoryId || undefined,
        min_price: minPrice !== "" ? minPrice : undefined,
        max_price: maxPrice !== "" ? maxPrice : undefined,
        include_inactive: includeInactive,
        page,
        per_page: 12,
      });
      setProducts(res.data);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Não foi possível carregar o catálogo de produtos.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCategoryId, minPrice, maxPrice, includeInactive, page]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.active);
    const totalUnits = activeProducts.reduce((acc, p) => acc + p.quantity, 0);
    const totalInventoryValue = activeProducts.reduce((acc, p) => acc + p.price * p.quantity, 0);
    const lowStockCount = activeProducts.filter((p) => p.quantity < 5).length;

    return {
      totalSkus: meta.total || products.length,
      totalUnits,
      totalInventoryValue,
      lowStockCount,
    };
  }, [products, meta.total]);

  const handleFilterSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    loadProducts();
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setIncludeInactive(false);
    setPage(1);
  };

  const handleOpenCreateProduct = () => {
    if (categories.length === 0) {
      toast.info("Cadastre ao menos uma categoria antes de criar um produto.");
      return;
    }
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Catálogo & Controle de Estoque</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Consulte periféricos, acompanhe indicadores de saldo e registre entradas e saídas</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={loadProducts} title="Atualizar lista" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors">
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Atualizar</span>
          </button>

          {isAuthenticated ? (
            <>
              <Link href="/categorias" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors">
                <FolderPlus className="h-4 w-4 text-indigo-500" />
                <span>Categorias</span>
              </Link>
              <button type="button" onClick={handleOpenCreateProduct} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition-colors">
                <PackagePlus className="h-4 w-4" />
                <span>Novo Produto</span>
              </button>
            </>
          ) : (
            <Link href="/login" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors">
              <Lock className="h-3.5 w-3.5 text-indigo-500" />
              <span>Entrar para gerenciar estoque</span>
            </Link>
          )}
        </div>
      </div>

      <InventoryStatsCards totalSkus={stats.totalSkus} categoriesCount={categories.length} totalUnits={stats.totalUnits} totalInventoryValue={stats.totalInventoryValue} lowStockCount={stats.lowStockCount} />

      <ProductFilterBar
        searchQuery={searchQuery}
        selectedCategoryId={selectedCategoryId}
        minPrice={minPrice}
        maxPrice={maxPrice}
        includeInactive={includeInactive}
        categories={categories}
        onSearchQueryChange={setSearchQuery}
        onCategoryChange={(val) => { setSelectedCategoryId(val); setPage(1); }}
        onMinPriceChange={setMinPrice}
        onMaxPriceChange={setMaxPrice}
        onIncludeInactiveChange={(checked) => { setIncludeInactive(checked); setPage(1); }}
        onSubmit={handleFilterSubmit}
        onClear={handleClearFilters}
      />
    </main>
  );
}
