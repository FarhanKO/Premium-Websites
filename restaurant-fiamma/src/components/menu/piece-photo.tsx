"use client";

import * as React from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

import { cn, hashString } from "@/lib/utils";

type Rect = [left: number, top: number, right: number, bottom: number];

/** Tile layouts in percent of the photo. Each dish gets one, picked from its id. */
const layouts: Rect[][] = [
  // 3 × 2 grid
  [
    [0, 0, 34, 50],
    [34, 0, 67, 50],
    [67, 0, 100, 50],
    [0, 50, 34, 100],
    [34, 50, 67, 100],
    [67, 50, 100, 100],
  ],
  // vertical strips
  [
    [0, 0, 25, 100],
    [25, 0, 50, 100],
    [50, 0, 75, 100],
    [75, 0, 100, 100],
  ],
  // bento
  [
    [0, 0, 60, 56],
    [60, 0, 100, 38],
    [60, 38, 100, 100],
    [0, 56, 32, 100],
    [32, 56, 60, 100],
  ],
  // quarters
  [
    [0, 0, 50, 50],
    [50, 0, 100, 50],
    [0, 50, 50, 100],
    [50, 50, 100, 100],
  ],
  // horizontal bands
  [
    [0, 0, 100, 34],
    [0, 34, 100, 67],
    [0, 67, 100, 100],
  ],
];

/** Small seeded generator so every visitor (and the server) gets the same scatter. */
function seeded(seed: string) {
  let h = hashString(seed) || 1;
  return () => {
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
    h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

type PieceSpec = { rect: Rect; dx: number; dy: number; rot: number; start: number; nx: number; ny: number };

function buildPieces(seed: string): PieceSpec[] {
  const rand = seeded(seed);
  const layout = layouts[hashString(seed) % layouts.length];
  return layout.map((rect, i) => {
    const cx = (rect[0] + rect[2]) / 2 - 50;
    const cy = (rect[1] + rect[3]) / 2 - 50;
    const len = Math.hypot(cx, cy);
    // outward from the centre; the centre tile drops in from above
    const angle = len > 2 ? Math.atan2(cy, cx) : -Math.PI / 2 + (rand() - 0.5);
    const dist = 34 + rand() * 30;
    return {
      rect,
      dx: Math.cos(angle) * dist + (rand() - 0.5) * 14,
      dy: Math.sin(angle) * dist + 10 + rand() * 16,
      rot: (rand() - 0.5) * 44,
      start: (i / layout.length) * 0.32 + rand() * 0.06,
      nx: Math.cos(angle),
      ny: Math.sin(angle),
    };
  });
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function Piece({ spec, src, progress }: { spec: PieceSpec; src: string; progress: MotionValue<number> }) {
  // 1 = scattered, 0 = in place
  const spread = useTransform(progress, [spec.start, spec.start + 0.6], [1, 0], { clamp: true, ease: easeOutCubic });
  const transform = useTransform(spread, (s) => `translate3d(${(spec.dx * s).toFixed(2)}px, ${(spec.dy * s).toFixed(2)}px, 0) rotate(${(spec.rot * s).toFixed(2)}deg) scale(${(1 - 0.18 * s).toFixed(3)})`);
  const opacity = useTransform(spread, [1, 0.55], [0, 1]);
  const [l, t, r, b] = spec.rect;
  return (
    <motion.div
      className="absolute inset-0 transition-[translate] duration-500 ease-out group-hover:[translate:var(--hx)_var(--hy)]"
      style={{
        transform,
        opacity,
        clipPath: `inset(${t}% ${100 - r}% ${100 - b}% ${l}% round 7px)`,
        ["--hx" as string]: `${(spec.nx * 5).toFixed(1)}px`,
        ["--hy" as string]: `${(spec.ny * 5).toFixed(1)}px`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
    </motion.div>
  );
}

/**
 * A dish photo that assembles from mosaic tiles as it scrolls into view. Once the
 * tiles meet, the intact photo takes over so no seams show; hovering the parent
 * `.group` nudges the tiles apart again.
 */
export function PiecePhoto({ src, seed, className }: { src: string; seed: string; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const pieces = React.useMemo(() => buildPieces(seed), [seed]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 100%", "start 58%"] });
  const whole = useTransform(scrollYProgress, [0.9, 0.98], [0, 1]);
  const url = `${src}?w=256&h=256&fit=crop&auto=format&q=70`;

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("relative aspect-square shrink-0 transition-[scale,rotate] duration-500 ease-out group-hover:-rotate-2 group-hover:scale-[1.06]", className)}
    >
      {/* with reduced motion the tiles are skipped and the photo is simply shown */}
      <div className="absolute inset-0 motion-reduce:hidden">
        {pieces.map((p, i) => (
          <Piece key={i} spec={p} src={url} progress={scrollYProgress} />
        ))}
      </div>
      <div className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-0 motion-reduce:group-hover:opacity-100">
        <motion.div className="size-full overflow-hidden rounded-[14px] shadow-[0_14px_28px_-16px_rgba(60,40,20,0.55)] motion-reduce:!opacity-100" style={{ opacity: whole }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
        </motion.div>
      </div>
    </div>
  );
}
