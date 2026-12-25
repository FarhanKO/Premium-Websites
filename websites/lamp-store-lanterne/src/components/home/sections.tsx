"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { CursorImageTrail } from "@/components/unlumen-ui/cursor-image-trail";
import { HoverExpand } from "@/components/unlumen-ui/hover-expand";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { shippingMethods, site, type ShippingMethod } from "@/lib/site";
import type { PublicReview } from "@/server/reviews";
import { ButtonLink, Reveal, SectionHeader, SplitHeading, Stars } from "@/components/ui/primitives";
import { getProduct, products, rooms, type Product } from "@/lib/products";
import { cn, formatPrice } from "@/lib/utils";

/* ----------------------------------------------------------------- rooms */

export function ShopByRoom() {
  const items = rooms.map((r) => ({
    label: r.name,
    sublabel: `${products.filter((p) => p.rooms.includes(r.id)).length} pieces`,
    image: `${r.image}?w=1100&q=68&auto=format&fit=crop`,
    imageAlt: r.name,
    description: r.description,
    href: `/rooms/${r.id}/`,
  }));
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeader eyebrow="Rooms" title={"Start with\nthe room."} />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-sm text-ink-2">Every room needs a different kind of light. Hover a room to look inside, then step in to see how we&apos;d light it.</p>
            <ButtonLink href="/rooms/" variant="outline" className="mt-8">
              See all six rooms <ArrowRight size={16} />
            </ButtonLink>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-8">
          <HoverExpand items={items} collapsedHeight={84} expandedHeight={360} className="text-ink [&_.font-semibold]:font-display [&_.font-semibold]:font-normal [&_.font-semibold]:!text-[clamp(1.6rem,3vw,2.6rem)]" />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ bestsellers */

const tabs = [
  { id: "best", label: "Bestsellers", filter: (p: (typeof products)[number]) => p.badge === "Bestseller" },
  { id: "new", label: "Just landed", filter: (p: (typeof products)[number]) => p.badge === "New" },
  { id: "under", label: "Under $200", filter: (p: (typeof products)[number]) => p.price < 200 },
] as const;

export function FeaturedGrid() {
  const [tab, setTab] = React.useState<(typeof tabs)[number]["id"]>("best");
  const list = products.filter(tabs.find((t) => t.id === tab)!.filter).slice(0, 4);
  return (
    <section className="bg-paper pb-24 sm:pb-32">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <SectionHeader eyebrow="The collection" title={"The ones people\ncome back for."}>
          <ButtonLink href="/shop/" variant="outline">
            Shop all 25 pieces <ArrowRight size={16} />
          </ButtonLink>
        </SectionHeader>

        <div className="mt-12 flex gap-1 overflow-x-auto rounded-full bg-paper-2 p-1 no-scrollbar sm:inline-flex" role="tablist" aria-label="Product groups">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn("relative shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-colors", tab === t.id ? "text-paper" : "text-ink-2 hover:text-ink")}
            >
              {tab === t.id && <motion.span layoutId="featured-tab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4" role="tabpanel">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => (
              <motion.div
                key={`${tab}-${p.slug}`}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
              >
                <ProductCard product={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- process */

const steps = [
  { n: "01", title: "Spun", body: "Each shade starts as a flat disc of aluminium, pressed over a wooden form on a lathe by hand. A dome takes about eleven minutes.", image: "photo-1604610728890-6f4b631ed081" },
  { n: "02", title: "Finished", body: "Powder-coated or hand-brushed, cured, then inspected under raking light. Anything with a flaw goes back to the start.", image: "photo-1568482224714-7843360d588a" },
  { n: "03", title: "Wired", body: "Cloth cords, ceramic sockets, and warm LEDs that we test for flicker at every point on a dimmer.", image: "photo-1559924508-1461423083c5" },
  { n: "04", title: "Tested", body: "Every lamp burns for 24 hours before it is boxed in recycled, plastic-free packaging and sent your way.", image: "photo-1540932239986-30128078f3c5" },
];

export function Process() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section ref={ref} className="relative bg-night text-paper lg:h-[400vh]" aria-label="How a Lanterne lamp is made">
      <div className="grain relative overflow-hidden lg:sticky lg:top-0 lg:h-screen">
        <div className="mx-auto flex max-w-[1600px] items-end justify-between px-4 pt-24 sm:px-8 lg:pt-[12vh]">
          <SectionHeader dark eyebrow="Made slowly" title={"From a flat disc\nto a lamp."} />
          <div className="hidden w-48 lg:block">
            <div className="h-px w-full bg-paper/15">
              <motion.div style={{ width: bar }} className="h-px bg-ember-2" />
            </div>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-paper/55">Scroll</p>
          </div>
        </div>

        {/* Desktop: pinned horizontal track. Mobile: simple stack. */}
        <motion.ol style={{ x }} className="mt-12 hidden w-[400%] lg:flex">
          {steps.map((s) => (
            <li key={s.n} className="grid w-1/4 grid-cols-12 items-center gap-10 px-8">
              <div className="relative col-span-6 col-start-2 aspect-[4/3] overflow-hidden rounded-[28px]">
                <Image src={`https://images.unsplash.com/${s.image}`} alt="" fill sizes="45vw" className="object-cover" />
              </div>
              <div className="col-span-4">
                <p className="font-display text-[9rem] leading-none tracking-[-0.06em] text-ember-2/90">{s.n}</p>
                <p className="mt-2 font-display text-5xl tracking-tight">{s.title}</p>
                <p className="mt-4 max-w-sm text-lg leading-relaxed text-paper/60">{s.body}</p>
              </div>
            </li>
          ))}
        </motion.ol>
        <ol className="mt-12 space-y-14 px-4 pb-24 sm:px-8 lg:hidden">
          {steps.map((s) => (
            <Reveal as="li" key={s.n}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                <Image src={`https://images.unsplash.com/${s.image}`} alt="" fill sizes="100vw" className="object-cover" />
              </div>
              <p className="mt-5 font-display text-6xl tracking-tight text-ember-2">{s.n}</p>
              <p className="font-display text-4xl">{s.title}</p>
              <p className="mt-2 text-paper/60">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- lookbook */

const trailSrc = (p: Product) => (p.images[0].startsWith("/") ? p.images[0] : `${p.images[0]}?w=360&q=60&auto=format&fit=crop`);

export function Lookbook() {
  const [trailProducts] = React.useState(() => products.filter((p) => p.images.length).slice(0, 12));
  const items = React.useMemo(
    () =>
      trailProducts.map((p) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={p.slug} src={trailSrc(p)} alt="" className="aspect-[3/4] rounded-xl object-cover shadow-2xl" draggable={false} />
      )),
    [trailProducts],
  );
  // Warm the cache before the cursor reaches the section so trail images
  // appear instantly instead of popping in blank.
  const preload = React.useCallback(() => {
    trailProducts.forEach((p) => {
      const img = new window.Image();
      img.src = trailSrc(p);
    });
  }, [trailProducts]);
  return (
    <motion.section className="bg-paper" viewport={{ once: true, margin: "600px 0px" }} onViewportEnter={preload}>
      <CursorImageTrail items={items} itemSize={170} trailLength={9} spawnDistance={90} rotationRange={12} className="hidden min-h-[80vh] items-center justify-center md:flex">
        <div className="pointer-events-none relative z-0 px-8 py-32 text-center">
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-ink-3">The archive</p>
          <SplitHeading text={"Move through\nthe whole collection."} className="font-display text-[clamp(3rem,7vw,7rem)] leading-[0.92] tracking-[-0.04em]" />
          <p className="mx-auto mt-6 max-w-md text-ink-2">{products.length} pieces, five types, one warm colour temperature. Move your cursor around this space.</p>
        </div>
        <div className="absolute bottom-10 left-1/2 z-[100] -translate-x-1/2">
          <ButtonLink href="/shop/" variant="primary" size="lg">
            Browse everything <ArrowRight size={18} />
          </ButtonLink>
        </div>
      </CursorImageTrail>

      <div className="px-4 py-24 md:hidden">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-3">The archive</p>
        <p className="font-display text-5xl leading-[0.95] tracking-tight">Move through the whole collection.</p>
        <div className="no-scrollbar -mx-4 mt-8 flex gap-3 overflow-x-auto px-4">
          {trailProducts.map((p) => (
            <Link key={p.slug} href={`/shop/${p.slug}/`} className="relative aspect-[3/4] w-40 shrink-0 overflow-hidden rounded-xl">
              <Image src={p.images[0]} alt={p.name} fill sizes="160px" className="object-cover" />
            </Link>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

/* ---------------------------------------------------------------- reviews */

/** Real, published reviews only. The section stays away until there are three to show. */
export function Reviews({ reviews }: { reviews: PublicReview[] }) {
  const shown = reviews.flatMap((review) => {
    const product = getProduct(review.itemId);
    return product ? [{ product, review }] : [];
  });
  if (shown.length < 3) return null;
  const columns = [0, 1, 2].map((c) => shown.filter((_, i) => i % 3 === c));
  const average = shown.reduce((n, r) => n + r.review.rating, 0) / shown.length;
  return (
    <section className="overflow-hidden bg-paper-2 py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeader eyebrow="Reviews" title={"Rooms we've\nhelped light."} />
          <Reveal delay={0.1} className="mt-8 flex items-center gap-4">
            <Stars rating={average} size={18} />
            <p className="text-sm text-ink-2">A selection of recent customer reviews</p>
          </Reveal>
        </div>
        <div className="relative h-[620px] lg:col-span-8 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]">
          <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {columns.map((col, ci) => (
              <div key={ci} className={cn("overflow-hidden", ci === 1 && "hidden sm:block", ci === 2 && "hidden xl:block")}>
                <div className={cn("flex flex-col gap-4 animate-marquee-y hover:[animation-play-state:paused]", ci === 1 && "[animation-direction:reverse]")} style={{ ["--marquee-duration" as string]: `${38 + ci * 6}s` }}>
                  {[...col, ...col].map(({ product, review }, i) => (
                    <figure key={i} aria-hidden={i >= col.length} className="rounded-3xl bg-surface p-6 shadow-[0_10px_30px_-20px_rgba(26,23,20,0.3)]">
                      <Stars rating={review.rating} />
                      <blockquote className="mt-3">
                        <p className="font-display text-xl leading-snug tracking-tight">“{review.title}”</p>
                        <p className="mt-2 text-sm leading-relaxed text-ink-2">{review.body}</p>
                      </blockquote>
                      <figcaption className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4">
                        <div className="relative size-10 overflow-hidden rounded-full bg-paper-2">
                          <Image src={product.images[0]} alt="" fill sizes="40px" className="object-cover" />
                        </div>
                        <div className="min-w-0 text-sm">
                          <p className="font-medium">{review.author}</p>
                          <Link href={`/shop/${product.slug}/`} tabIndex={i >= col.length ? -1 : undefined} className="truncate text-ink-3 hover:underline">
                            {product.name}
                          </Link>
                        </div>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- faq */

export function storeFaqs() {
  const range = (m: ShippingMethod) => (m.minDays === m.maxDays ? `${m.minDays}` : `${m.minDays}–${m.maxDays}`);
  return [
    { question: "Do I need an electrician to install a pendant?", answer: "Pendants and hard-wired sconces should be installed by a qualified electrician. Plug-in sconces, table, floor and desk lamps need no installation." },
    { question: "What bulbs do your lamps use?", answer: "Each product page lists the bulb it takes and whether one is included. We recommend warm 2700 K bulbs." },
    { question: "How long does delivery take?", answer: `${shippingMethods.map((m) => `${m.name} takes ${range(m)} business days.`).join(" ")} Standard delivery is free on orders over ${formatPrice(site.freeShippingThreshold)}.` },
    { question: "Can I return something?", answer: "Yes. You have 30 days to return any unused piece in its original packaging. The details are on our returns and refunds page." },
    { question: "What does the 5-year warranty cover?", answer: "Electrical components, finishes and structural parts for five years from delivery. If something fails, we'll repair or replace it." },
  ];
}

export function StoreFaq() {
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeader eyebrow="Good to know" title={"Questions,\nanswered."} />
          <Reveal delay={0.1}>
            <Link href="/shop/" className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
              Still unsure? Start with our bestsellers <ArrowUpRight size={15} />
            </Link>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-8">
          <MotionAccordion items={storeFaqs()} className="[&>div]:p-0" />
        </Reveal>
      </div>
    </section>
  );
}
