"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { SideBySideSlide } from "@/components/unlumen-ui/side-by-side-slide";
import { Reveal, SectionHeader } from "@/components/ui/primitives";

const sceneBase = "https://images.unsplash.com/photo-1772208392357-e074b8c1f100";
const scene = `${sceneBase}?w=1600&q=72&auto=format&fit=crop`;
const sceneSrcSet = [640, 960, 1280, 1600, 2000].map((w) => `${sceneBase}?w=${w}&q=72&auto=format&fit=crop ${w}w`).join(", ");

const layers = [
  { n: "01", title: "Ambient", body: "A pendant or a tall floor lamp sets the overall glow of the room.", href: "/shop/?category=pendant" },
  { n: "02", title: "Task", body: "Directed light where you read, cook or work, at eye-friendly angles.", href: "/shop/?category=desk" },
  { n: "03", title: "Accent", body: "Low sconces and table lamps add depth, warmth and a little drama.", href: "/shop/?category=wall" },
];

export function SeeItLit() {
  return (
    <section className="bg-paper-2 py-24 sm:py-32">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <SectionHeader eyebrow="See it lit" title={"One overhead light\nversus three layers."}>
          <p className="max-w-sm text-ink-2">
            Drag across the room. On the left, a single cool ceiling light. On the right, the same room lit in layers at 2700 K.
          </p>
        </SectionHeader>

        <Reveal className="mt-14">
          <SideBySideSlide
            beforeImage={scene}
            afterImage={scene}
            srcSet={sceneSrcSet}
            sizes="(min-width: 1600px) 1536px, calc(100vw - 32px)"
            beforeAlt="Living room lit only by a cold overhead light"
            afterAlt="The same living room lit warmly with wall and floor lamps"
            beforeClassName="saturate-[.25] brightness-[.72] contrast-[1.15] hue-rotate-[185deg]"
            initialPosition={50}
            dividerColor="#f3eee6"
            handleColor="#f3eee6"
            handleSize={52}
            cursor="col-resize"
            className="aspect-[4/5] w-full rounded-[28px] sm:aspect-[16/9]"
          >
            <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-night/60 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper backdrop-blur">
              Overhead only · 5000 K
            </span>
            <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-ember/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-night">
              Layered · 2700 K
            </span>
          </SideBySideSlide>
        </Reveal>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {layers.map((l, i) => (
            <Reveal key={l.n} delay={i * 0.08}>
              <Link href={l.href} className="group block border-t border-ink/15 pt-5">
                <p className="font-mono text-xs text-ink-3">{l.n}</p>
                <p className="mt-2 flex items-center justify-between font-display text-3xl tracking-tight">
                  {l.title}
                  <ArrowUpRight size={22} className="text-ink-3 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ember" />
                </p>
                <p className="mt-2 max-w-sm text-ink-2">{l.body}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
