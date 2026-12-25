"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";

import { cn } from "@/lib/utils";

type PageHeroProps = {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  image?: string;
  imageAlt?: string;
  film?: { src: string; poster: string };
  children?: React.ReactNode;
  /** how much of the viewport the hero fills */
  tall?: boolean;
};

const ease = [0.16, 1, 0.3, 1] as const;

/** Full-bleed photograph or film with white type, used to open every section of the house. */
export function PageHero({ eyebrow, title, intro, image, imageAlt = "", film, children, tall = true }: PageHeroProps) {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.16]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className={cn("relative isolate flex overflow-hidden bg-night text-white", tall ? "min-h-[100svh]" : "min-h-[78svh]")}>
      <motion.div style={{ y, scale }} className="media-grain absolute inset-0 -z-10">
        {film ? (
          <video
            className="absolute inset-0 size-full object-cover"
            src={film.src}
            poster={film.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label={imageAlt || undefined}
          />
        ) : (
          image && <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="object-cover" />
        )}
      </motion.div>
      <div aria-hidden className="media-scrim absolute inset-0 -z-10" />

      <motion.div style={{ opacity: fade }} className="mx-auto flex w-full max-w-[1680px] flex-col justify-end px-5 pb-14 pt-[calc(var(--header-h)+4rem)] sm:px-8 sm:pb-16 lg:px-12 lg:pb-20">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 0.2 }}
          className="eyebrow text-white/80"
        >
          {eyebrow}
        </motion.p>
        <h1 className="font-display mt-5 max-w-[18ch] text-balance text-[clamp(3rem,9vw,9.5rem)] leading-[0.92] text-shadow-soft">
          <motion.span
            className="block"
            initial={{ opacity: 0, y: "0.4em", filter: "blur(10px)" }}
            animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
            transition={{ duration: 1.4, ease, delay: 0.3 }}
          >
            {title}
          </motion.span>
        </h1>
        <div className="mt-8 flex flex-col gap-8 border-t border-white/30 pt-6 md:flex-row md:items-end md:justify-between">
          {intro && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.7 }}
              className="max-w-xl text-[16px] leading-relaxed text-white/85"
            >
              {intro}
            </motion.p>
          )}
          {children}
        </div>
      </motion.div>
    </section>
  );
}
