"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { Heart, Minus, Plus, Star } from "lucide-react";

import { cn, formatPrice } from "@/lib/utils";
import { MAX_QTY, useUI, useWishlist } from "@/lib/store";
import { getProduct, type Finish } from "@/lib/products";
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

/** Splits a heading into words that rise out of a mask, line by line. */
export function SplitHeading({
  text,
  className,
  as: Tag = "h2",
  delay = 0,
  stagger = 0.05,
  play,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  delay?: number;
  stagger?: number;
  /**
   * Controls the reveal directly instead of waiting for the heading to scroll
   * into view. When set, the rise runs in CSS so it starts on first paint;
   * add the `intro-wait` class to hold it until the landing intro hands over.
   */
  play?: boolean;
}) {
  const ref = React.useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const cssMode = play !== undefined;
  const lines = text.split("\n");
  let index = 0;
  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\n/g, " ")}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(" ").map((word, wi) => {
            const i = index++;
            const content = (
              <>
                {word}
                {wi < line.split(" ").length - 1 ? " " : ""}
              </>
            );
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                {cssMode ? (
                  <span
                    className="split-word inline-block animate-split-rise will-change-transform"
                    style={{ animationDelay: `${delay + i * stagger}s`, animationPlayState: play ? undefined : "paused" }}
                  >
                    {content}
                  </span>
                ) : (
                  <motion.span
                    className="inline-block will-change-transform"
                    initial={{ y: "110%", rotate: 4 }}
                    animate={inView ? { y: "0%", rotate: 0 } : undefined}
                    transition={{ duration: 1.05, delay: delay + i * stagger, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {content}
                  </motion.span>
                )}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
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
      <span className="absolute inset-0 flex overflow-hidden text-ember" style={{ width: `${(rating / 5) * 100}%` }}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} size={size} className="shrink-0" fill="currentColor" strokeWidth={0} />
        ))}
      </span>
    </span>
  );
}

export function Swatch({ finish, size = 14, className }: { finish: Finish; size?: number; className?: string }) {
  return (
    <span
      className={cn("inline-block shrink-0 rounded-full ring-1 ring-inset ring-black/10", className)}
      style={{ width: size, height: size, background: finish.swatch }}
      title={finish.name}
    />
  );
}

export function FinishPicker({
  finishes,
  value,
  onChange,
  dark = false,
}: {
  finishes: Finish[];
  value: string;
  onChange: (id: string) => void;
  dark?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Finish" className="flex flex-wrap gap-2.5">
      {finishes.map((f) => {
        const active = f.id === value;
        return (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={f.name}
            title={f.name}
            onClick={() => onChange(f.id)}
            className={cn(
              "relative grid size-9 place-items-center rounded-full transition-transform duration-300 hover:scale-110",
              active && "scale-110",
            )}
          >
            {active && (
              <motion.span
                layoutId={dark ? "finish-ring-dark" : "finish-ring"}
                className={cn("absolute inset-0 rounded-full ring-[1.5px]", dark ? "ring-ember-2" : "ring-ink")}
                transition={{ type: "spring", stiffness: 500, damping: 34 }}
              />
            )}
            <Swatch finish={f} size={26} className={dark ? "ring-paper/30" : undefined} />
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
    <div className={cn("inline-flex items-center rounded-full border border-ink/15", h)} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= (size === "sm" ? 0 : 1)}
        className={cn("grid h-full place-items-center rounded-full text-ink-2 transition hover:text-ink disabled:opacity-30", size === "sm" ? "w-8" : "w-11")}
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
        className={cn("grid h-full place-items-center rounded-full text-ink-2 transition hover:text-ink disabled:opacity-30", size === "sm" ? "w-8" : "w-11")}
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
        <Heart size={size} className={cn("transition-colors", active ? "fill-ember text-ember" : "")} />
      </motion.span>
    </button>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  children,
  className,
  dark,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-3xl">
        <Reveal>
          <p className={cn("mb-4 font-mono text-xs uppercase tracking-[0.2em]", dark ? "text-ember-2" : "text-ink-3")}>{eyebrow}</p>
        </Reveal>
        <SplitHeading
          text={title}
          className={cn("font-display text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[0.95] tracking-[-0.03em]", dark ? "text-paper" : "text-ink")}
        />
      </div>
      {children}
    </div>
  );
}
