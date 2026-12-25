"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { Container, SectionMark } from "@/components/ui/primitives";
import type { PublicReview } from "@/server/reviews";

/** Reviews guests really sent, once the owner has published them. Hidden until there is one. */
export function Voices({ reviews }: { reviews: PublicReview[] }) {
  const [i, setI] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused || reviews.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % reviews.length), 7000);
    return () => clearInterval(t);
  }, [paused, reviews.length]);

  const v = reviews[i % Math.max(1, reviews.length)];
  if (!v) return null;
  return (
    <section className="bg-[#f4ede2] py-24 lg:py-36" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <Container>
        <SectionMark index="VI" label="Guests' words" />
        <div className="mx-auto mt-16 max-w-5xl text-center" aria-live="polite">
          <span aria-hidden className="font-display block text-[7rem] leading-[0.5] text-brass-2">“</span>
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, filter: "blur(8px)", y: 12 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, filter: "blur(8px)", y: -8 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <blockquote className="font-display mt-6 text-[clamp(1.7rem,3.4vw,3.1rem)] italic leading-[1.18]">{v.body}</blockquote>
              <figcaption className="mt-10">
                <span className="eyebrow block text-ink">
                  {v.author}
                </span>
                <span className="mt-2 block text-[13px] text-ink-3">{v.rating} out of 5{v.verified && " · checked booking"}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          {reviews.length > 1 && <div className="mt-12 flex justify-center gap-3" role="group" aria-label="Choose a guest review">
            {reviews.map((x, n) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={n === i}
                aria-label={`Review from ${x.author}`}
                onClick={() => setI(n)}
                className="group relative h-6 w-10"
              >
                <span className={`absolute inset-x-0 top-1/2 h-px transition-colors ${n === i ? "bg-ink" : "bg-ink/20 group-hover:bg-ink/50"}`} />
              </button>
            ))}
          </div>}
        </div>
      </Container>
    </section>
  );
}
