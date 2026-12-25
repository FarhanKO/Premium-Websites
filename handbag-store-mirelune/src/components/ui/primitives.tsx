"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Heart, Minus, Plus, Star } from "lucide-react";

import { cn, formatPrice } from "@/lib/utils";
import { MAX_QTY, useUI, useWishlist } from "@/lib/store";
import { getProduct, type Option } from "@/lib/products";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-classes";

/* ---------------------------------------------------------------- button */

export { buttonClasses };

export function ButtonLink({ href, variant, size, className, children, ...rest }: React.ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <Link href={href} className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </Link>
  );
}

/* ---------------------------------------------------------------- reveal */

export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "li" | "p" | "span";
}) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Comp>
  );
}

/* ------------------------------------------------------------ commerce */

export function Price({ price, compareAt, className }: { price: number; compareAt?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-2 tabular-nums", className)}>
      <span className={cn(compareAt && "text-danger")}>{formatPrice(price)}</span>
      {compareAt ? (
        <span className="text-[0.85em] text-ink-3 line-through decoration-1">
          <span className="sr-only">was </span>
          {formatPrice(compareAt)}
        </span>
      ) : null}
    </span>
  );
}

export function Stars({ rating, size = 14, className }: { rating: number; size?: number; className?: string }) {
  return (
    <span className={cn("relative inline-flex", className)} role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="flex text-ink/15">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
        ))}
      </span>
      <span className="absolute inset-0 flex overflow-hidden text-clay" style={{ width: `${(rating / 5) * 100}%` }}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} size={size} className="shrink-0" fill="currentColor" strokeWidth={0} />
        ))}
      </span>
    </span>
  );
}

export function Swatch({ option, size = 14, className }: { option: Option; size?: number; className?: string }) {
  return (
    <span
      className={cn("inline-block shrink-0 rounded-full ring-1 ring-inset ring-black/10", className)}
      style={{ width: size, height: size, background: option.swatch }}
      title={option.name}
    />
  );
}

/** Named chips for colours, plain ones for sizes. */
export function OptionPicker({ options, value, onChange }: { options: Option[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="radiogroup" aria-label={options[0].group} className="flex flex-wrap gap-2">
      {options.map((s) => {
        const active = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.id)}
            className={cn("inline-flex h-11 min-w-12 items-center justify-center gap-2.5 rounded-lg border px-4 text-sm transition-colors", active ? "border-wine bg-wine text-paper" : "border-ink/20 hover:border-ink")}
          >
            {s.swatch && <Swatch option={s} size={16} className={active ? "ring-paper/40" : undefined} />} {s.name}
          </button>
        );
      })}
    </div>
  );
}

export function QuantityStepper({
  value,
  onChange,
  max = MAX_QTY,
  size = "md",
  label = "Quantity",
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  size?: "sm" | "md";
  label?: string;
}) {
  const h = size === "sm" ? "h-8" : "h-12";
  return (
    <div className={cn("inline-flex items-center rounded-lg border border-ink/20", h)} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= (size === "sm" ? 0 : 1)}
        className={cn("grid h-full place-items-center text-ink-2 transition hover:text-ink disabled:opacity-30", size === "sm" ? "w-8" : "w-11")}
        aria-label="Decrease quantity"
      >
        <Minus size={size === "sm" ? 13 : 16} />
      </button>
      <span className={cn("text-center tabular-nums", size === "sm" ? "w-5 text-sm" : "w-7")} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className={cn("grid h-full place-items-center text-ink-2 transition hover:text-ink disabled:opacity-30", size === "sm" ? "w-8" : "w-11")}
        aria-label="Increase quantity"
      >
        <Plus size={size === "sm" ? 13 : 16} />
      </button>
    </div>
  );
}

export function WishlistButton({ slug, className, size = 18 }: { slug: string; className?: string; size?: number }) {
  const saved = useWishlist((s) => s.slugs.includes(slug));
  const toggle = useWishlist((s) => s.toggle);
  const hydrated = useUI((s) => s.hydrated);
  const toast = useUI((s) => s.toast);
  const active = hydrated && saved;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(slug);
        const p = getProduct(slug);
        toast({ title: added ? "Saved to wishlist" : "Removed from wishlist", description: p?.name, image: p?.images[0] });
      }}
      className={cn("grid place-items-center rounded-full transition-transform duration-300 hover:scale-110 active:scale-95", className)}
    >
      <motion.span key={String(active)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 18 }}>
        <Heart size={size} className={cn("transition-colors", active ? "fill-wine text-wine" : "")} />
      </motion.span>
    </button>
  );
}

