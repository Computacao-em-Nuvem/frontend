"use client";

import { ArrowLeftRight, Edit2, PowerOff } from "lucide-react";
import type { Product } from "@/types/api";

interface ProductCardProps {
  product: Product;
  isAuthenticated: boolean;
  onMoveStock: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDeactivate: (product: Product) => void;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

export function ProductCard({ product, isAuthenticated, onMoveStock, onEdit, onDeactivate }: ProductCardProps) {
  const isOutOfStock = product.quantity === 0;
  const isLowStock = product.quantity > 0 && product.quantity < 5;

  return (
    <div className={`flex flex-col justify-between rounded-2xl border bg-white dark:bg-slate-900 p-5 shadow-sm transition-all ${!product.active ? "border-slate-200/60 dark:border-slate-800/60 opacity-65" : "border-slate-200 dark:border-slate-800 hover:border-indigo-500/40"}`}>
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-mono font-medium text-slate-600 dark:text-slate-300">{product.sku}</span>

          {!product.active ? (
            <span className="inline-flex items-center rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">Inativo</span>
          ) : isOutOfStock ? (
            <span className="inline-flex items-center rounded-full bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">Esgotado</span>
          ) : isLowStock ? (
            <span className="inline-flex items-center rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">Estoque Baixo ({product.quantity} un.)</span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Em Estoque ({product.quantity} un.)</span>
          )}
        </div>

        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">{product.category_name || `Categoria #${product.category_id}`}</p>
        <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2">{product.name}</h3>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <span className="text-[11px] text-slate-400 block">Preço unitário</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">{formatBRL(product.price)}</span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Saldo atual</span>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{product.quantity} unidades</span>
          </div>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-2">
            <button type="button" disabled={!product.active} onClick={() => onMoveStock(product)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 px-3 py-2 text-xs font-semibold text-white transition-colors">
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Movimentar Estoque</span>
            </button>
            <button type="button" onClick={() => onEdit(product)} title="Editar produto" className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              <Edit2 className="h-3.5 w-3.5" />
            </button>
            {product.active && (
              <button type="button" onClick={() => onDeactivate(product)} title="Inativar produto" className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-900 transition-colors">
                <PowerOff className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
