import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80svh] max-w-3xl flex-col items-center justify-center px-5 pb-20 pt-36 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-ink-3">Error 404 · kitchen slang</p>
      <h1 className="mt-4 font-condensed text-[clamp(5rem,18vw,12rem)] font-extrabold uppercase leading-[0.8] text-tomato">86&apos;d</h1>
      <p className="mt-6 font-serif text-3xl italic">This page has run out for tonight.</p>
      <p className="mt-3 max-w-md text-ink-2">In restaurant talk, “86” means a dish is off the menu. The page you wanted is too, but the rest of the kitchen is open.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses()}>
          Back to the start
        </Link>
        <Link href="/menu/" className={buttonClasses({ variant: "outline" })}>
          See the menu
        </Link>
      </div>
    </section>
  );
}
