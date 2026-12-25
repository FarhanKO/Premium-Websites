"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { animate, motion, useInView, useMotionValue, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, Leaf, Recycle, Sun, Wrench } from "lucide-react";

import { ButtonLink, Reveal, SectionHeader, SplitHeading } from "@/components/ui/primitives";
import { products } from "@/lib/products";

const u = (id: string) => `https://images.unsplash.com/${id}`;

const designers = [
  { name: "Studio Lanterne", role: "In-house design team", note: "Our signature spun shades and everyday essentials." },
  { name: "Ines Varga", role: "Glass and metal", note: "Mouth-blown opal globes and hand-rolled bells." },
  { name: "Mae Okafor", role: "Colour and timber", note: "Playful colourways and steam-bent wood." },
  { name: "Jonas Lind", role: "Industrial design", note: "Task lights and engineered, glare-free forms." },
].map((d) => ({ ...d, pieces: products.filter((p) => p.designer === d.name) }));

const values = [
  { icon: Sun, title: "Warm by default", body: "Every lamp ships with a 2,700 K bulb or warmer. No harsh blue-white light, ever." },
  { icon: Wrench, title: "Made to be mended", body: "Standard bulbs, replaceable cords and spare parts for every piece we have ever sold." },
  { icon: Leaf, title: "Small batches", body: "We make in runs of a few hundred, so nothing sits in a warehouse for years." },
  { icon: Recycle, title: "Less packaging", body: "Moulded paper pulp and recycled card. No foam, no plastic bags, no fuss." },
];

const timeline = [
  { year: "2019", title: "The first dome", body: "A single pendant, spun by hand in a borrowed workshop, sold to friends." },
  { year: "2021", title: "A studio of our own", body: "We moved into a former foundry and hired our first two spinners." },
  { year: "2023", title: "Warm-dim, everywhere", body: "Every lamp now dims warmer as it dims lower, like a candle." },
  { year: "2026", title: "Twenty-five pieces", body: "Our largest collection yet, from four designers, for every room." },
];

