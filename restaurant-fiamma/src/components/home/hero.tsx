"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { OpenStatus } from "@/components/site/open-status";
import { useNow } from "@/components/site/providers";
import { LinenBackdrop } from "@/components/three/linen-backdrop";
import { areas, getDayStatus, getSlots } from "@/lib/reservations";
import { useUI } from "@/lib/store";
import { site } from "@/lib/site";
import { addDays, formatDate, formatTime, toISODate } from "@/lib/utils";

const plates = [
  {
    src: "https://images.unsplash.com/photo-1759311943662-5ff7fc6ee5c4",
    alt: "A wood-fired pizza with prosciutto and basil, from above",
    className: "right-[-7vw] top-[34%] hidden w-[clamp(300px,46vw,640px)] sm:block lg:top-[19%]",
    depth: 1,
    spin: 50,
  },
  {
    src: "https://images.unsplash.com/photo-1762402519375-a29d7971a761",
    alt: "Cappuccino with latte art, from above",
    className: "right-[3vw] top-[13%] hidden w-[clamp(110px,10vw,160px)] lg:block",
    depth: 2.4,
    spin: -90,
  },
];

function Plate({
  plate,
  mx,
  my,
  progress,
  index,
  play,
  delay,
}: {
  plate: (typeof plates)[number];
  mx: MotionValue<number>;
  my: MotionValue<number>;
  progress: MotionValue<number>;
  index: number;
  play: boolean;
  delay: number;
}) {
  const x = useTransform(mx, (v) => v * 14 * plate.depth);
  const y = useTransform(() => my.get() * 14 * plate.depth - progress.get() * 120 * plate.depth);
  const rotate = useTransform(progress, [0, 1], [0, plate.spin]);
  return (
    <motion.div
      className={`absolute ${plate.className}`}
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.85, rotate: -20 }}
      animate={play ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
      transition={{ delay: delay + 0.2 + index * 0.12, duration: 1.1, ease: [0.23, 1, 0.32, 1] }}
    >
      <motion.div
        style={{ rotate }}
        className="relative aspect-square w-full rounded-full bg-[#fdfbf6] p-[5%] shadow-[0_40px_70px_-30px_rgba(60,40,20,0.55),0_8px_18px_-8px_rgba(60,40,20,0.25),inset_0_-6px_12px_rgba(120,100,70,0.12)]"
      >
        <div className="relative size-full overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)]">
          <Image src={plate.src} alt={plate.alt} fill priority={index === 0} sizes="(min-width: 1024px) 40vw, 70vw" className="scale-[1.35] object-cover" />
        </div>
      </motion.div>
    </motion.div>
  );
}

/** A small plate set between the words, Halden-style. */
function InlinePlate() {
  return (
    <span className="relative inline-block size-[0.7em] translate-y-[0.02em] rounded-full bg-[#fdfbf6] p-[0.035em] align-baseline shadow-[0_18px_30px_-14px_rgba(60,40,20,0.55)]">
      <span className="relative block size-full animate-[spin_40s_linear_infinite] overflow-hidden rounded-full">
        <Image src="https://images.unsplash.com/photo-1649400454485-b8ad827f929d" alt="" fill sizes="160px" className="scale-[1.3] object-cover" />
      </span>
    </span>
  );
}

