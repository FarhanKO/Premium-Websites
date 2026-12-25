"use client";

import * as React from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";

import { useCart, useOrders, useUI, useWishlist } from "@/lib/store";

let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;

export function Providers({ children }: { children: React.ReactNode }) {
  const setHydrated = useUI((s) => s.setHydrated);
  const overlayOpen = useUI((s) => s.cartOpen || s.searchOpen || !s.introDone);
  const pathname = usePathname();

  // Persisted stores skip hydration during prerender; load them once in the browser.
  // allSettled: unreadable storage (private mode, quota, junk) must never leave
  // the cart and account pages waiting forever.
  React.useEffect(() => {
    Promise.allSettled([
      useCart.persist.rehydrate(),
      useWishlist.persist.rehydrate(),
      useOrders.persist.rehydrate(),
    ]).then(setHydrated);
  }, [setHydrated]);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, anchors: true });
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
    if (overlayOpen) {
      lenisInstance?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenisInstance?.start();
      document.documentElement.style.overflow = "";
    }
  }, [overlayOpen]);

  React.useEffect(() => {
    lenisInstance?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
