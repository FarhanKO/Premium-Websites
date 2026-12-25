"use client";

import * as React from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";

import { film } from "@/lib/media";
import { site } from "@/lib/site";
import { words } from "@/lib/story";
import { cn } from "@/lib/utils";

/* A single film held full-bleed while three chapters of copy pass through it.
   Each chapter changes side so the coastline is never covered for long. */

const chapters = [
  { text: "home-coast-1", side: "left" },
  { text: "home-coast-2", side: "right" },
  { text: "home-coast-3", side: "left" },
] as const;

function Chapter({ i, progress, c }: { i: number; progress: MotionValue<number>; c: (typeof chapters)[number] }) {
  const w = words(c.text);
  const span = 1 / chapters.length;
  const start = i * span;
  const opacity = useTransform(progress, [start, start + span * 0.25, start + span * 0.75, start + span], [0, 1, 1, 0]);
  const y = useTransform(progress, [start, start + span], ["9vh", "-9vh"]);
  const blur = useTransform(progress, [start, start + span * 0.25, start + span * 0.75, start + span], [10, 0, 0, 10]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  return (
    <motion.div
      style={{ opacity, y, filter }}
      className={cn(
        "absolute inset-0 mx-auto flex max-w-[1680px] items-center px-5 sm:px-8 lg:px-12",
        c.side === "right" ? "justify-end text-right" : "justify-start",
      )}
    >
      <div className="max-w-xl">
        <p className="eyebrow text-white/75">
          <span className="font-display mr-3 text-[15px] normal-case italic tracking-normal">0{i + 1}</span>
          {w.eyebrow}
        </p>
        <h3 className="font-display mt-5 text-[clamp(2.6rem,6vw,6rem)] leading-[0.95] text-shadow-soft">{w.title}</h3>
        <p className={cn("mt-7 max-w-md text-[16px] leading-relaxed text-white/85", c.side === "right" && "ml-auto")}>{w.body}</p>
      </div>
    </motion.div>
  );
}

export function Chapters() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [current, setCurrent] = React.useState(0);
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  const enter = useScroll({ target: ref, offset: ["start end", "start start"] }).scrollYProgress;
  const clip = useTransform(enter, [0, 1], ["inset(14% 10% 0% 10%)", "inset(0% 0% 0% 0%)"]);

  useMotionValueEvent(scrollYProgress, "change", (p) => setCurrent(Math.min(chapters.length - 1, Math.floor(p * chapters.length))));

  return (
    <section ref={ref} aria-label="The coast" className="relative h-[360vh] bg-[#f4ede2]">
      <motion.div style={{ clipPath: clip }} className="sticky top-0 h-[100svh] overflow-hidden bg-night text-white">
        <motion.div style={{ scale }} className="media-grain absolute inset-0">
          <video className="size-full object-cover" src={film.coast.src} poster={film.coast.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden />
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,9,8,0.05),rgba(10,9,8,0.45))]" />
        <div aria-hidden className="absolute inset-0 bg-black/15" />

        {chapters.map((c, i) => (
          <Chapter key={c.text} i={i} progress={scrollYProgress} c={c} />
        ))}

        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1680px] items-end justify-between px-5 pb-8 sm:px-8 lg:px-12">
          <p className="eyebrow text-white/70">{site.place} from the air</p>
          <div className="flex items-center gap-4" aria-hidden>
            <span className="font-display text-[15px] italic tabular">0{current + 1}</span>
            <span className="relative block h-px w-24 bg-white/30">
              <motion.span style={{ scaleX: scrollYProgress }} className="absolute inset-0 origin-left bg-white" />
            </span>
            <span className="font-display text-[15px] italic tabular">0{chapters.length}</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
