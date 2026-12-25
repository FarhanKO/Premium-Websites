"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";

// Shown instead of a blank screen if a page throws while rendering.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-paper-2">
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-10 animate-turn select-none text-[24rem] leading-none text-forest/[0.06]">✳</span>
      <div className="relative mx-auto max-w-xl px-4 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-3">Something went wrong</p>
        <h1 className="mt-4 font-display text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.92] tracking-[-0.04em]">
          Something <em>spilled.</em>
        </h1>
        <p className="mx-auto mt-6 max-w-sm text-ink-2">This page hit an unexpected problem. Your bag is safe. Try again, or head back to the shop.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className={buttonClasses({ size: "lg" })}>
            <RotateCcw size={17} /> Try again
          </button>
          <Link href="/shop/" className={buttonClasses({ variant: "outline", size: "lg" })}>
            Go to the shop
          </Link>
        </div>
      </div>
    </section>
  );
}
