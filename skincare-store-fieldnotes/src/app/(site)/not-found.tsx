import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-paper-2">
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-10 animate-turn select-none text-[24rem] leading-none text-forest/[0.06]">✳</span>
      <div className="relative mx-auto max-w-4xl px-4 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-3">Error 404</p>
        <h1 className="mt-4 font-display text-[clamp(3rem,8vw,6.5rem)] leading-[0.9] tracking-[-0.045em]">
          This page has
          <br />
          <em>gone to seed.</em>
        </h1>
        <p className="mx-auto mt-6 max-w-sm text-ink-2">It may have moved, or it never took root here.</p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/" className={buttonClasses({ size: "lg" })}>
            Back home
          </Link>
          <Link href="/shop/" className={buttonClasses({ variant: "outline", size: "lg" })}>
            Shop all
          </Link>
        </div>
      </div>
    </section>
  );
}
