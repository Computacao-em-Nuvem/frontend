"use client";

import { AlertTriangle, Boxes, DollarSign, Package } from "lucide-react";

interface InventoryStatsCardsProps {
  totalSkus: number;
  categoriesCount: number;
  totalUnits: number;
  totalInventoryValue: number;
  lowStockCount: number;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

export function InventoryStatsCards({ totalSkus, categoriesCount, totalUnits, totalInventoryValue, lowStockCount }: InventoryStatsCardsProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Produtos no Catálogo</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Package className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{totalSkus}</p>
        <p className="mt-1 text-[11px] text-slate-400">{categoriesCount} categorias cadastradas</p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Unidades em Estoque</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <Boxes className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{totalUnits} <span className="text-xs font-normal text-slate-400">un.</span></p>
        <p className="mt-1 text-[11px] text-slate-400">Soma dos itens exibidos na página</p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Valor em Estoque</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{formatBRL(totalInventoryValue)}</p>
        <p className="mt-1 text-[11px] text-slate-400">Cálculo automático (Preço × Saldo)</p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Alerta de Reposição</span>
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${lowStockCount > 0 ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : "bg-slate-100 dark:bg-slate-800 text-slate-400"}`}>
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{lowStockCount}</p>
        <p className="mt-1 text-[11px] text-slate-400">Itens com menos de 5 unidades</p>
      </div>
    </section>
  );
}
