"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus, X } from "lucide-react";

import { useScrollLock } from "@/components/site/providers";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ type */

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3", className)}>
      <span aria-hidden className="inline-block size-1.5 rounded-full bg-tomato" />
      {children}
    </p>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  accent,
  intro,
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  /** set in italic serif after the title */
  accent?: string;
  intro?: React.ReactNode;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className={cn("mb-4", align === "center" && "justify-center")}>{eyebrow}</Eyebrow>}
      <h2 className="font-condensed text-[clamp(2.8rem,7vw,5.6rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.01em] text-tomato text-balance">
        {title}
        {accent && (
          <>
            {" "}
            <span className="font-serif text-[0.78em] font-normal normal-case italic tracking-normal text-ink">{accent}</span>
          </>
        )}
      </h2>
      {intro && <div className={cn("mt-5 max-w-xl text-lg leading-relaxed text-ink-2 text-pretty", align === "center" && "mx-auto")}>{intro}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ forms */

export function Field({
  label,
  hint,
  error,
  children,
  className,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink-2">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-tomato" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-3">{hint}</p>
      ) : null}
    </div>
  );
}

const inputBase =
  "h-12 w-full rounded-2xl border-[1.5px] border-line bg-card px-4 text-[15px] text-ink placeholder:text-ink-3/70 transition-colors outline-none hover:border-ink/25 focus:border-tomato focus:ring-4 focus:ring-tomato/10 aria-[invalid=true]:border-tomato";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(inputBase, className)} {...props} />;
});

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, "h-auto min-h-28 resize-y py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(inputBase, "appearance-none pr-10", className)} {...props}>
        {children}
      </select>
      <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-4 top-1/2 size-3 -translate-y-1/2 text-ink-3">
        <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** Pill toggle used for chips such as dietary needs and occasions. */
export function Chip({
  selected,
  onClick,
  children,
  className,
  disabled,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-sm font-medium transition-colors disabled:opacity-40",
        selected ? "border-ink bg-ink text-paper" : "border-line bg-card text-ink-2 hover:border-ink/30",
        className,
      )}
    >
      {selected && <Check size={14} strokeWidth={2.5} />}
      {children}
    </button>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 20,
  label,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: "sm" | "md";
}) {
  const btn = cn(
    "grid place-items-center rounded-full text-ink transition-colors hover:bg-ink/5 disabled:opacity-30",
    size === "sm" ? "size-8" : "size-10",
  );
  return (
    <div className={cn("inline-flex items-center rounded-full border-[1.5px] border-line bg-card", size === "sm" ? "p-0.5" : "p-1")} role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Decrease ${label}`}>
        <Minus size={size === "sm" ? 14 : 16} />
      </button>
      <output className={cn("text-center font-semibold tabular-nums", size === "sm" ? "w-7 text-sm" : "w-9")} aria-live="polite">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Increase ${label}`}>
        <Plus size={size === "sm" ? 14 : 16} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ overlays */

/**
 * Modal dialog. Renders as a bottom sheet on phones and a centred card
 * (or a right-hand drawer with `side="right"`) on larger screens.
 */
export function Sheet({
  open,
  onClose,
  label,
  children,
  side = "center",
  className,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
  side?: "center" | "right";
  className?: string;
}) {
  useScrollLock(open);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => {
    onCloseRef.current = onClose;
  });

  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={label}>
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            data-lenis-prevent
            initial={side === "right" ? { x: "100%" } : { y: "100%", opacity: 0.6 }}
            animate={side === "right" ? { x: 0 } : { y: 0, opacity: 1 }}
            exit={side === "right" ? { x: "100%" } : { y: "100%", opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 340, damping: 36 }}
            className={cn(
              "absolute flex flex-col overflow-hidden bg-paper outline-none shadow-[0_30px_80px_-20px_rgba(30,26,22,0.45)]",
              side === "right"
                ? "inset-y-0 right-0 w-full max-w-md"
                : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[28px] sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[88dvh] sm:w-[min(920px,calc(100vw-48px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px]",
              className,
            )}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function CloseButton({ onClick, className, label = "Close" }: { onClick: () => void; className?: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn("grid size-10 place-items-center rounded-full bg-card/90 text-ink shadow-sm backdrop-blur transition hover:bg-card hover:rotate-90", className)}
    >
      <X size={18} />
    </button>
  );
}

/** Tiny flame logo mark used in the header, receipts and favicon. */
export function FlameMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" aria-hidden className={className}>
      <path
        d="M12 1.5c1.2 4.6 6.8 8 8.6 13.4 2 6.2-2.3 13.6-8.6 13.6S1.4 21.1 3.4 15c1-3 3.2-4.6 4.1-7.4.8 2 1 3.6.6 5.4 2.2-2.4 4.6-6.4 3.9-11.5Z"
        fill="currentColor"
      />
      <path d="M12 16.5c.6 2.2 3.4 3.6 3.4 6.4a3.4 3.4 0 0 1-6.8 0c0-1.7 1-2.6 1.7-3.6.5 1 .6 1.6.4 2.6 1-1.2 1.6-3 1.3-5.4Z" fill="var(--color-paper)" />
    </svg>
  );
}
