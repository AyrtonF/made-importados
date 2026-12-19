"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Snapshot só para exibir; o preço final é sempre recalculado no servidor. */
export interface CartItem {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  volume_ml: number | null;
  image: string | null;
  unitPrice: number;
  stock: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  open: boolean;
  /** Máximo por produto em cada pedido (vem das Configurações). */
  maxQty: number;
  setOpen: (open: boolean) => void;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => boolean;
  setQuantity: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** Atualiza preço/estoque com o catálogo atual e remove itens que sumiram. */
  sync: (fresh: Record<string, { unitPrice: number; stock: number } | undefined>, maxQty: number) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      open: false,
      maxQty: 3,
      setOpen: (open) => set({ open }),
      add: (item, qty = 1) => {
        if (item.stock <= 0) return false;
        const cap = Math.min(item.stock, get().maxQty);
        const existing = get().items.find((i) => i.id === item.id);
        if (existing) {
          const next = Math.min(existing.quantity + qty, cap);
          if (next === existing.quantity) return false;
          set({ items: get().items.map((i) => (i.id === item.id ? { ...i, ...item, quantity: next } : i)) });
        } else {
          set({ items: [...get().items, { ...item, quantity: Math.min(qty, cap) }] });
        }
        return true;
      },
      setQuantity: (id, qty) => {
        if (qty <= 0) return get().remove(id);
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, quantity: Math.min(qty, i.stock, get().maxQty) } : i)),
        });
      },
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
      sync: (fresh, maxQty) =>
        set({
          maxQty,
          items: get()
            .items.filter((i) => fresh[i.id] && fresh[i.id]!.stock > 0)
            .map((i) => {
              const f = fresh[i.id]!;
              return { ...i, unitPrice: f.unitPrice, stock: f.stock, quantity: Math.min(i.quantity, f.stock, maxQty) };
            }),
        }),
    }),
    { name: "made-sacola", partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
