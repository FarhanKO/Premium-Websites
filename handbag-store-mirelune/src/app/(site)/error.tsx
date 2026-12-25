"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";

// Shown instead of a blank screen if a page throws while rendering.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-paper-2">
      <div className="relative mx-auto max-w-xl px-4 text-center">
        <p className="text-ink-3">That didn’t work</p>
        <h1 className="mt-4 font-display text-h1">
          Something went wrong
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
