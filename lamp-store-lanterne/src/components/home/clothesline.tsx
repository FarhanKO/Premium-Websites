"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { SectionHeader } from "@/components/ui/primitives";
import { products, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/utils";

/**
 * New arrivals hung on a cord. Cards sway with how fast you scroll the line
 * (or the page), and wobble when you hover them.
 */
export function Clothesline() {
  const arrivals = [...products].sort((a, b) => a.drop - b.drop).slice(0, 9);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const { scrollX } = useScroll({ container: trackRef });
  const { scrollY } = useScroll();
  const vx = useVelocity(scrollX);
  const vy = useVelocity(scrollY);
  const raw = useTransform(() => Math.max(-10, Math.min(10, -vx.get() / 220 + vy.get() / 420)));
  const sway = useSpring(raw, { stiffness: 140, damping: 7, mass: 0.6 });

  // Mouse drag-to-scroll for desktop; touch already scrolls natively.
  const drag = React.useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !trackRef.current) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !trackRef.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    trackRef.current.scrollLeft = drag.current.left - dx;
  };
  const endDrag = () => {
    setTimeout(() => (drag.current = null), 0);
  };

  const scrollBy = (dir: 1 | -1) => trackRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });

  return (
    <section className="relative overflow-hidden bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <SectionHeader eyebrow="New arrivals" title={"Fresh off\nthe line."}>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => scrollBy(-1)} className="grid size-12 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-paper" aria-label="Scroll left">
              <ArrowLeft size={18} />
            </button>
            <button type="button" onClick={() => scrollBy(1)} className="grid size-12 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-paper" aria-label="Scroll right">
              <ArrowRight size={18} />
            </button>
          </div>
        </SectionHeader>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar relative mt-14 flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-4 pb-10 pt-6 active:cursor-grabbing sm:px-8 [--gap:2.5rem] [--w:15rem] sm:[--w:17.5rem]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <ul className="flex gap-[var(--gap)]">
          {arrivals.map((p, i) => (
            <HangingCard key={p.slug} product={p} index={i} sway={sway} last={i === arrivals.length - 1} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function HangingCard({
  product,
  index,
  sway,
  last,
}: {
  product: Product;
  index: number;
  sway: ReturnType<typeof useSpring>;
  last: boolean;
}) {
  // Slight per-card variation so the line doesn't feel mechanical.
  const factor = 0.75 + ((index * 37) % 10) / 20;
  const rotate = useTransform(sway, (v) => v * factor);
  const tilt = ((index * 53) % 7) - 3;

  return (
    <li className="relative w-[var(--w)] shrink-0 snap-start">
      {/* cord segment to the next card */}
      <svg
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-8 overflow-visible"
        style={{ width: last ? "50vw" : "calc(var(--w) + var(--gap))" }}
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
      >
        <path d={last ? "M0,1 Q50,8 100,4" : "M0,1 Q50,15 100,1"} fill="none" stroke="#1a1714" strokeOpacity="0.55" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      </svg>
      {index === 0 && (
        <svg aria-hidden className="pointer-events-none absolute right-1/2 top-0 h-8 w-[50vw] overflow-visible" viewBox="0 0 100 20" preserveAspectRatio="none">
          <path d="M0,4 Q50,8 100,1" fill="none" stroke="#1a1714" strokeOpacity="0.55" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        </svg>
      )}

      <motion.div style={{ rotate, transformOrigin: "50% 0%" }} className="relative">
        <motion.div
          style={{ rotate: tilt, transformOrigin: "50% 0%" }}
          whileHover={{ rotate: [tilt, tilt - 5, tilt + 3.5, tilt - 1.5, tilt], transition: { duration: 1.1, ease: "easeOut" } }}
          className="relative pt-3"
        >
          {/* peg */}
          <span aria-hidden className="absolute left-1/2 top-[-6px] z-10 h-7 w-3 -translate-x-1/2 rounded-[3px] bg-gradient-to-b from-[#c9a274] to-[#9c7a52] shadow-[0_2px_4px_rgba(0,0,0,0.25)]">
            <span className="absolute inset-x-0 top-3 h-px bg-black/25" />
          </span>
          <Link href={`/shop/${product.slug}/`} draggable={false} className="group block rounded-[18px] bg-surface p-2.5 pb-4 shadow-[0_18px_40px_-18px_rgba(26,23,20,0.35)] transition-shadow duration-500 hover:shadow-[0_30px_60px_-20px_rgba(26,23,20,0.45)]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[12px] bg-paper-2">
              <Image src={product.images[0]} alt={product.name} fill sizes="280px" draggable={false} className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-paper/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em]">
                No. {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
              <p className="truncate font-display text-lg tracking-tight">{product.name}</p>
              <p className="shrink-0 text-sm tabular-nums text-ink-2">{formatPrice(product.price)}</p>
            </div>
            <p className="truncate px-1 text-xs text-ink-3">{product.tagline}</p>
          </Link>
        </motion.div>
      </motion.div>
    </li>
  );
}
