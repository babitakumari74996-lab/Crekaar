"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  variantId: number | null;
  variantName: string | null;
  quantity: number;
  stock: number | null;
  pricingOnRequest: boolean;
  isDemo: boolean;
  selected?: Record<string, string | null>;
};

type CartState = {
  lines: CartLine[];
  cartOpen: boolean;
  searchOpen: boolean;
  addLine: (line: Omit<CartLine, "key">) => { ok: boolean; message: string };
  setQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
};

function lineKey(productId: number, variantId: number | null) {
  return `${productId}:${variantId ?? "base"}`;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      cartOpen: false,
      searchOpen: false,
      addLine: (line) => {
        if (line.pricingOnRequest) return { ok: false, message: "This piece is priced on request — please use Request a Quote." };
        if (line.stock !== null && line.stock <= 0) return { ok: false, message: "This variant is currently unavailable." };
        const key = lineKey(line.productId, line.variantId);
        const existing = get().lines.find((l) => l.key === key);
        if (existing) {
          const cap = line.stock ?? 99;
          const next = Math.min(existing.quantity + line.quantity, cap);
          set({ lines: get().lines.map((l) => (l.key === key ? { ...l, quantity: next } : l)), cartOpen: true });
          return { ok: true, message: next === existing.quantity ? "Maximum available quantity reached." : "Cart updated." };
        }
        set({ lines: [...get().lines, { ...line, key }], cartOpen: true });
        return { ok: true, message: "Added to cart." };
      },
      setQuantity: (key, quantity) => {
        const line = get().lines.find((l) => l.key === key);
        if (!line) return;
        const cap = line.stock ?? 99;
        const next = Math.max(1, Math.min(quantity, cap));
        set({ lines: get().lines.map((l) => (l.key === key ? { ...l, quantity: next } : l)) });
      },
      removeLine: (key) => set({ lines: get().lines.filter((l) => l.key !== key) }),
      clearCart: () => set({ lines: [] }),
      setCartOpen: (open) => set({ cartOpen: open }),
      setSearchOpen: (open) => set({ searchOpen: open }),
    }),
    { name: "crekaar-commerce-v1" },
  ),
);

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}