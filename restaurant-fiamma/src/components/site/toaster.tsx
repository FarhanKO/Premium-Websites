"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

import { useUI } from "@/lib/store";

export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-line bg-card p-2.5 pr-3 text-ink shadow-[0_20px_50px_-20px_rgba(30,26,22,0.45)]"
          >
            {t.image ? (
              <div className="relative size-11 shrink-0 overflow-hidden rounded-xl">
                <Image src={t.image} alt="" fill sizes="44px" className="object-cover" />
              </div>
            ) : (
              <span aria-hidden className="ml-1.5 size-2.5 shrink-0 rounded-full bg-tomato" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.description && <p className="text-xs text-ink-3">{t.description}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} className="grid size-7 place-items-center rounded-full text-ink-3 hover:text-ink" aria-label="Dismiss">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
