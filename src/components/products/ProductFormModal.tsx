"use client";

import { useEffect, useState } from "react";
import { Loader2, PackagePlus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { api, ApiClientError } from "@/services/api";
import type { Category, Product } from "@/types/api";

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categories: Category[];
  editingProduct: Product | null;
}

export function ProductFormModal({ isOpen, onClose, onSuccess, categories, editingProduct }: ProductFormModalProps) {
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [quantity, setQuantity] = useState("0");
  const [active, setActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setSku(editingProduct.sku);
      setName(editingProduct.name);
      setPrice(String(editingProduct.price));
      setCategoryId(String(editingProduct.category_id));
      setActive(editingProduct.active);
    } else {
      setSku("");
      setName("");
      setPrice("");
      setCategoryId(categories[0]?.id ? String(categories[0].id) : "");
      setQuantity("0");
      setActive(true);
    }
  }, [editingProduct, categories, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericCategoryId = Number(categoryId);

    if (!numericCategoryId) {
      toast.error("Selecione uma categoria para o produto.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingProduct) {
        await api.products.update(editingProduct.id, {
          sku: sku.trim().toUpperCase(),
          name: name.trim(),
          price: numericPrice,
          category_id: numericCategoryId,
          active,
        });
        toast.success(`Produto "${name}" atualizado com sucesso!`);
      } else {
        await api.products.create({
          sku: sku.trim().toUpperCase(),
          name: name.trim(),
          price: numericPrice,
          category_id: numericCategoryId,
          quantity: Number(quantity) || 0,
        });
        toast.success(`Produto "${name}" adicionado ao catálogo!`);
      }
      onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Não foi possível salvar os dados do produto.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
              <PackagePlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{editingProduct ? "Editar Produto" : "Novo Produto"}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{editingProduct ? "Atualize as informações cadastrais do item" : "Preencha os dados e o saldo inicial de estoque"}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-sku" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Código SKU</label>
              <input id="prod-sku" type="text" required maxLength={50} value={sku} onChange={(e) => setSku(e.target.value.toUpperCase())} placeholder="Ex.: MOUSE-LOGI-G502" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono uppercase text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
            </div>

            <div>
              <label htmlFor="prod-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Categoria</label>
              <select id="prod-category" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                <option value="">Selecione...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prod-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nome do Produto</label>
            <input id="prod-name" type="text" required maxLength={150} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Mouse Gamer Logitech G502 Hero 25K DPI" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-price" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Preço Unitário (R$)</label>
              <input id="prod-price" type="number" step="0.01" min="0" required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="299.90" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
            </div>

            {!editingProduct ? (
              <div>
                <label htmlFor="prod-qty" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Estoque Inicial (un.)</label>
                <input id="prod-qty" type="number" step="1" min="0" required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
            ) : (
              <div className="flex flex-col justify-end">
                <label className="inline-flex items-center gap-2.5 cursor-pointer rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5">
                  <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Produto ativo no catálogo</span>
                </label>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white">
              {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>{editingProduct ? "Salvar Alterações" : "Cadastrar Produto"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
