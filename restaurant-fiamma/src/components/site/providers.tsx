"use client";

import * as React from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";

import { site } from "@/lib/site";
import { useBag, useRefs, useUI } from "@/lib/store";
import { wallClock } from "@/lib/utils";

let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;

let locks = 0;

/** Stops page scrolling while an overlay is open. Nested overlays share one lock. */
export function useScrollLock(active: boolean) {
  React.useEffect(() => {
    if (!active) return;
    locks++;
    lenisInstance?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      locks = Math.max(0, locks - 1);
      if (locks === 0) {
        lenisInstance?.start();
        document.documentElement.style.overflow = "";
      }
    };
  }, [active]);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const setHydrated = useUI((s) => s.setHydrated);
  const pathname = usePathname();

  // Persisted stores skip hydration during prerender; load them once in the browser.
  React.useEffect(() => {
    Promise.all([useBag.persist.rehydrate(), useRefs.persist.rehydrate()]).then(setHydrated);
  }, [setHydrated]);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -96 } });
    lenisInstance = lenis;
    let frame = requestAnimationFrame(function loop(t) {
      lenis.raf(t);
      frame = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);

  React.useEffect(() => {
    if (window.location.hash) return;
    lenisInstance?.scrollTo(0, { immediate: true });
    useUI.getState().setNavOpen(false);
  }, [pathname]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

type Clock = { now: Date | null; subs: Set<() => void>; timer?: ReturnType<typeof setInterval> };
const clocks = new Map<number, Clock>();

function clockFor(tickMs: number) {
  let c = clocks.get(tickMs);
  if (!c) clocks.set(tickMs, (c = { now: null, subs: new Set() }));
  return c;
}

function subscribeClock(tickMs: number, notify: () => void) {
  const clock = clockFor(tickMs);
  if (clock.subs.size === 0) clock.now = wallClock(site.timezone);
  clock.subs.add(notify);
  if (tickMs && !clock.timer) {
    clock.timer = setInterval(() => {
      clock.now = wallClock(site.timezone);
      clock.subs.forEach((fn) => fn());
    }, tickMs);
  }
  return () => {
    clock.subs.delete(notify);
    if (clock.subs.size === 0 && clock.timer) {
      clearInterval(clock.timer);
      clock.timer = undefined;
    }
  };
}

function readClock(tickMs: number) {
  const clock = clockFor(tickMs);
  return (clock.now ??= wallClock(site.timezone));
}

/**
 * The current time at the restaurant, re-read every `tickMs` (or once per mount when 0).
 * `null` on the server and while hydrating, so prerendered HTML never depends on the build clock.
 */
export function useNow(tickMs = 0) {
  const subscribe = React.useCallback((notify: () => void) => subscribeClock(tickMs, notify), [tickMs]);
  return React.useSyncExternalStore(
    subscribe,
    () => readClock(tickMs),
    () => null,
  );
}

const noSubscribe = () => () => {};

/** Reads a browser-only string (e.g. from `location`) after hydration; `null` on the server. */
export function useClientValue(read: () => string) {
  return React.useSyncExternalStore(noSubscribe, read, () => null);
}