export function AboutView() {
  const heroRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <>
      <section className="grain relative overflow-hidden bg-night text-paper">
        <div className="mx-auto max-w-[1600px] px-4 pb-16 pt-16 sm:px-8 sm:pt-24">
          <p className="animate-fade-up mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-ember-2">
            <span className="h-px w-8 bg-ember-2/60" /> About Lanterne
          </p>
          <SplitHeading
            as="h1"
            play
            stagger={0.06}
            text={"We make light for\nthe hours after dark."}
            className="max-w-5xl font-display text-[clamp(3rem,7.6vw,7.6rem)] leading-[0.9] tracking-[-0.045em]"
          />
          <p className="animate-fade-up mt-8 max-w-xl text-lg leading-relaxed text-paper/65" style={{ animationDelay: "0.5s", animationDuration: "0.8s" }}>
            Lanterne is a small lighting studio. We design, spin, finish and wire every piece ourselves, and we only make lamps
            we would want in our own homes.
          </p>
        </div>
        <div ref={heroRef} className="relative mx-4 mb-4 aspect-[16/10] overflow-hidden rounded-[28px] sm:mx-8 sm:mb-8 sm:aspect-[21/9]">
          <motion.div className="absolute inset-0" style={{ scale, y }}>
            <Image src={u("photo-1769117549887-d7ab37279060")} alt="A living room lit by warm lamps in the evening" fill priority sizes="100vw" className="object-cover" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-night/60 via-transparent to-transparent" />
          <p className="absolute bottom-5 left-6 font-mono text-[11px] uppercase tracking-[0.2em] text-paper/70">Evening, 2,700 K</p>
        </div>
      </section>

      <section className="bg-paper py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeader eyebrow="Our story" title={"A small studio,\none obsession."} />
            </div>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-ink-2 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="font-display text-3xl leading-snug tracking-tight text-ink">
                Most rooms are lit by a single cold ceiling light. We think that is the quickest way to make a beautiful room feel like
                an office.
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <p>
                Lanterne started with one pendant, spun from a flat disc of aluminium on a lathe in a borrowed workshop. Friends asked
                for one, then their friends did. Seven years later we still make every shade the same way, just with a few more hands.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p>
                We care about the light as much as the lamp. Every piece is tested on real dimmers, burned in for a day before it
                ships, and fitted with a warm bulb, so it looks as good at 11pm as it does in the photos.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
                  <Image src={u("photo-1604610728890-6f4b631ed081")} alt="A black pendant glowing over a table" fill sizes="(min-width:1024px) 22vw, 45vw" className="object-cover" />
                </div>
                <div className="relative mt-12 aspect-[4/5] overflow-hidden rounded-3xl">
                  <Image src={u("photo-1568482224714-7843360d588a")} alt="Three brass pendants" fill sizes="(min-width:1024px) 22vw, 45vw" className="object-cover" />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper-2">
        <dl className="mx-auto grid max-w-[1600px] grid-cols-2 divide-ink/10 px-4 sm:px-8 lg:grid-cols-4 lg:divide-x">
          {[
            { value: products.length, suffix: "", label: "pieces in the collection" },
            { value: designers.length, suffix: "", label: "designers we work with" },
            { value: 2700, suffix: " K", label: "the warmth of every bulb" },
            { value: 24, suffix: " h", label: "burn test before shipping" },
          ].map((s) => (
            <div key={s.label} className="px-2 py-10 lg:px-8">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <CountUp to={s.value} suffix={s.suffix} className="font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-none tracking-tight" />
                <p className="mt-2 text-sm text-ink-3">{s.label}</p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-paper py-24 sm:py-32">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <SectionHeader eyebrow="What we believe" title={"Four rules we\ndon't break."} />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.06}>
                <div className="group h-full rounded-[28px] bg-surface p-7 shadow-[0_10px_30px_-22px_rgba(26,23,20,0.35)] transition-transform duration-500 hover:-translate-y-1">
                  <div className="grid size-12 place-items-center rounded-2xl bg-night text-ember-2 transition-colors duration-500 group-hover:bg-ember group-hover:text-night">
                    <v.icon size={20} />
                  </div>
                  <p className="mt-8 font-display text-2xl tracking-tight">{v.title}</p>
                  <p className="mt-2 leading-relaxed text-ink-2">{v.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="makers" className="scroll-mt-20 bg-night py-24 text-paper sm:py-32">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <SectionHeader dark eyebrow="The makers" title={"Four hands on\nevery lamp."}>
            <p className="max-w-sm text-paper/60">Every piece in the collection comes from one of these designers. Tap a lamp to see it.</p>
          </SectionHeader>
          <ul className="mt-14 divide-y divide-paper/10 border-y border-paper/10">
            {designers.map((d, i) => (
              <Reveal as="li" key={d.name} delay={i * 0.05}>
                <div className="grid items-center gap-6 py-8 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <p className="font-mono text-xs text-paper/55">{String(i + 1).padStart(2, "0")}</p>
                    <p className="mt-1 font-display text-4xl tracking-tight">{d.name}</p>
                    <p className="mt-1 text-sm text-ember-2">
                      {d.role} · {d.pieces.length} pieces
                    </p>
                    <p className="mt-3 max-w-sm text-paper/60">{d.note}</p>
                  </div>
                  <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:col-span-7 md:mx-0 md:justify-end md:px-0">
                    {d.pieces.slice(0, 4).map((p) => (
                      <Link key={p.slug} href={`/shop/${p.slug}/`} className="group relative aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-2xl bg-night-3 sm:w-32">
                        <Image src={p.images[0]} alt="" fill sizes="128px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/90 to-transparent p-2 pt-8 text-[11px] leading-tight">{p.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-paper py-24 sm:py-32">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <SectionHeader eyebrow="Milestones" title={"Seven years,\none lathe at a time."} />
          <ol className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
            <span aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-px bg-ink/15 md:block" />
            {timeline.map((t, i) => (
              <Reveal as="li" key={t.year} delay={i * 0.08} className="relative">
                <span className="relative block size-3.5 rounded-full border-2 border-ember bg-paper" />
                <p className="mt-6 font-display text-5xl tracking-tight text-ember">{t.year}</p>
                <p className="mt-2 font-medium">{t.title}</p>
                <p className="mt-1 max-w-xs text-ink-2">{t.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-8 sm:pb-32">
        <div className="grain relative mx-auto max-w-[1600px] overflow-hidden rounded-[32px] bg-night px-6 py-16 text-paper sm:px-14 sm:py-20">
          <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-ember/25 blur-[100px]" />
          <div className="relative flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <SplitHeading text={"Find the light\nyour room is missing."} className="font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.95] tracking-[-0.035em]" />
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/shop/" variant="ember" size="lg">
                Shop the collection <ArrowRight size={18} />
              </ButtonLink>
              <ButtonLink href="/contact/" variant="light" size="lg">
                Talk to us <ArrowUpRight size={18} />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function CountUp({ to, suffix, className }: { to: number; suffix: string; className?: string }) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const value = useMotionValue(0);
  const text = useTransform(value, (v) => `${Math.round(v).toLocaleString("en-US")}${suffix}`);

  React.useEffect(() => {
    if (!inView) return;
    const controls = animate(value, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, to, value]);

  return (
    <p ref={ref} className={className} aria-label={`${to.toLocaleString("en-US")}${suffix}`}>
      <motion.span>{text}</motion.span>
    </p>
  );
}
