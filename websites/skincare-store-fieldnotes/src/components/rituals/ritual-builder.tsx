"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Plus } from "lucide-react";

import { StepArt } from "@/components/home/sections";
import { buttonClasses, Eyebrow, Reveal, SplitHeading } from "@/components/ui/primitives";
import { products, steps, type Product, type Step } from "@/lib/products";
import { site } from "@/lib/site";
import { useCart, useUI } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

const shell = "mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-[5vw]";

/** Single products only: a set already covers more than one step. */
const optionsFor = (step: Step): Product[] => products.filter((p) => p.category !== "sets" && p.stock > 0 && p.steps[0] === step).concat(products.filter((p) => p.category !== "sets" && p.stock > 0 && p.steps.includes(step) && p.steps[0] !== step));

export function RitualBuilder() {
  const add = useCart((s) => s.add);
  const openCart = useUI((s) => s.setCartOpen);
  // One product per step, and never the same product twice.
  const [picked, setPicked] = React.useState<Partial<Record<Step, string>>>({});
  const chosen = steps.flatMap((s) => {
    const p = products.find((x) => x.slug === picked[s.id]);
    return p ? [p] : [];
  });
  const total = chosen.reduce((n, p) => n + p.price, 0);
  const left = site.freeShippingThreshold - total;

  return (
    <>
      <section className="bg-paper-2">
        <div className={cn(shell, "pb-16 pt-14 sm:pb-20 sm:pt-20")}>
          <Eyebrow className="animate-fade-up">Less, but lovelier</Eyebrow>
          <SplitHeading as="h1" play text={"Build a ritual\n*you’ll keep.*"} className="mt-6 font-display text-[clamp(3.2rem,7.6vw,7.6rem)] leading-[0.95] tracking-[-0.06em]" />
          <p className="mt-8 max-w-lg animate-fade-up text-lg leading-relaxed text-ink-2" style={{ animationDelay: "0.35s" }}>
            Three small steps, morning or evening. Pick one thing for each, or skip a step. There’s no wrong order as long as you come back to it.
          </p>
        </div>
      </section>

      <div className={cn(shell, "pb-20 pt-6")}>
        {steps.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="grid scroll-mt-24 gap-8 border-b border-ink/12 py-14 lg:grid-cols-[300px_1fr] lg:gap-14">
            <Reveal className="grid grid-cols-[110px_1fr] items-center gap-5 lg:block">
              <StepArt step={s} className="aspect-square lg:aspect-[1.1]" />
              <div className="lg:mt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-3">0{i + 1} / {s.name}</p>
                <h2 id={`${s.id}-title`} className="mt-1 font-display text-4xl tracking-[-0.04em]">{s.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.description}</p>
              </div>
            </Reveal>
            <ul className="grid content-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {optionsFor(s.id).map((p) => {
                const on = picked[s.id] === p.slug;
                const elsewhere = !on && chosen.some((c) => c.slug === p.slug);
                return (
                  <li key={p.slug} className={cn("flex gap-4 border p-3 transition-colors", on ? "border-forest bg-paper-2" : "border-ink/12")}>
                    <Link href={`/shop/${p.slug}/`} tabIndex={-1} aria-hidden className="relative h-32 w-24 shrink-0 overflow-hidden bg-paper-3">
                      <Image src={p.images[0]} alt="" fill sizes="96px" className="object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link href={`/shop/${p.slug}/`} className="font-medium leading-snug hover:underline">{p.name}</Link>
                      <p className="mt-1 text-[13px] leading-snug text-ink-3">{p.goodFor}</p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                        <span className="text-sm tabular-nums">{formatPrice(p.price)}</span>
                        <button
                          type="button"
                          aria-pressed={on}
                          disabled={elsewhere}
                          aria-label={elsewhere ? `${p.name} is already in your ritual` : `${on ? "Picked" : "Pick"} ${p.name} for ${s.name.toLowerCase()}`}
                          onClick={() => setPicked((x) => ({ ...x, [s.id]: on ? undefined : p.slug }))}
                          className={cn("inline-flex h-9 items-center gap-1.5 border px-3 text-[13px] font-medium transition-colors", on ? "border-forest bg-forest text-paper" : "border-ink/25 hover:border-ink", elsewhere && "border-transparent px-0 text-ink-3")}
                        >
                          {elsewhere ? "Already in" : on ? <><Check size={14} /> Picked</> : <><Plus size={14} /> Pick</>}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 z-20 bg-forest text-paper">
        <div className={cn(shell, "flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4")}>
          <p className="text-sm" aria-live="polite">
            <strong className="font-medium">{chosen.length} of {steps.length} steps</strong>
            <span className="ml-3 text-sage">
              {total === 0 ? "Pick something to begin." : left > 0 ? `${formatPrice(left)} away from free shipping` : "Ships free"}
            </span>
          </p>
          <button
            type="button"
            disabled={!chosen.length}
            onClick={() => {
              chosen.forEach((p) => add(p.slug, p.scents[0].id));
              openCart(true);
            }}
            className={buttonClasses({ variant: "clay" })}
          >
            Add ritual to bag{total > 0 && `, ${formatPrice(total)}`}
          </button>
        </div>
      </div>
    </>
  );
}
