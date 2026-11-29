"use client";

import { Edit2, Trash2 } from "lucide-react";
import type { Category } from "@/types/api";

interface CategoryCardProps {
  category: Category;
  isAuthenticated: boolean;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export function CategoryCard({ category, isAuthenticated, onEdit, onDelete }: CategoryCardProps) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-indigo-500/40 transition-colors">
      <div>
        <span className="inline-block rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">ID #{category.id}</span>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{category.name}</h3>
        {category.created_at && (
          <p className="text-xs text-slate-400 mt-1">Criada em {new Date(category.created_at).toLocaleDateString("pt-BR")}</p>
        )}
      </div>

      {isAuthenticated && (
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => onEdit(category)} title="Editar nome" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => onDelete(category)} title="Excluir categoria" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-900 transition-colors">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
