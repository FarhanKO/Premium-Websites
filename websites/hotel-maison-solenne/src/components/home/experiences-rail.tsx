"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";

import { Arrow, SectionMark } from "@/components/ui/primitives";
import { experiences } from "@/lib/experiences";
import { words } from "@/lib/story";
import { formatPrice } from "@/lib/utils";

/** Vertical scroll drives a horizontal rail of experiences while the section is pinned. */
export function ExperiencesRail() {
  const w = words("home-experiences");
  const ref = React.useRef<HTMLElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const [distance, setDistance] = React.useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, (p) => -p * distance);

  React.useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    const ro = new ResizeObserver(measure);
    // the observer reports once on attach, which takes the first measurement
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative bg-ivory" style={{ height: `calc(100svh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1680px] px-5 sm:px-8 lg:px-12">
          <SectionMark index="V" label={w.eyebrow || "Experiences"} />
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display max-w-3xl text-[clamp(2.4rem,5vw,4.6rem)] leading-[1]">
              {w.title} {w.accent && <em>{w.accent}</em>}
            </h2>
            <Link href="/experiences" className="eyebrow link-line group flex items-center gap-3 pb-1">
              All experiences <Arrow />
            </Link>
          </div>
        </div>

        <motion.div ref={track} style={{ x }} className="mt-12 flex w-max gap-6 pl-5 pr-[10vw] will-change-transform sm:pl-8 lg:gap-8 lg:pl-12">
          {experiences.map((e, i) => (
            <Link key={e.id} href={`/experiences#${e.id}`} className="group block w-[78vw] shrink-0 sm:w-[44vw] lg:w-[31vw]">
              <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                <Image src={e.image} alt={e.imageAlt ?? ""} fill sizes="(min-width: 1024px) 31vw, (min-width: 640px) 44vw, 78vw" className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,9,8,0.6),transparent_50%)]" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="eyebrow text-white/75">
                    <span className="font-display mr-3 text-sm normal-case italic tracking-normal">0{i + 1}</span>
                    {e.place}
                  </p>
                  <p className="font-display mt-3 text-[clamp(1.6rem,2.4vw,2.3rem)] leading-[1.05]">{e.name}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[13px] text-ink-3">
                <span>
                  {e.duration} · {e.season}
                </span>
                <span className="tabular">
                  {formatPrice(e.price)} {e.per === "guest" ? "per guest" : "for the party"}
                </span>
              </div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
