import type { Metadata } from "next";
import Image from "next/image";

import { PageIntro } from "@/components/site/page-intro";
import { Materials } from "@/components/story/materials";
import { ButtonLink, Reveal } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our story",
  alternates: { canonical: "our-story/" },
  description: "Why Mirelune makes handbags, clothes and jewellery slowly and in small numbers.",
};

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

const sections = [
  {
    id: "concept",
    title: "Concept",
    image: u("1691480250099-a63081ecfcb8"),
    alt: "A structured tan leather bag held at someone’s side",
    text: "At Mirelune, we believe in creating a refined collection of elegant, versatile pieces that evolve with you. Each design is made in small batches and perfected through care and attention to every detail. Every bag is made to inspire confidence, not only in how it looks and feels, but also in where it comes from and how it was made.",
  },
  { id: "material", title: "Material", image: u("1637759292654-a12cb2be085e"), alt: "A close view of tan full-grain leather and a stitched handle" },
  {
    id: "design",
    title: "Design",
    image: "/images/craft-design-sketch-1920.webp",
    alt: "Pencil sketches of handbags on a designer’s desk",
    text: "Every piece is planned with purpose, from the first sketch to the final stitch. We make bags and accessories that are truly useful in everyday life and still bring elegant style, by day and by night. Rather than chasing quantity, we focus on a carefully edited collection of designs that are tested, refined and perfected with feedback from real customers.",
  },
  {
    id: "team",
    title: "Our team",
    image: u("1531188929123-0cfa61e6c770"),
    alt: "Hands marking stitch holes in a strip of leather",
    text: "Mirelune is newly born, so right now we’re only two people, supported by visionary freelancers, trusted partners and, most importantly, a community of remarkable people who buy, believe in and cheer for what we create. Every success we have is possible because of you.",
  },
];

export default function StoryPage() {
  return (
    <>
      <PageIntro title="Our story" image="/images/craft-leather-artisan-1920.webp" alt="Hands stitching a piece of tan leather at a workbench">
        The birth of a new breeze in timeless luxury.
      </PageIntro>

      <div className="mx-auto max-w-3xl px-5 py-20 sm:py-28">
        <h2 className="font-display text-h2">From the two hearts behind Mirelune</h2>
        <div className="mt-6 space-y-6 text-lg leading-relaxed text-ink-2">
          <p>
            In a world that constantly chases bigger, faster and more, we wanted to create something that honours the opposite: pieces that are high in quality, slow in spirit, meaningful in purpose and deeply personal in design. Mirelune was founded on a simple principle, to make beautiful, everyday pieces that outlast trends and seasons.
          </p>
          <p>
            We believe in quiet luxury and conscious living. We create not just bags, but companions for life’s many journeys: modern, versatile and enduring. They’re for those who dream, those who do, and those who carry their world with grace.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] space-y-20 px-5 pb-20 sm:space-y-32 sm:px-10 sm:pb-28">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="grid scroll-mt-28 items-center gap-8 md:grid-cols-2 md:gap-16">
            <Reveal className={cn("relative aspect-[4/5] overflow-hidden rounded-lg bg-paper-2", i % 2 === 1 && "md:order-last")}>
              <Image src={s.image} alt={s.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </Reveal>
            <div>
              <h2 id={`${s.id}-title`} className="font-display text-h1">{s.title}</h2>
              {s.text ? <p className="mt-6 text-lg leading-relaxed text-ink-2">{s.text}</p> : <Materials />}
            </div>
          </section>
        ))}
      </div>

      <section className="bg-wine px-5 py-20 text-center text-paper sm:py-28">
        <p className="mx-auto max-w-[24ch] font-display text-h2">Thank you for being a part of this journey and our story.</p>
        <ButtonLink href="/shop/" variant="clay" size="lg" className="mt-9">See the collection</ButtonLink>
      </section>
    </>
  );
}
