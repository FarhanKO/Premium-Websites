"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

export type SelectOption<T extends string> = { value: T; label: string; hint?: string };

/**
 * A styled replacement for <select>: pill trigger, animated popover,
 * full keyboard support (arrows, Home/End, Enter, Escape) and listbox ARIA.
 */
export function SelectMenu<T extends string>({
  label,
  value,
  options,
  onChange,
  align = "right",
  className,
}: {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [highlight, setHighlight] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const id = React.useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  const openMenu = () => {
    setHighlight(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const choose = (i: number) => {
    onChange(options[i].value);
    close();
  };

  React.useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    const keys: Record<string, () => void> = {
      ArrowDown: () => setHighlight((h) => (h >= last ? 0 : h + 1)),
      ArrowUp: () => setHighlight((h) => (h <= 0 ? last : h - 1)),
      Home: () => setHighlight(0),
      End: () => setHighlight(last),
      Enter: () => choose(highlight),
      " ": () => choose(highlight),
      Escape: () => close(),
      Tab: () => close(false),
    };
    if (!keys[e.key]) return;
    if (e.key !== "Tab") e.preventDefault();
    keys[e.key]();
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openMenu();
          }
        }}
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-none border pl-4 pr-3 text-sm transition-colors",
          open ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink/40",
        )}
      >
        <span className={cn("hidden sm:inline", open ? "text-paper/60" : "text-ink-3")}>{label}</span>
        <span className="font-medium">{current.label}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}>
          <ChevronDown size={15} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={`${id}-opt-${highlight}`}
            onKeyDown={onListKey}
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            className={cn(
              "absolute top-[calc(100%+8px)] z-40 w-64 overflow-hidden rounded-2xl bg-surface p-1.5 shadow-[0_24px_60px_-18px_rgba(26,23,20,0.4)] outline-none ring-1 ring-ink/10",
              align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left",
            )}
          >
            {options.map((o, i) => {
              const selected = o.value === value;
              return (
                <li
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setHighlight(i)}
                  onClick={() => choose(i)}
                  className="relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5"
                >
                  {highlight === i && (
                    <motion.span
                      layoutId={`${id}-hl`}
                      className="absolute inset-0 rounded-xl bg-paper-2"
                      transition={{ type: "spring", stiffness: 600, damping: 40 }}
                    />
                  )}
                  <span className="relative min-w-0 flex-1">
                    <span className={cn("block text-sm", selected && "font-medium")}>{o.label}</span>
                    {o.hint && <span className="block text-xs text-ink-3">{o.hint}</span>}
                  </span>
                  <span className={cn("relative grid size-5 place-items-center rounded-full transition", selected ? "bg-forest text-paper" : "opacity-0")}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
