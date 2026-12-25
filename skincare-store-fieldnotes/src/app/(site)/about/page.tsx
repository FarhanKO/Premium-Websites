import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { ButtonLink, Eyebrow, Reveal, SplitHeading } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Our story",
  alternates: { canonical: "about/" },
  description: "Fieldnotes is a small botanical studio making plant-based skincare in small batches.",
};

const shell = "mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-[5vw]";

const beliefs = [
  { title: "Clear formulas.", body: "Every ingredient is on the product page and the label, in the order it’s used. If we can’t explain why something is in the jar, it isn’t." },
  { title: "Small batches.", body: "We make a few hundred at a time. It keeps everything fresh, and it means we sometimes run out. We’ll email you when it’s back." },
  { title: "Less, on purpose.", body: "A short shelf, not a long list. Most people need three of them, and we’d rather you finished the bottle than filled the shelf." },
  { title: "Glass and paper.", body: "Bottles and jars are glass you can refill, reuse or recycle. Bars come in paper. The box is card, start to finish." },
];

const days = [
  { label: "Gather", body: "We buy flowers, seeds and oils by the harvest and write down where each lot came from.", image: "photo-1782332576258-bcde16561e68", alt: "A field of small white flowers in golden evening light" },
  { label: "Blend", body: "Batches are mixed slowly by hand, then rested, checked and rested again.", image: "photo-1793539267097-48798960eed1", alt: "A clear drop falling from a glass pipette into an amber bottle" },
  { label: "Bottle", body: "Each batch is poured into dark glass, dated and packed for the post.", image: "photo-1672062519525-5c04bfaefea3", alt: "Dark glass bottles and a jar lined up on a wooden shelf" },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-paper-2">
        <div className={`${shell} grid items-end gap-10 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.3fr_0.7fr] lg:pb-24`}>
          <div>
            <Eyebrow className="animate-fade-up">Our story</Eyebrow>
            <SplitHeading as="h1" play text={"Notes from\nthe garden, *kept\nin a bottle.*"} className="mt-6 font-display text-[clamp(3.2rem,7.8vw,8rem)] leading-[0.94] tracking-[-0.06em]" />
          </div>
          <p className="max-w-md animate-fade-up text-lg leading-relaxed text-ink-2" style={{ animationDelay: "0.4s" }}>
            Fieldnotes began as a notebook: what was in flower, what it was good for, what we’d try next. The skincare came later. The habit of writing everything down stayed.
          </p>
        </div>
      </section>

      <section className={`${shell} py-20 sm:py-28`}>
        <ol className="grid gap-10 md:grid-cols-3 md:gap-5">
          {days.map((d, i) => (
            <Reveal as="li" key={d.label} delay={i * 0.1} className={i === 1 ? "md:mt-16" : i === 2 ? "md:mt-32" : undefined}>
              <div className="relative aspect-[4/5] overflow-hidden bg-paper-3">
                <Image src={`https://images.unsplash.com/${d.image}`} alt={d.alt} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover" />
              </div>
              <h2 className="mt-5 font-display text-3xl tracking-[-0.03em]">{d.label}</h2>
              <p className="mt-2 max-w-sm leading-relaxed text-ink-2">{d.body}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section id="beliefs" className="scroll-mt-20 bg-forest text-paper">
        <div className={`${shell} grid gap-12 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr]`}>
          <div>
            <Eyebrow dark>What we hold to</Eyebrow>
            <SplitHeading text={"Kept simple,\n*on purpose.*"} className="mt-6 font-display text-[clamp(2.7rem,4.8vw,4.8rem)] leading-[1] tracking-[-0.05em]" />
          </div>
          <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {beliefs.map((b) => (
              <Reveal key={b.title}>
                <dt className="font-display text-2xl tracking-[-0.02em]">{b.title}</dt>
                <dd className="mt-3 leading-relaxed text-paper/80">{b.body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${shell} py-20 text-center sm:py-28`}>
        <SplitHeading text={"Start with *three\nsmall steps.*"} className="font-display text-[clamp(2.7rem,5.4vw,5.4rem)] leading-[1] tracking-[-0.05em]" />
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/rituals/" size="lg">Build your ritual <ArrowUpRight size={17} /></ButtonLink>
          <ButtonLink href="/shop/" variant="outline" size="lg">Shop all</ButtonLink>
        </div>
      </section>
    </>
  );
}
