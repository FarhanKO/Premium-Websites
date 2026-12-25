import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/ui/primitives";
import { getProduct } from "@/lib/products";
import { cn, formatPrice } from "@/lib/utils";
import { loadLive } from "@/server/live";

export const metadata: Metadata = {
  title: "Lookbook",
  alternates: { canonical: "lookbook/" },
  description: "Complete looks and styling ideas from the latest Mirelune collections.",
};

const looks = [
  {
    title: "Urban elegance",
    text: "A cream coat, a clean line and one deep note of burgundy.",
    image: "/images/hero-city-model-1920.webp",
    at: "object-[33%_50%]",
    alt: "A woman in a cream coat crossing a sunlit square with a burgundy bag",
    pieces: ["structured-leather-weekender", "classic-trench-coat", "minimalist-gold-hoops"],
  },
  {
    title: "Subtle details",
    text: "An open collar and a single fine chain.",
    image: "https://images.unsplash.com/photo-1633555234296-657a18d8b81a",
    at: "",
    alt: "A fine gold chain worn with an open white shirt",
    pieces: ["petit-coeur-necklace", "ivory-silk-blouse", "celeste-evening-clutch"],
  },
  {
    title: "Modern essentials",
    text: "Black on black, with a bag that holds its shape.",
    image: "https://images.unsplash.com/photo-1765114459508-2666016760af",
    at: "",
    alt: "A black blazer worn with a black half-moon bag",
    pieces: ["vesper-half-moon-bag", "tailored-wool-trousers", "ligne-herringbone-chain"],
  },
  {
    title: "Summer breeze",
    text: "Washed linen, sea air, and nothing you have to iron.",
    image: "https://images.unsplash.com/photo-1789145508216-ade0a26d518a",
    at: "object-top",
    alt: "A woman in a flowing linen dress on a beach",
    pieces: ["flowing-linen-maxi-dress", "luna-crossbody", "minimalist-gold-hoops"],
  },
];

export default async function LookbookPage() {
  await loadLive();
  return (
    <>
      <PageIntro title="Lookbook">Inspiration for your wardrobe. Discover complete looks and styling ideas from our latest collections.</PageIntro>
      <div className="mx-auto max-w-[1400px] space-y-20 px-5 pb-28 sm:space-y-28 sm:px-10">
        {looks.map((look, i) => (
          <section key={look.title} aria-label={look.title} className="grid items-center gap-8 md:grid-cols-12 md:gap-14">
            <Reveal className={cn("relative aspect-[4/5] overflow-hidden rounded-lg bg-paper-2 md:col-span-7", i % 2 === 1 && "md:order-last")}>
              <Image src={look.image} alt={look.alt} fill priority={i === 0} sizes="(min-width: 768px) 56vw, 100vw" className={cn("object-cover", look.at)} />
            </Reveal>
            <Reveal className="md:col-span-5" delay={0.1}>
              <h2 className="font-display text-h1">{look.title}</h2>
              <p className="mt-3 text-lg text-ink-2">{look.text}</p>
              <ul className="mt-7 divide-y divide-ink/10 border-y border-ink/10">
                {look.pieces.map((slug) => {
                  const p = getProduct(slug);
                  if (!p) return null;
                  return (
                    <li key={slug}>
                      <Link href={`/shop/${slug}/`} className="group flex items-center gap-4 py-3">
                        <span className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-paper-2">
                          <Image src={p.images[0]} alt="" fill sizes="80px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                        </span>
                        <span className="min-w-0 flex-1 leading-snug underline-offset-4 group-hover:underline">{p.name}</span>
                        <span className="tabular-nums text-ink-2">{p.stock ? formatPrice(p.price) : "Sold out"}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </section>
        ))}
      </div>
    </>
  );
}
