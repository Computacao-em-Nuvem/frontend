"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FolderKanban, FolderPlus, Loader2, Lock, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { api, ApiClientError } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { CategoryCard } from "@/components/categories/CategoryCard";
import { CategoryFormModal } from "@/components/categories/CategoryFormModal";
import type { Category } from "@/types/api";

export default function CategoriesPage() {
  const { isAuthenticated } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadCategories = useCallback(async (queryText?: string) => {
    setIsLoading(true);
    try {
      const response = await api.categories.list({ q: queryText || undefined, per_page: 100 });
      setCategories(response.data);
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Não foi possível carregar as categorias.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSearch = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    loadCategories(search);
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (name: string) => {
    setIsSaving(true);
    try {
      if (editingCategory) {
        await api.categories.update(editingCategory.id, name);
        toast.success("Categoria atualizada com sucesso!");
      } else {
        await api.categories.create(name);
        toast.success("Nova categoria cadastrada!");
      }
      setIsModalOpen(false);
      loadCategories(search);
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Erro ao salvar categoria.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    if (!window.confirm(`Deseja realmente excluir a categoria "${category.name}"?`)) return;

    try {
      await api.categories.remove(category.id);
      toast.success(`Categoria "${category.name}" removida.`);
      loadCategories(search);
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Não foi possível excluir a categoria.");
      }
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <FolderKanban className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            Categorias de Produtos
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Organize os departamentos e linhas de periféricos da loja</p>
        </div>

        {isAuthenticated ? (
          <button type="button" onClick={openCreateModal} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-colors">
            <Plus className="h-4 w-4" />
            Nova Categoria
          </button>
        ) : (
          <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors">
            <Lock className="h-3.5 w-3.5 text-indigo-500" />
            Entre como operador para gerenciar
          </Link>
        )}
      </div>

      <form onSubmit={handleSearch} className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar categoria pelo nome..." className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
        </div>
        <button type="submit" className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors">Filtrar</button>
      </form>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400 mb-3" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Carregando categorias...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 py-16 px-4 text-center">
          <FolderPlus className="h-10 w-10 text-slate-400 mb-3" />
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">Nenhuma categoria encontrada</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1">Cadastre categorias como Mouses, Teclados Mecânicos, Monitores ou Headsets para classificar os produtos.</p>
          {isAuthenticated && (
            <button type="button" onClick={openCreateModal} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors">
              <Plus className="h-4 w-4" />
              Criar primeira categoria
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} isAuthenticated={isAuthenticated} onEdit={openEditModal} onDelete={handleDeleteCategory} />
          ))}
        </div>
      )}

      <CategoryFormModal isOpen={isModalOpen} editingCategory={editingCategory} isSaving={isSaving} onClose={() => setIsModalOpen(false)} onSave={handleSaveCategory} />
    </main>
  );
}
