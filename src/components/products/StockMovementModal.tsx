"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, History, Loader2, PackageCheck, X } from "lucide-react";
import { toast } from "sonner";
import { api, ApiClientError } from "@/services/api";
import type { Product, StockMovement, StockMovementType } from "@/types/api";

interface StockMovementModalProps {
  product: Product | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function StockMovementModal({ product, onClose, onSuccess }: StockMovementModalProps) {
  const [type, setType] = useState<StockMovementType>("IN");
  const [quantity, setQuantity] = useState("1");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const loadHistory = useCallback(async (productId: number) => {
    setIsLoadingHistory(true);
    try {
      const response = await api.products.listMovements(productId, 1, 15);
      setMovements(response.data);
    } catch {
      setMovements([]);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (product) {
      setType("IN");
      setQuantity("1");
      loadHistory(product.id);
    }
  }, [product, loadHistory]);

  if (!product) return null;

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      toast.error("Informe uma quantidade inteira maior ou igual a 1.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await api.products.moveStock(product.id, type, qty);
      toast.success(
        type === "IN"
          ? `Entrada de +${qty} un. registrada! Novo saldo: ${result.quantity} un.`
          : `Saída de -${qty} un. registrada! Novo saldo: ${result.quantity} un.`
      );
      onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Não foi possível registrar a movimentação de estoque.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Movimentação de Estoque</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{product.name} <span className="font-mono">({product.sku})</span></p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Saldo disponível atual</span>
          <span className="text-lg font-bold text-slate-900 dark:text-white">{product.quantity} <span className="text-xs font-normal text-slate-500">un.</span></span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setType("IN")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-all ${type === "IN" ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
              <ArrowDownLeft className="h-4 w-4" />
              Entrada / Reposição
            </button>
            <button type="button" onClick={() => setType("OUT")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-all ${type === "OUT" ? "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400" : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
              <ArrowUpRight className="h-4 w-4" />
              Saída / Venda
            </button>
          </div>

          <div>
            <label htmlFor="stock-qty" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Quantidade a movimentar</label>
            <input id="stock-qty" type="number" min="1" step="1" required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
          </div>

          <button type="submit" disabled={isSubmitting} className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-60 ${type === "IN" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-amber-600 hover:bg-amber-500"}`}>
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{type === "IN" ? "Confirmar Entrada no Estoque" : "Confirmar Saída do Estoque"}</span>
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex-1 overflow-y-auto">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
            <History className="h-3.5 w-3.5 text-indigo-500" />
            <span>Últimas Movimentações deste Produto</span>
          </div>

          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-6 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Carregando histórico...
            </div>
          ) : movements.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">Nenhuma movimentação registrada ainda.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {movements.map((mov) => (
                <div key={mov.id} className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${mov.type === "IN" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-600 dark:text-amber-400"}`}>
                      {mov.type === "IN" ? "+ Entrada" : "- Saída"}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{mov.quantity} un.</span>
                  </div>
                  <div className="text-right text-[11px] text-slate-400">
                    <span>Operador #{mov.user_id}</span>
                    {mov.created_at && <span className="ml-2">• {new Date(mov.created_at).toLocaleString("pt-BR")}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
