"use client";

import { Filter, Search } from "lucide-react";
import type { Category } from "@/types/api";

interface ProductFilterBarProps {
  searchQuery: string;
  selectedCategoryId: string;
  minPrice: string;
  maxPrice: string;
  includeInactive: boolean;
  categories: Category[];
  onSearchQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onIncludeInactiveChange: (checked: boolean) => void;
  onSubmit: (e: React.SyntheticEvent<HTMLFormElement>) => void;
  onClear: () => void;
}

export function ProductFilterBar({
  searchQuery,
  selectedCategoryId,
  minPrice,
  maxPrice,
  includeInactive,
  categories,
  onSearchQueryChange,
  onCategoryChange,
  onMinPriceChange,
  onMaxPriceChange,
  onIncludeInactiveChange,
  onSubmit,
  onClear,
}: ProductFilterBarProps) {
  const hasActiveFilters = Boolean(searchQuery || selectedCategoryId || minPrice || maxPrice || includeInactive);

  return (
    <form onSubmit={onSubmit} className="mb-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-4">
          <label htmlFor="filter-q" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Buscar por nome ou código SKU</label>
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input id="filter-q" type="text" value={searchQuery} onChange={(e) => onSearchQueryChange(e.target.value)} placeholder="Ex.: Mouse, Teclado, MOUSE-001..." className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none" />
          </div>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="filter-cat" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Categoria</label>
          <select id="filter-cat" value={selectedCategoryId} onChange={(e) => onCategoryChange(e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none">
            <option value="">Todas as categorias</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-min" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Preço Mín. (R$)</label>
          <input id="filter-min" type="number" step="0.01" min="0" value={minPrice} onChange={(e) => onMinPriceChange(e.target.value)} placeholder="0,00" className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none" />
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-max" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">Preço Máx. (R$)</label>
          <input id="filter-max" type="number" step="0.01" min="0" value={maxPrice} onChange={(e) => onMaxPriceChange(e.target.value)} placeholder="9999,00" className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none" />
        </div>

        <div className="lg:col-span-1 flex gap-1.5">
          <button type="submit" className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition-colors">
            <Filter className="h-3.5 w-3.5" />
            <span>Filtrar</span>
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
          <input type="checkbox" checked={includeInactive} onChange={(e) => onIncludeInactiveChange(e.target.checked)} className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
          <span>Exibir também produtos inativos</span>
        </label>

        {hasActiveFilters && (
          <button type="button" onClick={onClear} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">Limpar filtros</button>
        )}
      </div>
    </form>
  );
}
