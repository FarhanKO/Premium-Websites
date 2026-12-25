import Link from "next/link";

import { Crest } from "@/components/site/crest";
import { buttonClasses } from "@/components/ui/button-classes";

export default function NotFound() {
  return (
    <section className="flex min-h-[90svh] flex-col items-center justify-center px-6 pt-[var(--header-h)] text-center">
      <Crest className="size-20 text-ink/70" />
      <p className="eyebrow mt-8 text-ink-3">Error 404</p>
      <h1 className="font-display mt-4 text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.98]">
        This door <em>leads nowhere</em>
      </h1>
      <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-2">The page you were looking for has moved, or never existed. The concierge can help you find your way.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses({})}>
          Return to the house
        </Link>
        <Link href="/contact" className={buttonClasses({ variant: "outline" })}>
          Ask the concierge
        </Link>
      </div>
    </section>
  );
}
