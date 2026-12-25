"use client";

import * as React from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

import { BookingBar } from "@/components/book/booking-bar";
import { Crest } from "@/components/site/crest";
import { totalKeys } from "@/lib/rooms";
import { site } from "@/lib/site";
import { words } from "@/lib/story";
import { cn } from "@/lib/utils";

import { ScrollFrames } from "./scroll-frames";

/* ----------------------------------------------------------------------------
   The arrival, on film. Scrolling plays four seconds of a single move up the
   drive: past the flags and the fountain gardens to the portico, where the
   carved doors open onto the lobby. Chapters of copy pass through it and
   change sides, so the picture is never covered for long.
---------------------------------------------------------------------------- */

const FRAMES = 96;

/** Where each part of the move sits in the scroll: the drive and gardens, then the portico and doors. */
const chapters = [
  { from: 0.18, to: 0.55, index: "I", text: "home-approach", side: "left" },
  { from: 0.62, to: 0.97, index: "II", text: "home-doors", side: "right" },
] as const;

const NUMERALS = ["—", "I", "II"];

const ease = [0.16, 1, 0.3, 1] as const;

function Chapter({ c, progress }: { c: (typeof chapters)[number]; progress: MotionValue<number> }) {
  const w = words(c.text);
  const span = c.to - c.from;
  const opacity = useTransform(progress, [c.from, c.from + span * 0.22, c.to - span * 0.22, c.to], [0, 1, 1, 0]);
  const y = useTransform(progress, [c.from, c.to], ["6vh", "-6vh"]);
  const blur = useTransform(progress, [c.from, c.from + span * 0.22, c.to - span * 0.22, c.to], [10, 0, 0, 10]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  return (
    <motion.div
      style={{ opacity, y, filter }}
      className={cn(
        "pointer-events-none absolute inset-0 isolate mx-auto flex max-w-[1680px] items-center px-5 sm:px-8 lg:px-12",
        c.side === "right" ? "justify-end text-right" : "justify-start",
      )}
    >
      {/* shade on the side the words sit, travelling with them */}
      <div
        aria-hidden
        className={cn(
          "absolute -inset-y-[12vh] -z-10 w-[75vw] sm:w-[60vw]",
          c.side === "right" ? "right-0 bg-[linear-gradient(to_left,rgba(10,9,8,0.5),rgba(10,9,8,0))]" : "left-0 bg-[linear-gradient(to_right,rgba(10,9,8,0.5),rgba(10,9,8,0))]",
        )}
      />
      <div className="max-w-2xl">
        <p className="eyebrow text-white/80">
          <span className="font-display mr-3 text-[15px] normal-case italic tracking-normal">{c.index}</span>
          {w.eyebrow}
        </p>
        <p className="font-display mt-5 text-[clamp(2.2rem,4.6vw,4.6rem)] leading-[1] text-white text-shadow-soft">{w.title}</p>
      </div>
    </motion.div>
  );
}

export function Hero() {
  const w = words("home-hero");
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // a little inertia, so a flick of the wheel glides through the film rather than jumping
  const film = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.6 });
  const [chapter, setChapter] = React.useState(0);

  const titleOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.12], ["0vh", "-8vh"]);
  const barOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const barY = useTransform(scrollYProgress, [0, 0.05], ["0px", "40px"]);
  const counterOpacity = useTransform(scrollYProgress, [0.04, 0.1], [0, 1]);
  const veil = useTransform(scrollYProgress, [0.965, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setChapter(chapters.filter((c) => p >= c.from).length);
  });

  return (
    <section ref={ref} data-film-hero aria-label={`Arriving at ${site.name}`} className="relative h-[420vh] bg-night">
      <div className="sticky top-0 h-[100svh] overflow-hidden text-white">
        <ScrollFrames
          progress={film}
          count={FRAMES}
          base="/media/arrival"
          className="media-grain absolute inset-0"
          label={`Arriving at ${site.name}: up the drive past the flags and gardens to the carved front doors, which open onto the lobby`}
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,9,8,0.42),rgba(10,9,8,0.08)_32%,rgba(10,9,8,0.1)_60%,rgba(10,9,8,0.55))]" />

        <motion.div style={{ y: titleY, opacity: titleOpacity }} className="pointer-events-none absolute isolate inset-x-0 top-[calc(var(--header-h)+6vh)] px-5 text-center">
          {/* a soft shade behind the words so they hold over the flags and façade */}
          <div aria-hidden className="absolute left-1/2 top-[48%] -z-10 h-[160%] w-[min(1200px,130vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(10,9,8,0.5)_0%,rgba(10,9,8,0.28)_42%,rgba(10,9,8,0)_70%)]" />
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease, delay: 0.2 }}>
            <Crest className="mx-auto size-14 text-white/90 sm:size-16" />
          </motion.div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease, delay: 0.4 }} className="eyebrow mt-6 text-white/85">
            {w.eyebrow}
          </motion.p>
          <h1 className="font-display mt-5 text-[clamp(2.9rem,8.4vw,8.8rem)] leading-[0.9] text-shadow-soft">
            <motion.span
              className="block"
              initial={{ opacity: 0, y: "0.35em", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
              transition={{ duration: 1.6, ease, delay: 0.55 }}
            >
              {w.title}
            </motion.span>
            <motion.span
              className="block italic"
              initial={{ opacity: 0, y: "0.35em", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
              transition={{ duration: 1.6, ease, delay: 0.75 }}
            >
              {w.accent}
            </motion.span>
          </h1>
        </motion.div>

        {chapters.map((c) => (
          <Chapter key={c.index} c={c} progress={scrollYProgress} />
        ))}

        <motion.div style={{ opacity: barOpacity, y: barY }} className="absolute inset-x-0 bottom-0 z-10 px-4 pb-5 sm:px-8 sm:pb-8">
          <div className="mx-auto max-w-[1100px]">
            <BookingBar placement="up" />
            <div className="mt-4 hidden items-center justify-between text-white/85 md:flex">
              <p className="eyebrow flex items-center gap-4">
                <span className="relative block h-8 w-px overflow-hidden bg-white/25">
                  <motion.span
                    className="absolute inset-x-0 top-0 h-1/2 bg-white"
                    animate={{ y: ["-100%", "200%"] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                </span>
                Scroll to arrive
              </p>
              <p className="eyebrow">{totalKeys()} rooms & suites · {site.place}</p>
            </div>
          </div>
        </motion.div>

        {/* where you are in the arrival */}
        <motion.div style={{ opacity: counterOpacity }} className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto flex max-w-[1680px] items-end justify-between px-5 pb-6 sm:px-8 lg:px-12">
          <p className="eyebrow text-white/75">The arrival</p>
          <div className="flex items-center gap-4" aria-hidden>
            <span className="font-display w-6 text-right text-[15px] italic">{NUMERALS[chapter]}</span>
            <span className="relative block h-px w-28 bg-white/30">
              <motion.span style={{ scaleX: scrollYProgress }} className="absolute inset-0 origin-left bg-white" />
            </span>
            <span className="font-display text-[15px] italic">II</span>
          </div>
        </motion.div>

        <motion.div aria-hidden style={{ opacity: veil }} className="pointer-events-none absolute inset-0 bg-[#f4ede2]" />
      </div>
    </section>
  );
}
