"use client";

import { buttonClasses } from "@/components/ui/button-classes";

export default function PageError({ retry }: { error: Error; retry: () => void }) {
  return (
    <section className="flex min-h-[90svh] flex-col items-center justify-center px-6 pt-[var(--header-h)] text-center">
      <h1 className="font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.98]">
        Something <em>went wrong</em>
      </h1>
      <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-2">This page didn&apos;t load. Nothing you&apos;ve booked is lost.</p>
      <button type="button" onClick={() => retry()} className={buttonClasses({ className: "mt-10" })}>
        Try again
      </button>
    </section>
  );
}
