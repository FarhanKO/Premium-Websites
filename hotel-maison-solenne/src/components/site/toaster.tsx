"use client";

import { AnimatePresence, motion } from "motion/react";

import { useUI } from "@/lib/store";

export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex w-full max-w-md items-start gap-4 border border-line bg-card px-5 py-4 text-ink shadow-[0_30px_60px_-30px_rgba(26,25,21,0.45)]"
          >
            <span aria-hidden className="mt-2 h-px w-6 shrink-0 bg-brass" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-tight">{t.title}</p>
              {t.description && <p className="mt-1 text-[13px] text-ink-3">{t.description}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} className="eyebrow text-ink-3 hover:text-ink" aria-label="Dismiss">
              ×
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
