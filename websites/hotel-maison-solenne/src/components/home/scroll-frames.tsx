"use client";

import * as React from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";

import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------
   A film scrubbed by the scrollbar. The cut is exported as a numbered image
   sequence (one set for landscape screens, one reframed for phones); scroll
   position picks the frame and the two nearest frames are blended, so motion
   stays smooth between them. The first frame loads at once and the rest fill
   in coarse-to-fine, so the film is usable long before it has all arrived.
---------------------------------------------------------------------------- */

type Props = {
  progress: MotionValue<number>;
  count: number;
  /** folder holding desktop/001.webp … and mobile/001.webp … */
  base: string;
  className?: string;
  label: string;
};

const portraitQuery = "(max-aspect-ratio: 1/1)";
const subscribePortrait = (notify: () => void) => {
  const mq = window.matchMedia(portraitQuery);
  mq.addEventListener("change", notify);
  return () => mq.removeEventListener("change", notify);
};

const frameUrl = (base: string, set: string, i: number) => `${base}/${set}/${String(i + 1).padStart(3, "0")}.webp`;

/** Coarse to fine: the first frame, then every 32nd, every 16th … down to every frame. */
function loadOrder(count: number) {
  const seen = new Set<number>([0]);
  const order = [0];
  for (let stride = 32; stride >= 1; stride /= 2) {
    for (let i = 0; i < count; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  if (!seen.has(count - 1)) order.push(count - 1);
  return order;
}

export function ScrollFrames({ progress, count, base, className, label }: Props) {
  const portrait = React.useSyncExternalStore(subscribePortrait, () => window.matchMedia(portraitQuery).matches, () => false);
  const set = portrait ? "mobile" : "desktop";
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const frames = React.useRef<(HTMLImageElement | null)[]>([]);
  const state = React.useRef({ shown: -1, target: 0, raf: 0, idle: 0 as ReturnType<typeof setTimeout> | 0 });

  const draw = React.useCallback(() => {
    const c = canvas.current;
    const s = state.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const f = s.target;
    const list = frames.current;
    // nearest frame at or below, and the next one up, among those that have arrived
    let i0 = Math.floor(f);
    while (i0 > 0 && !list[i0]) i0--;
    let i1 = Math.ceil(f);
    while (i1 < count - 1 && !list[i1]) i1++;
    const a = list[i0];
    if (!a) return;
    const b = list[i1];
    // dissolve only through the middle of each step, so a paused frame is never a double exposure
    const raw = i1 > i0 ? (f - i0) / (i1 - i0) : 0;
    const t = Math.min(1, Math.max(0, (raw - 0.3) / 0.4));
    const key = i0 * 1000 + Math.round(t * 100);
    if (key === s.shown) return;
    s.shown = key;
    const cover = (img: HTMLImageElement) => {
      const r = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * r;
      const h = img.naturalHeight * r;
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    ctx.globalAlpha = 1;
    cover(a);
    if (b && b !== a && t > 0.01) {
      ctx.globalAlpha = t;
      cover(b);
      ctx.globalAlpha = 1;
    }
  }, [count]);

  const schedule = React.useCallback(() => {
    const s = state.current;
    if (s.raf) return;
    s.raf = requestAnimationFrame(() => {
      s.raf = 0;
      draw();
    });
  }, [draw]);

  useMotionValueEvent(progress, "change", (p) => {
    const s = state.current;
    s.target = Math.min(count - 1, Math.max(0, p * (count - 1)));
    schedule();
    // once the scroll comes to rest, settle on the nearest whole frame
    if (s.idle) clearTimeout(s.idle);
    s.idle = setTimeout(() => {
      s.idle = 0;
      s.target = Math.round(s.target);
      schedule();
    }, 160);
  });

  // size the canvas to its box, in device pixels
  React.useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ro = new ResizeObserver(([entry]) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(entry.contentRect.width * dpr);
      c.height = Math.round(entry.contentRect.height * dpr);
      state.current.shown = -1;
      schedule();
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, [schedule]);

  // fetch the sequence for this screen shape, a few at a time
  React.useEffect(() => {
    let cancelled = false;
    frames.current = new Array(count).fill(null);
    state.current.shown = -1;
    state.current.target = Math.min(count - 1, Math.max(0, progress.get() * (count - 1)));
    const queue = loadOrder(count);
    let active = 0;
    const next = () => {
      while (!cancelled && active < 6 && queue.length) {
        const i = queue.shift()!;
        active++;
        const img = new Image();
        img.decoding = "async";
        img.src = frameUrl(base, set, i);
        img
          .decode()
          .then(() => {
            if (cancelled) return;
            frames.current[i] = img;
            state.current.shown = -1;
            schedule();
          })
          .catch(() => {})
          .finally(() => {
            active--;
            next();
          });
      }
    };
    next();
    return () => {
      cancelled = true;
    };
  }, [base, count, progress, schedule, set]);

  return (
    <div className={cn("relative", className)}>
      {/* the first frame as a plain image, so something is there before the script runs */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={frameUrl(base, set, 0)} alt="" aria-hidden className="absolute inset-0 size-full object-cover" fetchPriority="high" />
      <canvas ref={canvas} role="img" aria-label={label} className="absolute inset-0 size-full" />
    </div>
  );
}
