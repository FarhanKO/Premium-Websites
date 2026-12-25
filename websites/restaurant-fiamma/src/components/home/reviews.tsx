"use client";

import { Star } from "lucide-react";

import { SectionTitle } from "@/components/ui/primitives";
import { press } from "@/lib/live";
import type { PublicReview } from "@/server/reviews";

/** Real quotes and approved guest reviews. The section stays away until there are some. */
export function Reviews({ reviews }: { reviews: PublicReview[] }) {
  const shown = reviews.length >= 3 ? reviews : [];
  if (!shown.length && !press.length) return null;
  const average = shown.reduce((n, r) => n + r.rating, 0) / (shown.length || 1);
  const half = Math.ceil(shown.length / 2);
  return (
    <section className="overflow-hidden bg-paper-2/70 py-28 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionTitle eyebrow="Kind words" title="Our guests," accent="in their words" />
          {shown.length > 0 && (
            <div className="flex items-center gap-4">
              <p className="font-condensed text-8xl font-extrabold leading-none text-tomato">{average.toFixed(1)}</p>
              <div>
                <Stars n={Math.round(average)} size={18} />
                <p className="mt-1 text-sm text-ink-2">from the latest {shown.length} guest reviews</p>
              </div>
            </div>
          )}
        </div>
        {press.length > 0 && (
          <div className="mt-14 grid gap-px overflow-hidden rounded-[24px] border border-line bg-line md:grid-cols-3">
            {press.map((p) => (
              <figure key={p.id} className="bg-paper p-7">
                <blockquote className="font-serif text-2xl italic leading-snug">“{p.quote}”</blockquote>
                <figcaption className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">{p.outlet}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
      {shown.length > 0 && (
        <div className="mt-10 space-y-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          {[shown.slice(0, half), shown.slice(half)].map((row, i) => (
            <div key={i} className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused] [--marquee-duration:60s]" style={i ? { animationDirection: "reverse" } : undefined}>
              {/* repeated until the row is wider than the screen */}
              {Array.from({ length: 8 }, (_, copy) => row.map((r) => <ReviewCard key={`${copy}-${r.id}`} r={r} hidden={copy > 0} />))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Stars({ n, size }: { n: number; size: number }) {
  return (
    <div className="flex gap-0.5 text-saffron" role="img" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={size} fill={i < n ? "currentColor" : "none"} strokeWidth={1.5} />
      ))}
    </div>
  );
}

function ReviewCard({ r, hidden }: { r: PublicReview; hidden: boolean }) {
  return (
    <figure aria-hidden={hidden} className="w-[300px] shrink-0 rounded-[22px] border border-line bg-card p-6 sm:w-[360px]">
      <Stars n={r.rating} size={15} />
      <blockquote className="mt-3 text-[15px] leading-relaxed text-ink-2">“{r.body}”</blockquote>
      <figcaption className="mt-4 text-sm font-semibold">
        {r.author}
        {r.verified && <span className="ml-2 font-normal text-ink-3">Booked here</span>}
      </figcaption>
    </figure>
  );
}
