"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, FolderPlus, Loader2, Lock, Package, PackagePlus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { api, ApiClientError } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { InventoryStatsCards } from "@/components/products/InventoryStatsCards";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductFilterBar } from "@/components/products/ProductFilterBar";
import { ProductFormModal } from "@/components/products/ProductFormModal";
import { StockMovementModal } from "@/components/products/StockMovementModal";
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
  const [debouncedFilters, setDebouncedFilters] = useState({ q: "", minPrice: "", maxPrice: "" });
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters((prev) => {
        if (prev.q === searchQuery && prev.minPrice === minPrice && prev.maxPrice === maxPrice) {
          return prev;
        }
        setPage(1);
        return { q: searchQuery, minPrice, maxPrice };
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, minPrice, maxPrice]);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.products.list({
        q: debouncedFilters.q || undefined,
        category_id: selectedCategoryId || undefined,
        min_price: debouncedFilters.minPrice !== "" ? debouncedFilters.minPrice : undefined,
        max_price: debouncedFilters.maxPrice !== "" ? debouncedFilters.maxPrice : undefined,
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
  }, [debouncedFilters, selectedCategoryId, includeInactive, page]);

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
    const isSynced =
      debouncedFilters.q === searchQuery &&
      debouncedFilters.minPrice === minPrice &&
      debouncedFilters.maxPrice === maxPrice;
    if (isSynced && page === 1) {
      loadProducts();
    } else {
      setDebouncedFilters({ q: searchQuery, minPrice, maxPrice });
      setPage(1);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setDebouncedFilters({ q: "", minPrice: "", maxPrice: "" });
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

  const handleOpenEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleDeactivateProduct = async (product: Product) => {
    if (!window.confirm(`Deseja inativar o produto "${product.name}" (${product.sku})?`)) return;

    try {
      await api.products.deactivate(product.id);
      toast.success(`Produto "${product.name}" inativado.`);
      loadProducts();
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Não foi possível inativar o produto.");
      }
    }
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

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-20">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400 mb-3" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Carregando catálogo de periféricos...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 py-16 px-4 text-center">
          <Package className="h-11 w-11 text-slate-400 mb-3" />
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">Nenhum produto encontrado</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mt-1">
            {categories.length === 0
              ? "Comece criando uma categoria (ex.: Mouses, Teclados, Monitores) e em seguida adicione os produtos ao catálogo."
              : "Tente ajustar os filtros de busca ou cadastre um novo produto no catálogo."}
          </p>
          {isAuthenticated && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {categories.length === 0 ? (
                <Link href="/categorias" className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors">
                  <FolderPlus className="h-4 w-4" />
                  Criar primeira categoria
                </Link>
              ) : (
                <button type="button" onClick={handleOpenCreateProduct} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors">
                  <PackagePlus className="h-4 w-4" />
                  Cadastrar Produto
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} isAuthenticated={isAuthenticated} onMoveStock={setStockModalProduct} onEdit={handleOpenEditProduct} onDeactivate={handleDeactivateProduct} />
            ))}
          </div>

          {meta.pages > 1 && (
            <div className="mt-8 flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Página <strong className="text-slate-900 dark:text-white">{meta.page}</strong> de <strong className="text-slate-900 dark:text-white">{meta.pages}</strong> ({meta.total} produtos)
              </span>
              <div className="flex items-center gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Anterior
                </button>
                <button type="button" disabled={page >= meta.pages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800">
                  Próxima
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <ProductFormModal isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)} onSuccess={loadProducts} categories={categories} editingProduct={editingProduct} />

      <StockMovementModal product={stockModalProduct} onClose={() => setStockModalProduct(null)} onSuccess={loadProducts} />
    </main>
  );
}
