"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";

import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, SectionMark } from "@/components/ui/primitives";
import { ProgressiveBlur } from "@/components/unlumen-ui/progressive-blur";
import { film } from "@/lib/media";
import { treatments } from "@/lib/spa";
import { words } from "@/lib/story";
import { formatPrice } from "@/lib/utils";

export function SpaFeature() {
  const w = words("home-spa");
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const signature = treatments.filter((t) => t.signature);

  return (
    <section ref={ref} className="relative isolate min-h-[115svh] overflow-hidden bg-night text-white">
      <motion.div style={{ y }} className="media-grain absolute inset-[-12%_0] -z-10">
        <video className="size-full object-cover" src={film.shade.src} poster={film.shade.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#8a7864]/25 mix-blend-multiply" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(20,17,14,0.05),rgba(20,17,14,0.5))]" />

      <div className="mx-auto flex min-h-[115svh] max-w-[1680px] flex-col px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <SectionMark index="IV" label={w.eyebrow || "The spa"} light />
        <div className="mt-auto grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <h2 className="font-display text-[clamp(3rem,8vw,8.5rem)] leading-[0.9] text-shadow-soft">
              {w.title}
              <br />
              <em>{w.accent}</em>
            </h2>
            <p className="mt-8 max-w-lg text-[16px] leading-relaxed text-white/85">
              {w.body}
            </p>
            <Link href="/spa" className={buttonClasses({ variant: "light", className: "mt-10" })}>
              Discover the spa <Arrow />
            </Link>
          </div>
          <div className="relative border border-white/25 bg-white/5 p-7 backdrop-blur-sm">
            <ProgressiveBlur side="top" size={24} strength={2} tint={false} />
            <p className="eyebrow text-white/70">Signatures</p>
            <ul className="mt-5 divide-y divide-white/20">
              {signature.map((t) => (
                <li key={t.id} className="flex items-baseline justify-between gap-6 py-4">
                  <span>
                    <span className="font-display block text-2xl">{t.name}</span>
                    <span className="text-[13px] text-white/65">{t.minutes} minutes</span>
                  </span>
                  <span className="font-display text-xl tabular">{formatPrice(t.price)}</span>
                </li>
              ))}
            </ul>
            <Link href="/spa#book" className="eyebrow link-line mt-5 inline-block pb-1 text-white">
              Book a treatment
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
