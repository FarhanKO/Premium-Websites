"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

import { SectionTitle } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

type Kind = "tomato" | "basil" | "garlic" | "chili" | "olive" | "flour";

const ingredients: { kind: Kind; name: string; origin: string; detail: string }[] = [
  { kind: "tomato", name: "San Marzano tomatoes", origin: "Campania", detail: "DOP, hand-crushed. Nothing else in the sauce but salt." },
  { kind: "flour", name: "Tipo 00 flour", origin: "Naples", detail: "Stone-milled, fermented 72 hours with our own starter." },
  { kind: "basil", name: "Genovese basil", origin: "Our rooftop", detail: "Picked an hour before service, April to October." },
  { kind: "olive", name: "Extra-virgin olive oil", origin: "Puglia", detail: "Single estate, coratina olives, first press of the season." },
  { kind: "garlic", name: "Red garlic", origin: "Upstate farm", detail: "Braided and dried on the farm, sweeter than most." },
  { kind: "chili", name: "Calabrian chili", origin: "Calabria", detail: "Packed in oil, folded into honey for the Diavola." },
];

function Shape({ kind }: { kind: Kind }) {
  switch (kind) {
    case "tomato":
      return (
        <svg viewBox="0 0 60 60" className="size-full drop-shadow-[0_10px_12px_rgba(120,30,10,0.25)]">
          <circle cx="30" cy="30" r="27" fill="#d8402a" />
          <circle cx="30" cy="30" r="21" fill="#e9604a" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="30" cy="17" rx="4.5" ry="8" fill="#f28b6f" transform={`rotate(${a} 30 30)`} />
          ))}
          <circle cx="30" cy="30" r="4" fill="#d8402a" />
        </svg>
      );
    case "basil":
      return (
        <svg viewBox="0 0 60 80" className="size-full drop-shadow-[0_10px_12px_rgba(30,60,20,0.25)]">
          <path d="M30 4C52 18 54 52 30 76 6 52 8 18 30 4Z" fill="#4f7a3a" />
          <path d="M30 8v66M30 30l-12-8M30 30l12-8M30 46l-13-8M30 46l13-8" stroke="#86ad6a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "garlic":
      return (
        <svg viewBox="0 0 50 60" className="size-full drop-shadow-[0_10px_12px_rgba(90,70,40,0.25)]">
          <path d="M25 3c3 9 20 20 20 34 0 12-9 20-20 20S5 49 5 37C5 23 22 12 25 3Z" fill="#f6eedf" stroke="#d9c8a8" strokeWidth="1.5" />
          <path d="M25 8c-2 12-6 28 0 46" stroke="#e1d2b4" strokeWidth="1.4" fill="none" />
        </svg>
      );
    case "chili":
      return (
        <svg viewBox="0 0 80 40" className="size-full drop-shadow-[0_10px_12px_rgba(120,30,10,0.25)]">
          <path d="M14 14c18-2 40 2 60 20-22-4-42-2-60-8-5-2-5-11 0-12Z" fill="#c8321c" />
          <path d="M14 14c-4-6-8-8-12-6 3 2 5 5 6 9 2-1 4-2 6-3Z" fill="#4f7a3a" />
          <path d="M22 17c14 0 28 4 40 11" stroke="#ef6b52" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "olive":
      return (
        <svg viewBox="0 0 50 40" className="size-full drop-shadow-[0_10px_12px_rgba(40,50,20,0.3)]">
          <ellipse cx="25" cy="20" rx="20" ry="15" fill="#5c6b2e" />
          <ellipse cx="18" cy="14" rx="6" ry="3.5" fill="#8d9b55" />
        </svg>
      );
    case "flour":
      return (
        <svg viewBox="0 0 60 60" className="size-full">
          {[
            [12, 18, 3],
            [30, 10, 2],
            [44, 22, 3.5],
            [20, 40, 2.5],
            [38, 46, 3],
            [52, 40, 2],
            [8, 50, 2],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fffaf0" stroke="#e6d9c0" strokeWidth="0.8" />
          ))}
        </svg>
      );
  }
}

