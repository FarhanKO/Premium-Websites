"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { ButtonLink, Eyebrow } from "@/components/ui/primitives";

const LINES = [
  { text: "Skin care," },
  { text: "rooted in" },
  { text: "ritual.", em: true },
];

export function Hero() {
  const ref = React.useRef<HTMLElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", calm ? "0%" : "8%"]);
  const px = useSpring(0, { stiffness: 60, damping: 18 });
  const py = useSpring(0, { stiffness: 60, damping: 18 });

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative overflow-hidden bg-paper-2">
      <div className="mx-auto grid max-w-[1600px] items-center gap-10 px-5 pb-10 pt-10 sm:px-10 md:grid-cols-[0.88fr_1.12fr] md:pb-16 md:pt-12 lg:px-[5vw]">
        <div className="relative z-10">
          <Eyebrow className="animate-fade-up">A softer way to care</Eyebrow>
          <h1 id="hero-title" className="mt-6 font-display text-[clamp(3.6rem,8.3vw,8.4rem)] leading-[0.92] tracking-[-0.065em]">
            {LINES.map((l, i) => (
              <span key={l.text} className="-mx-[0.08em] -mb-[0.16em] block overflow-hidden px-[0.08em] pb-[0.18em]">
                <span className="block animate-split-rise" style={{ animationDelay: `${i * 0.14}s` }}>
                  {l.em ? <em>{l.text}</em> : `${l.text} `}
                </span>
              </span>
            ))}
          </h1>
          <p className="mt-8 max-w-sm animate-fade-up leading-[1.8] text-ink-2" style={{ animationDelay: "0.3s" }}>
            Good things take their time. Thoughtful, plant-powered essentials that make the everyday feel a little more yours.
          </p>
          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-x-8 gap-y-5" style={{ animationDelay: "0.42s" }}>
            <ButtonLink href="/shop/" size="lg">
              Find your feel <ArrowUpRight size={17} />
            </ButtonLink>
            <p className="flex items-center gap-3 text-[13px] leading-snug text-ink-2">
              <span aria-hidden className="inline-block animate-turn text-2xl leading-none text-clay">✳</span>
              <span>
                Small-batch formulas
                <br />
                for skin and soul
              </span>
            </p>
          </div>
        </div>

        <div
          className="relative aspect-[4/5] animate-unveil overflow-hidden bg-clay-3 md:aspect-auto md:h-[min(74vh,720px)] md:min-h-[460px]"
          onPointerMove={(e) => {
            if (calm || e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            px.set(((e.clientX - r.left) / r.width - 0.5) * -14);
            py.set(((e.clientY - r.top) / r.height - 0.5) * -14);
          }}
          onPointerLeave={() => {
            px.set(0);
            py.set(0);
          }}
        >
          <motion.div className="absolute -inset-[5%]" style={{ x: px, y: py }}>
            <motion.div className="absolute inset-0" style={{ y: drift }}>
              <Image
                src="https://images.unsplash.com/photo-1793100123518-03651c9c40d0"
                alt="An amber glass bottle on pale stone, with a leaf shadow on the wall behind it"
                fill
                priority
                sizes="(min-width: 768px) 56vw, 100vw"
                className="object-cover object-[50%_72%]"
              />
            </motion.div>
          </motion.div>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-forest/65 via-transparent to-transparent" />
          <div aria-hidden className="absolute right-6 top-6 grid size-28 animate-stamp place-items-center rounded-full border border-forest/40 text-center text-[10px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-forest sm:size-32">
            <span>
              made with care
              <span className="block text-xl leading-tight">✳</span>
              kept simple
            </span>
          </div>
          <p className="absolute bottom-6 left-6 right-6 font-display text-lg italic text-paper sm:text-xl">No rush. No fuss. Just good skin days.</p>
        </div>
      </div>
      <p aria-hidden className="absolute right-3 top-1/2 hidden -translate-y-1/2 text-[11px] uppercase tracking-[0.22em] text-ink-3 [writing-mode:vertical-rl] 2xl:block">
        Grow slow · Glow soft · Grow slow · Glow soft
      </p>
    </section>
  );
}
