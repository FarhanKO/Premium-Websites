"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const storage = createJSONStorage(() => localStorage);

/* -------------------------------------------------------------------- ui */

export type Toast = { id: number; title: string; description?: string };

type UIState = {
  hydrated: boolean;
  menuOpen: boolean;
  toasts: Toast[];
  setHydrated: () => void;
  setMenuOpen: (open: boolean) => void;
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
};

let toastId = 0;

export const useUI = create<UIState>()((set) => ({
  hydrated: false,
  menuOpen: false,
  toasts: [],
  setHydrated: () => set({ hydrated: true }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  toast: (t) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3600);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

/* -------------------------------------------------------------- bookings */

/** The private keys to this browser's bookings. The details stay on the server. */
export type Ref = { code: string; key: string };

type RefState = {
  refs: Ref[];
  /** a stay on its way through payment */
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
      name: "solenne-refs",
      storage,
      skipHydration: true,
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<RefState>;
        return { ...current, refs: cleanRefs(s.refs), paying: cleanRefs([s.paying])[0] ?? null };
      },
    },
  ),
);
