"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { Eyebrow, Reveal, SectionHeader, SplitHeading, Stars } from "@/components/ui/primitives";
import { categories, getProduct, products, steps, type Category } from "@/lib/products";
import { shippingMethods, site, type ShippingMethod } from "@/lib/site";
import { cn, formatPrice } from "@/lib/utils";
import type { PublicReview } from "@/server/reviews";

export const textLink = "inline-flex items-center gap-2 border-b border-current pb-1 text-sm transition-colors hover:text-bark";
const shell = "mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-[5vw]";

export function PromiseStrip() {
  return (
    <section aria-label="Our commitments" className="border-b border-ink/12">
      <ul className={cn(shell, "grid grid-cols-2 gap-x-6 gap-y-3 py-6 text-[13px] text-ink-2 lg:flex lg:justify-between")}>
        {["Thoughtfully sourced", "Kind to sensitive skin", "Never tested on animals", "Made in small batches"].map((t) => (
          <li key={t} className="flex items-center gap-2.5">
            <span aria-hidden className="text-clay">✳</span> {t}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MarqueeStrip() {
  const words = ["Made with care", "Kept beautifully simple", "Rooted in ritual"];
  return (
    <div aria-hidden className="overflow-hidden border-b border-ink/12 py-4 sm:py-5">
      <div className="flex w-max animate-marquee font-display text-2xl italic text-ink-2 sm:text-3xl">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="flex">
            {words.map((w) => (
              <span key={w} className="flex items-center whitespace-nowrap">
                <span className="px-7">{w}</span>
                <span className="text-lg not-italic text-clay">✳</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DailyEdit() {
  const [category, setCategory] = React.useState<Category | null>(null);
  const score = (badge?: string) => (badge === "Bestseller" ? 0 : badge ? 1 : 2);
  const shown = products
    .filter((p) => p.stock > 0 && (!category || p.category === category))
    .sort((a, b) => score(a.badge) - score(b.badge) || a.drop - b.drop)
    .slice(0, 6);
  const tabs = [{ id: null, label: "All essentials" }, ...categories.map((c) => ({ id: c.id, label: c.plural }))];
  return (
    <section id="shop" className={cn(shell, "scroll-mt-20 py-20 sm:py-28")}>
      <SectionHeader eyebrow="The daily edit" title={"A little care goes\n*a long way.*"}>
        <p className="max-w-xs leading-[1.8] text-ink-2 md:pb-2">Meet the uncomplicated things your skin will thank you for. Made to mix, match, and make your own.</p>
      </SectionHeader>
      <div className="no-scrollbar mb-7 mt-12 flex gap-7 overflow-x-auto border-b border-ink/12" role="group" aria-label="Filter products">
        {tabs.map((t) => {
          const on = category === t.id;
          return (
            <button key={t.label} type="button" aria-pressed={on} onClick={() => setCategory(t.id)} className={cn("relative whitespace-nowrap pb-4 text-sm transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink")}>
              {t.label}
              {on && <motion.span layoutId="edit-tab" className="absolute inset-x-0 bottom-0 h-0.5 bg-forest" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
            </button>
          );
        })}
      </div>
      <motion.ul layout className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p) => (
            <motion.li key={p.slug} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
              <ProductCard product={p} sizes="(min-width: 1024px) 30vw, 50vw" />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      <p className="mt-14 text-center">
        <Link href="/shop/" className={textLink}>
          Explore all essentials <ArrowRight size={15} />
        </Link>
      </p>
    </section>
  );
}

export function Story() {
  return (
    <section id="story" className="grid bg-paper-3 md:grid-cols-2">
      <div className="relative min-h-[420px] overflow-hidden md:min-h-[640px]">
        <motion.div className="absolute inset-0" initial={{ scale: 1.1 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}>
          <Image src="https://images.unsplash.com/photo-1666976628465-1e583a4f3148" alt="Wild chamomile growing in a sunlit field" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </motion.div>
        <p className="absolute bottom-6 left-6 bg-forest/80 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-paper">From the garden, with intention</p>
      </div>
      <div className="self-center px-5 py-16 sm:px-10 lg:px-[7vw]">
        <Eyebrow>A note from us</Eyebrow>
        <SplitHeading text={"A slower kind\nof *glow.*"} className="mt-6 font-display text-[clamp(3rem,5.8vw,5.6rem)] leading-[0.98] tracking-[-0.055em]" />
        <Reveal delay={0.1}>
          <p className="mt-8 max-w-md leading-[1.85] text-ink-2">
            We started {site.name.toLowerCase()} with a simple thought: caring for your skin should feel like caring for yourself. So we keep our formulas clear, our ingredients considered, and our rituals easy to come back to.
          </p>
          <Link href="/about/" className={cn(textLink, "mt-7")}>
            A little more about us <ArrowUpRight size={15} />
          </Link>
          <p className="mt-12 origin-left -rotate-4 font-display text-xl italic text-moss">
            with care, always <span aria-hidden className="text-clay">♡</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function StepArt({ step, className }: { step: (typeof steps)[number]; className?: string }) {
  return (
    <div aria-hidden className={cn("group/art relative grid place-items-center overflow-hidden", className)} style={{ background: step.art }}>
      <span className="absolute aspect-square w-[70%] rounded-full border border-white/50 transition-transform duration-1000 group-hover/art:scale-110" />
      <span className="absolute aspect-square w-1/2 rounded-full border border-white/50 transition-transform duration-1000 group-hover/art:scale-90" />
      <span className="relative inline-block animate-turn text-[clamp(2.6rem,5.5vw,4.6rem)] leading-none text-white/90">{step.glyph}</span>
    </div>
  );
}

export function Rituals() {
  return (
    <section id="rituals" className={cn(shell, "grid scroll-mt-20 gap-12 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-[6vw]")}>
      <div className="self-center">
        <Eyebrow>Less, but lovelier</Eyebrow>
        <SplitHeading text={"Three small steps.\n*A softer start.*"} className="mt-6 font-display text-[clamp(2.7rem,4.8vw,4.8rem)] leading-[1.02] tracking-[-0.05em]" />
        <Link href="/rituals/" className={cn(textLink, "mt-9")}>
          Build your ritual <ArrowUpRight size={15} />
        </Link>
      </div>
      <ol className="grid gap-x-4 gap-y-10 sm:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.id} delay={i * 0.1} className="grid grid-cols-[38%_1fr] items-center gap-x-5 sm:block">
            <StepArt step={s} className="row-span-3 aspect-[0.8] sm:mt-3 sm:aspect-[0.76]" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-3 sm:mt-4">
              0{i + 1} / {s.name}
            </p>
            <div>
              <h3 className="mt-2 font-display text-2xl tracking-tight">{s.title}</h3>
              <p className="mt-2 max-w-[24ch] text-sm leading-relaxed text-ink-2">{s.description}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

/** Real, approved reviews. Until there are any, a line of our own with no customer's name on it. */
export function Quote({ reviews }: { reviews: PublicReview[] }) {
  const [i, setI] = React.useState(0);
  const r = reviews[i];
  const product = r && getProduct(r.itemId);
  const go = (by: number) => setI((n) => (n + by + reviews.length) % reviews.length);
  return (
    <section aria-label={r ? "Customer reviews" : "Our promise"} className="relative overflow-hidden bg-forest px-5 py-20 text-center text-paper sm:py-24">
      <span aria-hidden className="inline-block animate-breathe font-display text-8xl leading-[0.6] text-sage">“</span>
      <div aria-live="polite">
        <motion.div key={r?.id ?? "ours"} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="mx-auto max-w-3xl font-display text-[clamp(1.7rem,3.3vw,2.9rem)] leading-[1.25] tracking-[-0.02em]">
            {r ? r.body : "Skin care shouldn’t be another thing to do. It should be the part of the day you look forward to."}
          </p>
          {r && (
            <p className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-sage">
              <Stars rating={r.rating} /> {r.author}
              {product && (
                <Link href={`/shop/${product.slug}/`} className="underline underline-offset-4 hover:text-paper">
                  {product.name}
                </Link>
              )}
            </p>
          )}
        </motion.div>
      </div>
      {reviews.length > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Previous review" className="grid size-11 place-items-center border border-paper/30 hover:bg-paper hover:text-ink"><ArrowLeft size={17} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next review" className="grid size-11 place-items-center border border-paper/30 hover:bg-paper hover:text-ink"><ArrowRight size={17} /></button>
        </div>
      )}
      <span aria-hidden className="pointer-events-none absolute -bottom-20 right-[6%] animate-turn select-none text-[14rem] leading-none text-paper/[0.07]">✳</span>
    </section>
  );
}

export function storeFaqs() {
  const range = (m: ShippingMethod) => (m.minDays === m.maxDays ? `${m.minDays}` : `${m.minDays}–${m.maxDays}`);
  return [
    { question: "How do I know if something suits my skin?", answer: "Each product page says who it’s good for and lists every ingredient. Try a little on your inner arm for 24 hours first, and write to us if you’d like help choosing." },
    { question: "Are your products fragrance-free?", answer: "Many come in a fragrance-free version. Pick the scent on the product page, or use the scent filter in the shop. Our scents come from plant oils and extracts, and some people react to those too." },
    { question: "How long do they keep?", answer: "The label shows how many months each one keeps after opening. Keep lids closed, and store them somewhere cool and out of direct sun." },
    { question: "How long does delivery take?", answer: `${shippingMethods.map((m) => `${m.name} takes ${range(m)} business days.`).join(" ")} Standard delivery is free on orders over ${formatPrice(site.freeShippingThreshold)}.` },
    { question: "Can I return something?", answer: "You have 30 days to return anything unopened. For hygiene reasons we can’t take back opened products unless they’re faulty. The details are on our returns and refunds page." },
  ];
}

export function StoreFaq() {
  return (
    <section className={cn(shell, "grid gap-10 py-20 sm:py-28 lg:grid-cols-12")}>
      <div className="lg:col-span-4">
        <SectionHeader eyebrow="Good to know" title={"Questions,\n*answered.*"} />
        <Link href="/contact/" className={cn(textLink, "mt-8")}>
          Ask us something else <ArrowUpRight size={15} />
        </Link>
      </div>
      <Reveal className="lg:col-span-8">
        <MotionAccordion items={storeFaqs()} className="[&>div]:p-0" />
      </Reveal>
    </section>
  );
}
