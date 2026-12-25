import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-paper-2">
      <div className="relative mx-auto max-w-4xl px-4 text-center">
        <p className="text-ink-3">Error 404</p>
        <h1 className="mt-4 font-display text-h1">
          We can’t find that page
        </h1>
        <p className="mx-auto mt-6 max-w-sm text-ink-2">It may have moved, or the piece may no longer be in the collection.</p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/" className={buttonClasses({ size: "lg" })}>
            Back home
          </Link>
          <Link href="/shop/" className={buttonClasses({ variant: "outline", size: "lg" })}>
            See all pieces
          </Link>
        </div>
      </div>
    </section>
  );
}
