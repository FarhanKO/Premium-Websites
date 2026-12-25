"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";

import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const SLIDE_MS = 6000;
const photos = [
  { src: "/images/hero-city-model-1920.webp", alt: "A woman in a cream coat crossing a sunlit square with a burgundy handbag", at: "object-[34%_50%]" },
  { src: "https://images.unsplash.com/photo-1704775988639-e9fe3b7d94fd", alt: "A woman in an ivory silk blouse against a deep burgundy wall", at: "object-[50%_22%]" },
  { src: "https://images.unsplash.com/photo-1633555234296-657a18d8b81a", alt: "A fine gold chain worn with an open white shirt", at: "object-[50%_40%]" },
];
const sentences = ["Timeless elegance, redefined", "Crafted for confidence", "Powerful yet feminine", "Grace in every detail", "Mirelune"];

export function Hero() {
  const [n, setN] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);

  // People who asked for less motion get a still photo until they press play.
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) queueMicrotask(() => setPlaying(false));
  }, []);

  React.useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setN((x) => x + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [n, playing]);

  return (
    <section aria-label="Welcome" className="relative -mt-24 h-svh min-h-[560px] overflow-hidden bg-wine-2 text-white sm:-mt-28">
      {photos.map((p, i) => {
        const on = i === n % photos.length;
        // The other two only load once the first photo is on screen.
        if (i > 0 && n === 0 && !playing) return null;
        return (
          <Image
            key={p.src}
            src={p.src}
            alt={on ? p.alt : ""}
            aria-hidden={!on}
            fill
            priority={i === 0}
            loading={i === 0 ? undefined : "lazy"}
            sizes="100vw"
            className={cn("object-cover transition-opacity duration-1000", p.at, on ? "opacity-100" : "opacity-0")}
          />
        );
      })}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/55" />

      <h1 className="sr-only">{site.name}: {site.tagline}</h1>
      <div className="relative grid h-full place-items-center px-4 text-center">
        <p key={n} aria-hidden className="max-w-5xl animate-settle font-display text-[clamp(1.9rem,5vw,4rem)] leading-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]">
          {sentences[n % sentences.length]}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-10 flex justify-center sm:bottom-14">
        <Link href="/shop/" className="relative grid size-24 place-items-center rounded-lg border-2 border-white/60 bg-black/15 font-display tracking-widest backdrop-blur-[2px] transition-colors hover:bg-white hover:text-wine">
          Explore
          <span aria-hidden className="absolute inset-x-2 bottom-2 h-0.5 overflow-hidden bg-current/30">
            <span key={n} className="block h-full origin-left bg-current" style={{ animation: `intro-line ${SLIDE_MS}ms linear both`, animationPlayState: playing ? "running" : "paused" }} />
          </span>
        </Link>
        <button type="button" onClick={() => setPlaying((p) => !p)} className="absolute bottom-0 right-4 grid size-11 place-items-center rounded-full border border-white/50 bg-black/20 transition-colors hover:bg-white hover:text-wine sm:right-8" aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}>
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
      </div>
    </section>
  );
}
