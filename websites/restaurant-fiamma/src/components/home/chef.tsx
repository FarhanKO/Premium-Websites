"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";
import { Eyebrow, SectionTitle } from "@/components/ui/primitives";
import { HoverExpand } from "@/components/unlumen-ui/hover-expand";
import ScrollRevealImage from "@/components/unlumen-ui/scroll-reveal-image";
import { spaces } from "@/lib/events";
import { site } from "@/lib/site";

export function Chef() {
  return (
    <section className="pb-28 pt-10 lg:pb-36">
      <ScrollRevealImage
        src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c"
        alt="The kitchen during service"
        height="78vh"
        fromWidth="46vw"
        toWidth="94vw"
        toRadius="28px"
        fromRadius="200px"
        radiusStart={0}
        quality={75}
        className="min-w-[88vw] sm:min-w-0"
      />

      <div className="mx-auto mt-20 grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-12">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[28px] lg:mx-0">
          <Image src="https://images.unsplash.com/photo-1689588532679-4bb5fdd8f6d5" alt={`${site.chef}, chef and owner`} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />
          <span className="absolute bottom-4 left-4 rounded-full bg-card/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] backdrop-blur">
            {site.chef}
          </span>
        </div>
        <div className="self-center">
          <Eyebrow>The chef</Eyebrow>
          <blockquote className="mt-6 font-serif text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.1] text-ink">
            “{site.chefQuote}”
          </blockquote>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
            {site.chefStory}
          </p>
          <Link href="/events/#spaces" className={buttonClasses({ variant: "outline", className: "mt-8" })}>
            Cook with {site.chef.split(" ")[0]} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Spaces() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-28 sm:px-8 lg:px-12 lg:pb-36">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <SectionTitle
          eyebrow="Private dining"
          title="Room for"
          accent="everyone"
          intro="From eight stools at the chef's counter to the whole restaurant. Hover a room to look inside, or tap to see menus and prices."
        />
        <HoverExpand
          collapsedHeight={76}
          expandedHeight={300}
          items={spaces.map((s) => ({
            label: s.name,
            sublabel: s.standing ? `${s.seated} seated · ${s.standing} standing` : `${s.seated} seats`,
            description: s.features[0] ?? "",
            image: s.image.startsWith("/") ? s.image : `${s.image}?w=1200&q=72&auto=format&fit=crop`,
            imageAlt: s.name,
            href: `/events/#${s.id}`,
          }))}
        />
      </div>
    </section>
  );
}
