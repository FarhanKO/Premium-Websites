"use client";

import Image from "next/image";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, Container, SectionMark } from "@/components/ui/primitives";
import { VideoAmbient } from "@/components/unlumen-ui/video-ambient";
import { venues } from "@/lib/dining";
import { film } from "@/lib/media";
import { words } from "@/lib/story";

export function DiningFeature() {
  const w = words("home-dining");
  const [main, ...others] = venues;
  return (
    <section className="bg-ivory py-24 lg:py-36">
      <Container>
        <SectionMark index="III" label="The table" />
        <div className="mt-16 grid items-center gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <div className="relative">
            {/* Unlumen's ambient video: the film's own colours bleed softly onto the page around it */}
            <VideoAmbient
              src={film.kitchen.src}
              poster={film.kitchen.poster}
              autoPlay
              muted
              loop
              controls={false}
              blurAmount={70}
              intensity={0.55}
              label="A chef plating a first course"
              videoClassName="aspect-[16/10] object-cover"
            />
            <p className="eyebrow mt-5 text-ink-3">{main?.name ?? w.eyebrow} · the pass</p>
          </div>
          <div>
            <p className="eyebrow text-ink-3">{w.eyebrow}</p>
            <h2 className="font-display mt-5 text-[clamp(2.6rem,5vw,4.8rem)] leading-[0.98]">
              {w.title} {w.accent && <em>{w.accent}</em>}
            </h2>
            <p className="mt-7 max-w-md text-[16px] leading-relaxed text-ink-2">
              {w.body}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/dining#reserve" className={buttonClasses({ variant: "ink" })}>
                Reserve a table <Arrow />
              </Link>
              <Link href="/dining" className={buttonClasses({ variant: "outline" })}>
                The menus
              </Link>
            </div>
          </div>
        </div>

        <ul className="mt-24 grid gap-px border-y border-line bg-line sm:grid-cols-3">
          {others.map((v) => (
              <li key={v.id} className="group bg-ivory">
                <Link href={`/dining#${v.id}`} className="block p-6 lg:p-8">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={v.image} alt={v.imageAlt ?? ""} fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]" />
                  </div>
                  <p className="eyebrow mt-6 text-ink-3">{v.kind}</p>
                  <p className="font-display mt-2 flex items-center justify-between text-[28px]">
                    {v.name} <Arrow className="text-ink-3" />
                  </p>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{v.summary}</p>
                </Link>
              </li>
            ))}
        </ul>
      </Container>
    </section>
  );
}
