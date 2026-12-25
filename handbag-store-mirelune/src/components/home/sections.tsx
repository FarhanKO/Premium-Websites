"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { Logo } from "@/components/site/logo";
import { ButtonLink, Reveal, Stars } from "@/components/ui/primitives";
import { getProduct, products } from "@/lib/products";
import { cn } from "@/lib/utils";
import type { PublicReview } from "@/server/reviews";

const shell = "mx-auto max-w-[1400px] px-5 sm:px-10";

export function Featured() {
  const rail = React.useRef<HTMLUListElement>(null);
  const [ends, setEnds] = React.useState({ start: true, end: false });
  const score = (badge?: string) => (badge === "Bestseller" ? 0 : badge ? 1 : 2);
  const shown = products
    .filter((p) => p.stock > 0)
    .sort((a, b) => score(a.badge) - score(b.badge) || a.drop - b.drop)
    .slice(0, 8);

  const measure = () => {
    const el = rail.current;
    if (el) setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  const move = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section aria-labelledby="featured" className="py-20 sm:py-28">
      <div className={cn(shell, "flex items-end justify-between gap-6")}>
        <Reveal>
          <h2 id="featured" className="font-display text-h1">Featured pieces</h2>
          <p className="mt-3 text-lg text-ink-2">Handpicked from our latest collection to elevate your style.</p>
        </Reveal>
        <div className="hidden gap-2 md:flex">
          {([[-1, "Earlier pieces", ends.start, ArrowLeft], [1, "More pieces", ends.end, ArrowRight]] as const).map(([dir, label, off, Icon]) => (
            <button key={label} type="button" onClick={() => move(dir)} disabled={off} aria-label={label} className="grid size-11 place-items-center rounded-full border border-ink/25 transition-colors hover:border-wine hover:bg-wine hover:text-paper disabled:pointer-events-none disabled:opacity-35">
              <Icon size={18} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>
      <ul
        ref={rail}
        onScroll={measure}
        className="rail no-scrollbar mt-10 flex snap-x gap-4 overflow-x-auto pb-2 sm:gap-6"
      >
        {shown.map((p) => (
          <li key={p.slug} className="w-[72vw] shrink-0 snap-start sm:w-[300px] lg:w-[318px]">
            <ProductCard product={p} sizes="(min-width: 640px) 320px, 72vw" />
          </li>
        ))}
      </ul>
      <div className={cn(shell, "mt-10")}>
        <ButtonLink href="/shop/" variant="outline" size="lg">See all pieces</ButtonLink>
      </div>
    </section>
  );
}

const craft = [
  { title: "Signature leather", text: "Our defining material: refined, resilient, timeless.", image: "/images/craft-leather-artisan-1920.webp", alt: "Hands stitching a piece of tan leather at a workbench", tone: "bg-navy text-clay-2" },
  { title: "Handcrafted details", text: "Shaped by skilled hands, perfected through patience.", image: "/images/craft-jewelry-detail-1920.webp", alt: "Gold hoops and a fine necklace laid on pale stone", tone: "bg-rose text-ink" },
  { title: "Limited creations", text: "Produced in small numbers. Designed to remain rare.", image: "https://images.unsplash.com/photo-1794905039183-918e394e918a", alt: "A burgundy leather jacket worn with a matching bag", tone: "bg-wine-2 text-clay-2" },
];

export function Craft() {
  return (
    <section aria-label="How we make things">
      {craft.map((c, i) => (
        <div key={c.title} className="grid md:grid-cols-2">
          <div className={cn("relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[min(78vh,680px)]", i % 2 === 1 && "md:order-last")}>
            <Image src={c.image} alt={c.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className={cn("grid place-items-center px-6 py-16 text-center", c.tone)}>
            <Reveal className="flex flex-col items-center">
              <Logo mark className="h-16 text-current" />
              <h2 className="mt-8 font-display text-h2">{c.title}</h2>
              <p className="mt-3 max-w-[30ch] text-lg leading-relaxed">{c.text}</p>
              <Link href="/our-story/#material" className="mt-7 border-b border-current pb-1 font-bold transition-opacity hover:opacity-75">How it’s made</Link>
            </Reveal>
          </div>
        </div>
      ))}
    </section>
  );
}

export function Sketch() {
  return (
    <section className="relative isolate grid min-h-[70vh] place-items-end overflow-hidden bg-wine-2 text-white">
      <Image src="/images/craft-design-sketch-1920.webp" alt="Pencil sketches of handbags on a designer’s desk" fill sizes="100vw" className="-z-10 object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
      <div className={cn(shell, "w-full pb-12 sm:pb-16")}>
        <h2 className="max-w-2xl font-display text-h1">From the first sketch to the final stitch</h2>
        <ButtonLink href="/our-story/#design" variant="light" size="lg" className="mt-7 border-white/60">Read our story</ButtonLink>
      </div>
    </section>
  );
}

export function LookbookTeaser() {
  return (
    <section className={cn(shell, "grid items-center gap-10 py-20 sm:py-28 md:grid-cols-2 md:gap-16")}>
      <Reveal className="relative aspect-[4/5] overflow-hidden rounded-lg bg-paper-2">
        <Image src="https://images.unsplash.com/photo-1617733401065-c7bdf0b33417" alt="A woman in a camel trench coat and wide-brimmed hat by a river" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
      </Reveal>
      <Reveal delay={0.1}>
        <h2 className="font-display text-h1">Discover your signature style</h2>
        <p className="mt-5 max-w-[48ch] text-lg leading-relaxed text-ink-2">Explore our lookbook for inspiration, and see how our pieces come together to create complete looks.</p>
        <ButtonLink href="/lookbook/" size="lg" className="mt-8">View the lookbook</ButtonLink>
      </Reveal>
    </section>
  );
}

/** Real customer reviews. The section stays hidden until there are some. */
export function Voices({ reviews }: { reviews: PublicReview[] }) {
  if (reviews.length === 0) return null;
  return (
    <section aria-labelledby="voices" className="bg-paper-2 py-20 sm:py-24">
      <div className={shell}>
        <h2 id="voices" className="font-display text-h1">From the people who carry them</h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <li key={r.id} className="rounded-lg bg-surface p-7">
              <Stars rating={r.rating} />
              <p className="mt-4 font-display text-xl">{r.title}</p>
              <p className="mt-2 leading-relaxed text-ink-2">{r.body}</p>
              <p className="mt-5 text-sm text-ink-3">
                {r.author} on <Link href={`/shop/${r.itemId}/`} className="underline underline-offset-4 hover:text-wine">{getProduct(r.itemId)?.name}</Link>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
