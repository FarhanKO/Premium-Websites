"use client";

import { buttonClasses } from "@/components/ui/button-classes";

export default function PageError({ retry }: { error: Error; retry: () => void }) {
  return (
    <section className="mx-auto flex min-h-[80svh] max-w-xl flex-col items-center justify-center px-5 pb-20 pt-36 text-center">
      <h1 className="font-serif text-5xl italic">Something boiled over.</h1>
      <p className="mt-4 text-ink-2">This page didn&apos;t load. Nothing you&apos;ve booked or ordered is lost.</p>
      <button type="button" onClick={() => retry()} className={buttonClasses({ className: "mt-8" })}>
        Try again
      </button>
    </section>
  );
}
