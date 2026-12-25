"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { Eyebrow } from "@/components/ui/primitives";
import { site } from "@/lib/site";
import { cn, fromMinutes } from "@/lib/utils";

const moments = [
  {
    mins: 600,
    italian: "Colazione",
    title: "Weekend brunch",
    body: "Cornetti filled to order, proper cappuccino and eggs in purgatory. Saturdays and Sundays from ten.",
    image: "https://images.unsplash.com/photo-1565252556328-92ee4a9a0983",
    cta: { href: "/menu/#brunch", label: "Brunch menu" },
    tint: "#f8e6c0",
  },
  {
    mins: 720,
    italian: "Pranzo",
    title: "A quick lunch",
    body: "Pasta at the bar, a glass of something cold, and back to your desk by two. Tuesday to Friday.",
    image: "https://images.unsplash.com/photo-1562281556-0f8c259a9f3a",
    cta: { href: "/order/", label: "Order for pickup" },
    tint: "#f3e9d2",
  },
  {
    mins: 1050,
    italian: "Aperitivo",
    title: "The bar opens",
    body: "Spritzes and negronis, with warm focaccia and olives on the house until half past six.",
    image: "https://images.unsplash.com/photo-1570598912132-0ba1dc952b7d",
    cta: { href: "/menu/#cocktails", label: "Drinks list" },
    tint: "#f9dccf",
  },
  {
    mins: 1170,
    italian: "Cena",
    title: "Dinner, at full roar",
    body: "The oven is at 900°F and every table is taken. On weekends we book up about ten days ahead.",
    image: "https://images.unsplash.com/photo-1622880833523-7cf1c0bd4296",
    cta: { href: "/reserve/", label: "Book a table" },
    tint: "#f4cfc2",
  },
  {
    mins: 1350,
    italian: "Dopocena",
    title: "One more glass",
    body: "Amaro, tiramisù and the last pizzas out of the oven. The kitchen stays open until 11 on Fridays and Saturdays.",
    image: "https://images.unsplash.com/photo-1671794740068-c5bfb9ba2255",
    cta: { href: "/menu/#dolci", label: "Desserts" },
    tint: "#e9dccd",
  },
];

// Each moment holds its time for a while, then the hands sweep to the next.
const stops = moments.flatMap((_, i) => [i / moments.length, (i + 0.6) / moments.length]);
const values = moments.flatMap((m) => [m.mins, m.mins]);

function Clock({ hour, minute }: { hour: MotionValue<number>; minute: MotionValue<number> }) {
  return (
    <div className="relative size-full drop-shadow-[0_30px_50px_rgba(60,40,20,0.25)]">
      <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
        <circle cx="100" cy="100" r="96" fill="#fdfbf6" />
        <circle cx="100" cy="100" r="96" fill="none" stroke="var(--color-ink)" strokeOpacity=".12" strokeWidth="1" />
        <circle cx="100" cy="100" r="86" fill="none" stroke="var(--color-tomato)" strokeOpacity=".25" strokeWidth=".8" strokeDasharray="1 3.5" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          // rounded so server and browser floating point agree during hydration
          const x = +(100 + Math.sin(a) * 72).toFixed(2);
          const y = +(100 - Math.cos(a) * 72).toFixed(2);
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-condensed"
              style={{ fontSize: 15, fontWeight: 800, fill: i % 3 === 0 ? "var(--color-tomato)" : "var(--color-ink)", opacity: i % 3 === 0 ? 1 : 0.55 }}
            >
              {i === 0 ? 12 : i}
            </text>
          );
        })}
      </svg>
      {/* Hands are HTML layers that rotate about the dial's centre. */}
      <motion.div style={{ rotate: hour }} className="absolute inset-0">
        <span className="absolute left-[48.5%] top-[25%] h-[28%] w-[3%] rounded-full bg-ink" />
      </motion.div>
      <motion.div style={{ rotate: minute }} className="absolute inset-0">
        <span className="absolute left-[49.25%] top-[14%] h-[39%] w-[1.5%] rounded-full bg-tomato" />
      </motion.div>
      <span className="absolute left-1/2 top-1/2 size-[6%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-tomato bg-[#fdfbf6]" />
    </div>
  );
}

export function DayClock() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const mins = useTransform(scrollYProgress, stops, values);
  const hour = useTransform(mins, (m) => ((m / 60) % 12) * 30);
  const minute = useTransform(mins, (m) => m * 6);
  const readout = useTransform(mins, (m) => fromMinutes(Math.round(m / 5) * 5));
  const [index, setIndex] = React.useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setIndex(Math.min(moments.length - 1, Math.max(0, Math.floor(p * moments.length + 0.15))));
  });

  const m = moments[index];

  return (
    <section ref={ref} className="relative" style={{ height: `${moments.length * 85 + 40}vh` }} aria-label={`A day at ${site.name}`}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <motion.div aria-hidden className="absolute inset-0" initial={false} animate={{ backgroundColor: m.tint }} transition={{ duration: 0.8 }} />
        <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-8 px-5 pt-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:pt-0">
          <div className="flex flex-col items-center gap-5">
            <Eyebrow className="text-ink-2 lg:hidden">A day at {site.name}</Eyebrow>
            <div className="relative aspect-square w-[min(56vw,300px)] lg:w-[min(36vw,460px)]">
              <Clock hour={hour} minute={minute} />
            </div>
            <motion.p className="font-mono text-sm tracking-[0.3em] text-ink-2">{readout}</motion.p>
            <ol className="flex gap-2" aria-label="Moments of the day">
              {moments.map((mo, i) => (
                <li key={mo.italian} className={cn("h-1.5 rounded-full transition-all duration-500", i === index ? "w-8 bg-tomato" : "w-1.5 bg-ink/20")} />
              ))}
            </ol>
          </div>

          <div className="relative min-h-[420px] lg:min-h-[520px]">
            <Eyebrow className="mb-6 hidden text-ink-2 lg:flex">A day at {site.name}</Eyebrow>
            <AnimatePresence mode="wait">
              <motion.div
                key={m.italian}
                initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -30, filter: "blur(6px)" }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                className="grid gap-6 sm:grid-cols-[1fr_200px] sm:items-end lg:grid-cols-[1fr_220px]"
              >
                <div>
                  <p className="font-serif text-3xl italic text-ink-2">{m.italian}</p>
                  <h3 className="mt-1 font-condensed text-[clamp(3.2rem,6.5vw,6rem)] font-extrabold uppercase leading-[0.86] text-tomato">{m.title}</h3>
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-2">{m.body}</p>
                  <Link href={m.cta.href} className="group mt-6 inline-flex items-center gap-1.5 font-semibold text-ink underline-offset-4 hover:underline">
                    {m.cta.label}
                    <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
                <div className="relative hidden aspect-[3/4] overflow-hidden rounded-[22px] shadow-[0_30px_60px_-30px_rgba(60,40,20,0.6)] sm:block">
                  <Image src={m.image} alt="" fill sizes="220px" className="object-cover" />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
