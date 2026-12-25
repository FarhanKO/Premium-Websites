"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { getProduct, type Finish, type Product } from "./products";
import { priceOrder } from "./pricing";
import { promoCodes, type PromoCode, type ShippingMethod } from "./site";

/* ------------------------------------------------------------------ cart */

export type CartLine = { key: string; slug: string; finishId: string; qty: number };

type CartState = {
  lines: CartLine[];
  promo: string | null;
  add: (slug: string, finishId: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  applyPromo: (code: string) => PromoCode | null;
  removePromo: () => void;
};

export const MAX_QTY = 10;

/* ------------------------------------------------- saved-data validation */
// localStorage can hold anything: an older format, a hand-edited value or
// junk from another site on the same origin. Everything read back is
// validated against the catalogue so a bad entry is dropped, not rendered.

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function sanitizeLines(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, CartLine>();
  for (const l of raw) {
    if (!isRecord(l) || typeof l.slug !== "string") continue;
    const product = getProduct(l.slug);
    if (!product || product.stock === 0) continue;
    const finish = product.finishes.find((f) => f.id === l.finishId) ?? product.finishes[0];
    const qty = Math.floor(Number(l.qty));
    if (!Number.isFinite(qty) || qty < 1) continue;
    const key = `${product.slug}:${finish.id}`;
    const cap = Math.min(MAX_QTY, product.stock);
    const prev = merged.get(key)?.qty ?? 0;
    merged.set(key, { key, slug: product.slug, finishId: finish.id, qty: Math.min(cap, prev + qty) });
  }
  return [...merged.values()];
}

function sanitizeSlugs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((s): s is string => typeof s === "string" && Boolean(getProduct(s))))];
}

function sanitizeRefs(raw: unknown): OrderRef[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((o): o is OrderRef => isRecord(o) && typeof o.code === "string" && typeof o.key === "string").slice(0, 30);
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      promo: null,
      add: (slug, finishId, qty = 1) => {
        const product = getProduct(slug);
        if (!product || product.stock === 0) return;
        const key = `${slug}:${finishId}`;
        const cap = Math.min(MAX_QTY, product.stock);
        set((s) => {
          const existing = s.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(cap, l.qty + qty) } : l)),
            };
          }
          return { lines: [...s.lines, { key, slug, finishId, qty: Math.min(cap, qty) }] };
        });
      },
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => {
              const cap = Math.min(MAX_QTY, getProduct(l.slug)?.stock ?? MAX_QTY);
              return l.key === key ? { ...l, qty: Math.max(0, Math.min(cap, qty)) } : l;
            })
            .filter((l) => l.qty > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [], promo: null }),
      applyPromo: (code) => {
        const promo = promoCodes.find((p) => p.code === code.trim().toUpperCase());
        if (!promo) return null;
        if (cartTotals(get().lines, null).subtotal < (promo.minSubtotal ?? 0)) return null;
        set({ promo: promo.code });
        return promo;
      },
      removePromo: () => set({ promo: null }),
    }),
    {
      name: "lanterne-cart",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      merge: (saved, current) => {
        const s = isRecord(saved) ? saved : {};
        const promo = typeof s.promo === "string" && promoCodes.some((p) => p.code === s.promo) ? s.promo : null;
        return { ...current, lines: sanitizeLines(s.lines), promo };
      },
    },
  ),
);

export type ResolvedLine = CartLine & { product: Product; finish: Finish; lineTotal: number };

export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines.flatMap((l) => {
    const product = getProduct(l.slug);
    if (!product) return [];
    const finish = product.finishes.find((f) => f.id === l.finishId) ?? product.finishes[0];
    return [{ ...l, product, finish, lineTotal: product.price * l.qty }];
  });
}

export function cartTotals(lines: CartLine[], promoCode: string | null, method?: ShippingMethod) {
  return priceOrder(resolveLines(lines), promoCode, method);
}

/* -------------------------------------------------------------- wishlist */

type WishlistState = { slugs: string[]; toggle: (slug: string) => boolean; has: (slug: string) => boolean };

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) => {
        const saved = get().slugs.includes(slug);
        set((s) => ({ slugs: saved ? s.slugs.filter((x) => x !== slug) : [slug, ...s.slugs] }));
        return !saved;
      },
      has: (slug) => get().slugs.includes(slug),
    }),
    {
      name: "lanterne-wishlist",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      merge: (saved, current) => ({ ...current, slugs: sanitizeSlugs(isRecord(saved) ? saved.slugs : undefined) }),
    },
  ),
);

/* ---------------------------------------------------------------- orders */

/** The order itself lives on the server. The browser keeps the reference and the private key that opens it. */
export type OrderRef = { code: string; key: string };

type OrdersState = {
  refs: OrderRef[];
  /** the order this browser is paying for right now */
  paying: OrderRef | null;
  remember: (ref: OrderRef) => void;
  setPaying: (ref: OrderRef | null) => void;
};

export const useOrders = create<OrdersState>()(
  persist(
    (set) => ({
      refs: [],
      paying: null,
      remember: ({ code, key }) => set((s) => ({ refs: [{ code, key }, ...s.refs.filter((r) => r.code !== code)].slice(0, 30) })),
      setPaying: (paying) => set({ paying }),
    }),
    {
      name: "lanterne-orders",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      merge: (saved, current) => {
        const s = isRecord(saved) ? saved : {};
        return { ...current, refs: sanitizeRefs(s.refs), paying: sanitizeRefs([s.paying])[0] ?? null };
      },
    },
  ),
);

/* -------------------------------------------------------------------- ui */

export type Toast = { id: number; title: string; description?: string; image?: string };

type UIState = {
  hydrated: boolean;
  /** False while the landing intro is covering the page. */
  introDone: boolean;
  setIntroDone: () => void;
  cartOpen: boolean;
  searchOpen: boolean;
  toasts: Toast[];
  setHydrated: () => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
};

let toastId = 0;

export const useUI = create<UIState>()((set) => ({
  hydrated: false,
  introDone: false,
  setIntroDone: () => set({ introDone: true }),
  cartOpen: false,
  searchOpen: false,
  toasts: [],
  setHydrated: () => set({ hydrated: true }),
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  toast: (t) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));
