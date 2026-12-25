"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { SectionTitle } from "@/components/ui/primitives";
import { specials } from "@/lib/menu";
import { cn } from "@/lib/utils";

/** Cards fanned like a hand of playing cards. Hover spreads them; click brings one forward. */
export function SpecialsDeck() {
  return specials.length ? <Deck /> : null;
}

function Deck() {
  const [selected, setSelected] = React.useState(Math.floor((specials.length - 1) / 2));
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [gap, setGap] = React.useState(92);
  const n = specials.length;
  const center = (n - 1) / 2;
  const current = specials[selected];

  const move = (dir: number) => setSelected((s) => (s + dir + n) % n);

  // Tighter fan on phones so the outer cards stay on screen.
  React.useEffect(() => {
    const update = () => setGap(window.innerWidth < 640 ? 44 : 92);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <section className="overflow-hidden py-28 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <SectionTitle
          align="center"
          eyebrow="From the pass this week"
          title="Today's"
          accent="specials"
          intro="Whatever the market and the boats bring in. Written on the board at four o'clock, and gone when it's gone."
        />

        <div
          className="relative mx-auto mt-14 h-[400px] max-w-4xl sm:h-[460px]"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") move(1);
            if (e.key === "ArrowLeft") move(-1);
          }}
        >
          {specials.map((s, i) => {
            const offset = i - center;
            const isSel = i === selected;
            const spread = hovered === null ? 0 : i < hovered ? -36 : i > hovered ? 36 : 0;
            return (
              <motion.button
                key={s.id}
                type="button"
                onClick={() => setSelected(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setSelected(i)}
                aria-pressed={isSel}
                className="absolute bottom-6 left-1/2 w-[clamp(180px,24vw,250px)] origin-bottom text-left outline-none"
                style={{ zIndex: isSel ? 20 : 10 - Math.abs(Math.round(offset)) }}
                animate={{
                  x: `calc(-50% + ${offset * gap + spread}px)`,
                  y: isSel ? -34 : hovered === i ? -22 : Math.abs(offset) * 16,
                  rotate: isSel ? 0 : offset * 8,
                  scale: isSel ? 1.06 : 1,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <div
                  className={cn(
                    "linen overflow-hidden rounded-[22px] border p-2.5 transition-shadow duration-300",
                    isSel ? "border-tomato/40 shadow-[0_40px_70px_-30px_rgba(60,40,20,0.6)]" : "border-line shadow-[0_20px_40px_-26px_rgba(60,40,20,0.5)]",
                  )}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-paper-2">
                    <Image src={s.image} alt="" fill sizes="250px" className="object-cover" />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-card/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink backdrop-blur">
                      {s.day}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2 px-1.5 pb-1 pt-3">
                    <p className="font-condensed text-2xl font-extrabold uppercase leading-[0.9] text-tomato">{s.name}</p>
                    <p className="font-serif text-2xl italic">{s.price}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="mx-auto mt-4 flex max-w-xl items-center gap-4">
          <button type="button" onClick={() => move(-1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-card hover:border-ink/30" aria-label="Previous special">
            <ChevronLeft size={18} />
          </button>
          <div className="min-h-[72px] flex-1 text-center" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.p
                key={current.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="text-lg leading-relaxed text-ink-2"
              >
                {current.description}
              </motion.p>
            </AnimatePresence>
          </div>
          <button type="button" onClick={() => move(1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-card hover:border-ink/30" aria-label="Next special">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
