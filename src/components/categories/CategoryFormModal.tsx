"use client";

import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import type { Category } from "@/types/api";

interface CategoryFormModalProps {
  isOpen: boolean;
  editingCategory: Category | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
}

export function CategoryFormModal({ isOpen, editingCategory, isSaving, onClose, onSave }: CategoryFormModalProps) {
  const [categoryName, setCategoryName] = useState("");

  useEffect(() => {
    setCategoryName(editingCategory ? editingCategory.name : "");
  }, [editingCategory, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSave(categoryName);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{editingCategory ? "Editar Categoria" : "Nova Categoria"}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="categoryName" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nome da categoria</label>
            <input id="categoryName" type="text" required maxLength={80} value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Ex.: Teclados Mecânicos" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">Cancelar</button>
            <button type="submit" disabled={isSaving} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white">
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingCategory ? "Salvar Alterações" : "Criar Categoria"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
