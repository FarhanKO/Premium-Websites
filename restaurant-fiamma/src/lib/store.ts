"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { getDish } from "./menu";
import { MAX_QTY, type BagLine } from "./pricing";
import { promoCodes, type PromoCode } from "./site";

const storage = createJSONStorage(() => localStorage);

/* ------------------------------------------------------------------ bag */

type BagState = {
  lines: BagLine[];
  promo: string | null;
  add: (dishId: string, optionIds?: string[], qty?: number, note?: string) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  applyPromo: (code: string, subtotal: number) => PromoCode | "min" | null;
  removePromo: () => void;
};

export const lineKey = (dishId: string, optionIds: string[], note?: string) =>
  [dishId, [...optionIds].sort().join("+"), note?.trim() ?? ""].join("|");

export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      promo: null,
      add: (dishId, optionIds = [], qty = 1, note) => {
        const dish = getDish(dishId);
        if (!dish || !dish.takeaway) return;
        const key = lineKey(dishId, optionIds, note);
        set((s) => {
          const existing = s.lines.find((l) => l.key === key);
          if (existing) {
            return { lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l)) };
          }
          return { lines: [...s.lines, { key, dishId, optionIds, qty: Math.min(MAX_QTY, qty), note: note?.trim() || undefined }] };
        });
      },
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.max(0, Math.min(MAX_QTY, qty)) } : l)).filter((l) => l.qty > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [], promo: null }),
      applyPromo: (code, subtotal) => {
        const promo = promoCodes.find((p) => p.code === code.trim().toUpperCase());
        if (!promo) return null;
        if (promo.min && subtotal < promo.min) return "min";
        set({ promo: promo.code });
        return promo;
      },
      removePromo: () => set({ promo: null }),
    }),
    { name: "fiamma-bag", storage, skipHydration: true },
  ),
);

/* ------------------------------------------------------------------ bookings and orders */

/** The private keys to this browser's bookings and orders. The details stay on the server. */
export type Ref = { code: string; key: string };

type RefState = {
  refs: Ref[];
  /** an order on its way through payment; the bag is emptied once it's paid */
  paying: Ref | null;
  remember: (r: Ref) => void;
  setPaying: (r: Ref | null) => void;
};

const cleanRefs = (v: unknown): Ref[] =>
  Array.isArray(v) ? v.filter((r) => typeof r?.code === "string" && typeof r?.key === "string").map((r) => ({ code: r.code, key: r.key })) : [];

export const useRefs = create<RefState>()(
  persist(
    (set) => ({
      refs: [],
      paying: null,
      remember: ({ code, key }) => set((s) => ({ refs: [{ code, key }, ...s.refs.filter((r) => r.code !== code)].slice(0, 30) })),
      setPaying: (paying) => set({ paying }),
    }),
    {
      name: "fiamma-refs",
      storage,
      skipHydration: true,
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<RefState>;
        return { ...current, refs: cleanRefs(s.refs), paying: cleanRefs([s.paying])[0] ?? null };
      },
    },
  ),
);

/* ------------------------------------------------------------------ UI */

export type Toast = { id: number; title: string; description?: string; image?: string };

/**
 * Intro gate: "pending" until the browser decides, "playing" while the oven intro
 * runs, "revealing" while its curtain lifts over the page, then "done".
 */
export type IntroPhase = "pending" | "playing" | "revealing" | "done";

type UIState = {
  hydrated: boolean;
  intro: IntroPhase;
  /** the hero's WebGL cloth has drawn (or was skipped) */
  clothReady: boolean;
  bagOpen: boolean;
  navOpen: boolean;
  /** dish shown in the shared dish sheet */
  dishId: string | null;
  toasts: Toast[];
  setHydrated: () => void;
  setIntro: (phase: IntroPhase) => void;
  setClothReady: () => void;
  setBagOpen: (open: boolean) => void;
  setNavOpen: (open: boolean) => void;
  openDish: (id: string | null) => void;
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
};

let toastId = 0;

export const useUI = create<UIState>()((set) => ({
  hydrated: false,
  intro: "pending",
  clothReady: false,
  bagOpen: false,
  navOpen: false,
  dishId: null,
  toasts: [],
  setHydrated: () => set({ hydrated: true }),
  setIntro: (intro) => set({ intro }),
  setClothReady: () => set({ clothReady: true }),
  setBagOpen: (bagOpen) => set({ bagOpen, navOpen: false }),
  setNavOpen: (navOpen) => set({ navOpen }),
  openDish: (dishId) => set({ dishId }),
  toast: (t) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));
