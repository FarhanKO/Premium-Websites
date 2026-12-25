"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "motion/react";

import ScrollRevealImage from "@/components/unlumen-ui/scroll-reveal-image";
import { img } from "@/lib/media";
import { words } from "@/lib/story";

/** The arched bathroom window opens up to the full width of the page as it rises. */
export function ArchReveal() {
  const w = words("home-arch");
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const opacity = useTransform(scrollYProgress, [0.32, 0.5, 0.8], [0, 1, 1]);
  const y = useTransform(scrollYProgress, [0.32, 0.6], ["3rem", "0rem"]);

  return (
    <section ref={ref} className="relative bg-ivory-2 pb-24">
      <div className="relative">
        <ScrollRevealImage
          src={img.archBath}
          alt="An arched window in a marble bathroom, open to the sea"
          height="100svh"
          fromWidth="42vw"
          toWidth="100vw"
          innerWidth="100vw"
          fromRadius="420px 420px 0px 0px"
          toRadius="0px 0px 0px 0px"
          radiusStart={0.2}
          fromScale={1.5}
          scrollOffset={["start end", "start start"]}
          quality={80}
          className="media-grain"
        />
        <motion.div style={{ opacity, y }} className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end bg-[linear-gradient(to_top,rgba(10,9,8,0.55),transparent_55%)] px-6 pb-16 text-center text-white">
          <p className="eyebrow text-white/75">{w.eyebrow}</p>
          <p className="font-display mt-5 max-w-4xl text-[clamp(2.2rem,5.4vw,5.4rem)] leading-[1] text-shadow-soft">
            {w.title} {w.accent && <em>{w.accent}</em>}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
