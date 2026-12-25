"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useInView, useScroll } from "motion/react";

import type { RingTile } from "@/components/three/suite-ring-scene";
import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, Container, SectionMark } from "@/components/ui/primitives";
import { HoverExpand } from "@/components/unlumen-ui/hover-expand";
import { sized } from "@/lib/media";
import { getRoom, rooms } from "@/lib/rooms";
import { words } from "@/lib/story";
import { formatPrice } from "@/lib/utils";

const SuiteRingScene = dynamic(() => import("@/components/three/suite-ring-scene"), { ssr: false });

export function RoomsRing() {
  const router = useRouter();
  const w = words("home-rooms");
  const [tiles] = React.useState<RingTile[]>(() => rooms.flatMap((r) => r.images.slice(0, 2).map((im) => ({ src: sized(im.src, 640, 640), label: r.name, slug: r.slug }))));
  const stage = React.useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, margin: "400px 0px 400px 0px" });
  const active = useInView(stage, { margin: "100px 0px 100px 0px" });
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] });
  const [hovered, setHovered] = React.useState<number | null>(null);
  const room = hovered !== null ? getRoom(tiles[hovered].slug) : null;

  return (
    <section className="relative overflow-hidden bg-ivory-2 pb-24 pt-24 lg:pb-36 lg:pt-32">
      <Container>
        <SectionMark index="II" label="Rooms & Suites" />
      </Container>

      <div ref={stage} className="relative mt-6 h-[84svh] min-h-[560px] w-full">
        {seen && <SuiteRingScene tiles={tiles} progress={scrollYProgress} active={active} hovered={hovered} onHover={setHovered} onPick={(i) => router.push(`/rooms/${tiles[i].slug}`)} />}
        <noscript>
          <p className="font-display absolute inset-0 grid place-items-center text-6xl">Rooms & Suites</p>
        </noscript>

        <div className="pointer-events-none absolute inset-x-0 -bottom-4 flex justify-center px-5">
          <AnimatePresence mode="wait">
            {room ? (
              <motion.div
                key={room.slug}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="text-center"
              >
                <p className="eyebrow text-ink-3">{room.french}</p>
                <p className="font-display mt-1 text-2xl">
                  {room.name} <span className="text-ink-3">· from {formatPrice(room.rate)}</span>
                </p>
              </motion.div>
            ) : (
              <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="eyebrow text-ink-3">
                Hover a photograph · click to open the room
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <Container className="mt-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.1]">{w.title}</p>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-2">
              {w.body}
            </p>
            <Link href="/rooms" className={buttonClasses({ variant: "outline", className: "mt-8" })}>
              All rooms & suites <Arrow />
            </Link>
          </div>
          <HoverExpand
            collapsedHeight={84}
            expandedHeight={300}
            items={rooms.map((r) => ({
              label: r.name,
              sublabel: `${r.size} m² · from ${formatPrice(r.rate)}`,
              image: sized(r.images[0].src, 1400, 600),
              imageAlt: r.images[0].alt,
              description: r.summary,
              href: `/rooms/${r.slug}`,
            }))}
          />
        </div>
      </Container>
    </section>
  );
}