const floaters: { kind: Kind; x: string; y: string; size: number; depth: number; r: number; delay: number }[] = [
  { kind: "tomato", x: "6%", y: "12%", size: 76, depth: 1.4, r: -10, delay: 0 },
  { kind: "tomato", x: "80%", y: "70%", size: 58, depth: 0.8, r: 14, delay: 1.2 },
  { kind: "basil", x: "78%", y: "8%", size: 62, depth: 1.6, r: 28, delay: 0.6 },
  { kind: "basil", x: "2%", y: "64%", size: 54, depth: 1.1, r: -36, delay: 2.1 },
  { kind: "basil", x: "60%", y: "88%", size: 44, depth: 0.6, r: 64, delay: 1.5 },
  { kind: "garlic", x: "88%", y: "40%", size: 46, depth: 1.2, r: 18, delay: 0.9 },
  { kind: "chili", x: "18%", y: "86%", size: 92, depth: 1.5, r: -18, delay: 0.3 },
  { kind: "olive", x: "40%", y: "-2%", size: 40, depth: 0.9, r: 24, delay: 1.8 },
  { kind: "olive", x: "92%", y: "86%", size: 34, depth: 1.3, r: -20, delay: 2.4 },
  { kind: "flour", x: "26%", y: "4%", size: 70, depth: 0.5, r: 0, delay: 0.4 },
  { kind: "flour", x: "70%", y: "52%", size: 60, depth: 0.7, r: 0, delay: 1.1 },
];

function Floater({ f, progress, active }: { f: (typeof floaters)[number]; progress: MotionValue<number>; active: Kind | null }) {
  const y = useTransform(progress, [0, 1], [90 * f.depth, -90 * f.depth]);
  const dim = active && active !== f.kind;
  const lit = active === f.kind;
  return (
    <motion.div className="absolute" style={{ left: f.x, top: f.y, width: f.size, height: f.size, y }}>
      <motion.div
        animate={{ scale: lit ? 1.35 : 1, opacity: dim ? 0.25 : 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="size-full"
      >
        {/* the CSS drift lives on its own layer so it doesn't fight Motion's transform */}
        <div
          className="size-full animate-drift"
          style={{ ["--r" as string]: `${f.r}deg`, animationDelay: `${f.delay}s`, animationDuration: `${7 + f.depth * 3}s` }}
        >
          <Shape kind={f.kind} />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Ingredients() {
  const ref = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState<Kind | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const plateRotate = useTransform(scrollYProgress, [0, 1], [-30, 40]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-paper-2/70 py-28 lg:py-36">
      <div className="mx-auto grid max-w-[1440px] items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:px-12">
        <div className="order-2 lg:order-1">
          <SectionTitle
            eyebrow="What goes in"
            title="Six things,"
            accent="done right"
            intro="A margherita has nowhere to hide. So we know exactly where every part of it comes from."
          />
          <ul className="mt-10 border-t border-line">
            {ingredients.map((ing) => (
              <li key={ing.name} className="border-b border-line">
                <button
                  type="button"
                  onMouseEnter={() => setActive(ing.kind)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(ing.kind)}
                  onBlur={() => setActive(null)}
                  className="group grid w-full grid-cols-[44px_1fr_auto] items-center gap-4 py-4 text-left"
                >
                  <span className={cn("size-9 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110")}>
                    <Shape kind={ing.kind} />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold leading-tight">{ing.name}</span>
                    <span className="block max-h-0 overflow-hidden text-sm text-ink-3 opacity-0 transition-all duration-500 group-hover:max-h-12 group-hover:opacity-100 group-focus:max-h-12 group-focus:opacity-100">
                      {ing.detail}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">{ing.origin}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative order-1 mx-auto aspect-square w-full max-w-[620px] lg:order-2">
          {floaters.map((f, i) => (
            <Floater key={i} f={f} progress={scrollYProgress} active={active} />
          ))}
          <motion.div
            style={{ rotate: plateRotate }}
            className="absolute inset-[16%] rounded-full bg-[#fdfbf6] p-[5%] shadow-[0_50px_90px_-40px_rgba(60,40,20,0.6),inset_0_-8px_16px_rgba(120,100,70,0.12)]"
          >
            <div className="relative size-full overflow-hidden rounded-full">
              <Image
                src="https://images.unsplash.com/photo-1627626775846-122b778965ae"
                alt="A margherita seen from above"
                fill
                sizes="(min-width: 1024px) 420px, 70vw"
                className="scale-[1.18] object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