function RevealLine({ children, delay, play }: { children: React.ReactNode; delay: number; play: boolean }) {
  return (
    <span className="block overflow-hidden pb-[0.04em]">
      <motion.span
        className="block"
        initial={{ y: "105%" }}
        animate={play ? { y: "0%" } : undefined}
        transition={{ delay, duration: 1, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const mxRaw = useMotionValue(0);
  const myRaw = useMotionValue(0);
  const mx = useSpring(mxRaw, { stiffness: 60, damping: 18 });
  const my = useSpring(myRaw, { stiffness: 60, damping: 18 });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  // The hero waits behind the intro and starts as its curtain lifts.
  const intro = useUI((st) => st.intro);
  const play = intro === "revealing" || intro === "done";
  const delay = intro === "revealing" ? 0.45 : 0.1;

  const onMove = (e: React.PointerEvent) => {
    mxRaw.set(e.clientX / window.innerWidth - 0.5);
    myRaw.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section ref={ref} onPointerMove={onMove} className="relative min-h-[100svh] overflow-hidden" aria-label="Welcome">
      <LinenBackdrop />

      {plates.map((p, i) => (
        <Plate key={p.src} plate={p} mx={mx} my={my} progress={scrollYProgress} index={i} play={play} delay={delay} />
      ))}

      <motion.div style={{ y: textY }} className="relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col px-5 pb-16 pt-28 sm:px-8 lg:px-12 lg:pb-[7svh] lg:pt-32">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={play ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: delay + 0.1, duration: 0.6 }}
          className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-2"
        >
          {site.tagline} · {site.address.area} · Since {site.established}
        </motion.p>

        <h1 className="mt-5 font-condensed text-[clamp(4.4rem,min(12.5vw,19svh),12.5rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.01em] text-tomato">
          <RevealLine delay={delay} play={play}>Fire, flour</RevealLine>
          <RevealLine delay={delay + 0.09} play={play}>
            &amp; <span className="font-serif text-[0.62em] font-normal normal-case italic tracking-normal text-ink">good</span>{" "}
            <InlinePlate />
          </RevealLine>
          <RevealLine delay={delay + 0.18} play={play}>company</RevealLine>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={play ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: delay + 0.45, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          className="mt-6 max-w-md text-lg leading-relaxed text-ink-2 text-pretty"
        >
          Wood-fired pizza, pasta rolled by hand every morning, and natural wine poured by people who know the growers. Pull up a chair.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={play ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: delay + 0.6, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          className="mt-auto flex flex-col gap-5 pt-10 lg:flex-row lg:items-end lg:justify-between"
        >
          <QuickBook />
          <div className="flex flex-wrap items-center gap-3">
            <OpenStatus className="xl:hidden" />
            <Link
              href="/order/"
              className="group inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-card/90 px-5 font-medium text-ink shadow-[0_14px_30px_-20px_rgba(60,40,20,0.5)] backdrop-blur transition-colors hover:border-ink/30"
            >
              Order for pickup <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

const quickTimes = ["12:00", "12:30", "13:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

function QuickBook() {
  const router = useRouter();
  const now = useNow();
  const [party, setParty] = React.useState("2");
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("19:00");

  const days = React.useMemo(() => {
    if (!now) return [];
    return Array.from({ length: 21 }, (_, i) => addDays(now, i))
      // skip closed days, and today once the last seating has gone
      .filter((d, i) => getDayStatus(d, now) !== "closed" && (i > 0 || areas.some((a) => getSlots(d, a.id, now).length > 0)))
      .slice(0, 14)
      .map((d, i) => ({
        value: toISODate(d),
        label: i === 0 && toISODate(d) === toISODate(now) ? "Today" : formatDate(d),
      }));
  }, [now]);

  const value = date || days[0]?.value || "";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ party, time });
    if (value) params.set("date", value);
    router.push(`/reserve/?${params.toString()}`);
  };

  const selectCls =
    "h-12 w-full appearance-none rounded-xl bg-transparent px-3 text-[15px] font-medium text-ink outline-none transition-colors hover:bg-ink/5 focus-visible:bg-ink/5";

  return (
    <form
      onSubmit={submit}
      className="grid w-full max-w-2xl grid-cols-3 items-center gap-1 rounded-[22px] border border-line bg-card/85 p-1.5 shadow-[0_24px_60px_-30px_rgba(60,40,20,0.45)] backdrop-blur-md sm:grid-cols-[1fr_1.3fr_1fr_auto]"
      aria-label="Find a table"
    >
      <label className="relative">
        <span className="sr-only">Guests</span>
        <select value={party} onChange={(e) => setParty(e.target.value)} className={selectCls}>
          {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
          <option value="9">9+ guests</option>
        </select>
      </label>
      <label className="relative border-x border-line/80">
        <span className="sr-only">Date</span>
        <select value={value} onChange={(e) => setDate(e.target.value)} className={selectCls} disabled={!days.length}>
          {days.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </label>
      <label className="relative">
        <span className="sr-only">Time</span>
        <select value={time} onChange={(e) => setTime(e.target.value)} className={selectCls}>
          {quickTimes.map((t) => (
            <option key={t} value={t}>
              {formatTime(t)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="col-span-3 flex h-12 items-center justify-center gap-2 rounded-2xl bg-tomato px-6 font-semibold text-card transition-colors hover:bg-tomato-deep sm:col-span-1"
      >
        Find a table <ArrowRight size={17} />
      </button>
    </form>
  );
}
