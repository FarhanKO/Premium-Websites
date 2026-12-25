"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

import { Container, SectionMark } from "@/components/ui/primitives";
import { PerspectiveFlow } from "@/components/unlumen-ui/perspective-flow";
import { TextReveal } from "@/components/unlumen-ui/text-reveal";
import { img, sized } from "@/lib/media";
import { history, journal, words, type HistoryEntry } from "@/lib/story";

const gallery = [
  { src: img.arcade, alt: "A stone arcade" },
  { src: img.salon, alt: "A salon with tall windows" },
  { src: img.louisChairs, alt: "Louis-style chairs in a panelled room" },
  { src: img.chandelier, alt: "A crystal chandelier" },
  { src: img.cypress, alt: "Cypress trees" },
  { src: img.parisWindow, alt: "A tall French window" },
  { src: img.gardenSalon, alt: "A salon opening onto the garden" },
  { src: img.colonnade, alt: "A colonnade" },
].map((p) => ({ ...p, src: sized(p.src, 700, 840) }));

export function HouseView() {
  const pictures = words("house-pictures");
  return (
    <>
      <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <SectionMark index="I" label="A short history" />
          <TextReveal
            as="p"
            staggerDelay={0.014}
            className="font-display mt-14 max-w-5xl text-[clamp(1.9rem,3.8vw,3.6rem)] leading-[1.12]"
            text={words("house-intro").title}
          />
          <ol className="mt-24 border-t border-line">
            {history.map((t, i) => (
              <TimelineRow key={t.id} item={t} index={i} />
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-ivory-2 pt-24">
        <Container>
          <SectionMark index="II" label="The house in pictures" />
          <p className="font-display mt-10 max-w-2xl text-[clamp(1.8rem,3vw,2.8rem)] leading-[1.1]">{pictures.title}</p>
        </Container>
        {/* Unlumen perspective flow: each photograph tilts out of the page as it passes */}
        <PerspectiveFlow images={gallery} maxWidth="1100px" minItemWidth={300} gap="3rem" perspective={1100} />
      </section>

      <Portrait />

      {journal.length > 0 && <section id="journal" className="scroll-mt-24 bg-ivory py-24 lg:py-32">
        <Container>
          <SectionMark index="IV" label="From the journal" />
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {journal.map((j) => (
              <article key={j.id} className="group">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={j.image} alt={j.imageAlt ?? ""} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]" />
                </div>
                <p className="eyebrow mt-5 text-ink-3">{j.kicker}</p>
                <p className="font-display mt-2 text-[26px] leading-tight">{j.title}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>}
    </>
  );
}

function TimelineRow({ item, index }: { item: HistoryEntry; index: number }) {
  const ref = React.useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "start 45%"] });
  const still = useReducedMotion();
  const opacity = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [0.25, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [still ? 0 : index % 2 ? 30 : -30, 0]);
  return (
    <motion.li ref={ref} style={{ opacity }} className="grid gap-6 border-b border-line py-10 md:grid-cols-[220px_1fr_1.2fr] md:gap-12">
      <motion.span style={{ x }} className="justify-self-start font-display text-[clamp(3rem,6vw,5.5rem)] leading-none tabular">
        {item.year}
      </motion.span>
      <p className="font-display text-[clamp(1.4rem,2.2vw,2rem)] leading-tight">{item.title}</p>
      <p className="text-[15.5px] leading-relaxed text-ink-2">{item.body}</p>
    </motion.li>
  );
}

function Portrait() {
  const w = words("house-people");
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  return (
    <section ref={ref} className="relative isolate min-h-[100svh] overflow-hidden bg-night text-white">
      <motion.div style={{ y }} className="media-grain absolute inset-[-10%_0] -z-10">
        <Image src={img.doorman} alt="A doorman in a top hat outside the house" fill sizes="100vw" className="object-cover" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(10,9,8,0.65),rgba(10,9,8,0.1))]" />
      <div className="mx-auto flex min-h-[100svh] max-w-[1680px] flex-col justify-center px-5 py-24 sm:px-8 lg:px-12">
        <SectionMark index="III" label="The people" light className="max-w-md" />
        <blockquote className="font-display mt-10 max-w-3xl text-[clamp(2rem,4.4vw,4.2rem)] italic leading-[1.1] text-shadow-soft">
          “{w.title}”
        </blockquote>
        <p className="eyebrow mt-10 text-white/75">{w.eyebrow}</p>
        <p className="mt-8 max-w-md text-[15px] leading-relaxed text-white/80">{w.body}</p>
      </div>
    </section>
  );
}
