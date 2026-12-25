"use client";

import * as React from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

const materials = [
  {
    name: "Bags",
    text: "We use only full-grain leather, an extremely durable leather that develops a rich patina over time. It’s naturally beautiful, it breathes, and it’s lighter to carry than it looks, while being easy to care for. Chains and fittings are made from tarnish-resistant metals with smooth finishes and precise detailing.",
  },
  {
    name: "Jewellery",
    text: "Our jewellery is 14k gold plate over sterling silver, with nickel-free posts and clasps. It’s light enough to forget you’re wearing, and made to be worn often.",
  },
  {
    name: "Clothes",
    text: "Silk, wool, linen, cashmere and organic cotton: natural fibres that breathe, last and feel better the more you wear them.",
  },
];

export function Materials() {
  const [active, setActive] = React.useState(0);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (active + step + materials.length) % materials.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="mt-6">
      <div role="tablist" aria-label="Materials" className="flex gap-8 border-b border-ink/15" onKeyDown={onKeyDown}>
        {materials.map((m, i) => (
          <button
            key={m.name}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`material-${i}`}
            aria-selected={i === active}
            aria-controls="material-text"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn("relative py-3 font-bold transition-colors", i === active ? "text-wine" : "text-ink-3 hover:text-wine")}
          >
            {m.name}
            {i === active && <motion.span layoutId="material-line" className="absolute inset-x-0 -bottom-px h-0.5 bg-wine" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          </button>
        ))}
      </div>
      {/* All three share one cell, so the page doesn't jump when the text changes. */}
      <div id="material-text" role="tabpanel" aria-labelledby={`material-${active}`} className="mt-6 grid">
        {materials.map((m, i) => (
          <p key={m.name} className={cn("col-start-1 row-start-1 text-lg leading-relaxed text-ink-2 transition-opacity duration-300", i !== active && "invisible opacity-0")}>
            {m.text}
          </p>
        ))}
      </div>
    </div>
  );
}
