import * as React from "react";

import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

const INK = "var(--color-ink)";

// Brick joints around the oven mouth, rounded so server and browser agree.
const voussoirs = Array.from({ length: 11 }, (_, i) => {
  const a = (Math.PI * (i + 1)) / 12;
  const p = (r: number) => [+(300 + Math.cos(a) * r).toFixed(1), +(296 - Math.sin(a) * r).toFixed(1)];
  const [x1, y1] = p(64);
  const [x2, y2] = p(84);
  return { x1, y1, x2, y2 };
});

const logs = [
  ...[216, 250, 284, 318, 352, 386].map((x) => ({ x, y: 446, r: 15 })),
  ...[250, 284, 318, 352].map((x) => ({ x, y: 418, r: 14 })),
];

/** Shorthand for a stroked shape that draws itself in (see .intro-draw in globals.css). */
function d(delay: number) {
  return { className: "intro-draw", pathLength: 1, style: { ["--d" as string]: `${delay}s` } as React.CSSProperties };
}

/**
 * A wood-fired oven drawn as a line illustration. The dark mouth is exposed via
 * `mouthRef` so the fire canvas can paint flames exactly inside it.
 */
export function OvenArt({ mouthRef, logsShake, className }: { mouthRef: React.Ref<SVGPathElement>; logsShake: number; className?: string }) {
  return (
    <svg viewBox="0 0 600 500" className={cn("overflow-visible", className)} aria-hidden>
      {/* chimney and smoke */}
      <g>
        <path d="M374 140 V58 H408 V150" fill="#efe3d0" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" {...d(0.5)} />
        <rect x="366" y="46" width="50" height="14" rx="4" fill="#e4d4bd" stroke={INK} strokeWidth="2.5" {...d(0.6)} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={391} cy={36} r={8 + i * 2} fill="#ddd2c2" className="intro-smoke" style={{ animationDelay: `${1.6 + i * 1.1}s`, filter: "blur(4px)" }} />
        ))}
      </g>

      {/* dome */}
      <path d="M130 340 C130 178 214 96 300 96 C386 96 470 178 470 340 Z" fill="#f4eadb" stroke={INK} strokeWidth="2.5" {...d(0.1)} />
      {/* mosaic band */}
      <path d="M154 340 C154 196 228 122 300 122 C372 122 446 196 446 340" fill="none" stroke="var(--color-tomato)" strokeWidth="7" strokeDasharray="0.012 0.014" pathLength={1} className="intro-tiles" />
      <path id="oven-arc" d="M186 300 A116 116 0 0 1 414 300" fill="none" />
      <text className="intro-fade font-mono" style={{ fontSize: 11, letterSpacing: "0.32em", fill: "var(--color-ink-2)", ["--d" as string]: "1.3s" } as React.CSSProperties}>
        <textPath href="#oven-arc" startOffset="50%" textAnchor="middle">
          FORNO A LEGNA · DAL {site.established}
        </textPath>
      </text>

      {/* brick arch and mouth */}
      <path d="M216 340 V296 A84 84 0 0 1 384 296 V340 Z" fill="#ead9c2" stroke={INK} strokeWidth="2.5" {...d(0.35)} />
      {voussoirs.map((v, i) => (
        <line key={i} {...v} stroke={INK} strokeWidth="1.6" {...d(0.7 + i * 0.03)} />
      ))}
      <path ref={mouthRef} d="M236 340 V296 A64 64 0 0 1 364 296 V340 Z" fill="#2b1d16" stroke={INK} strokeWidth="2.5" {...d(0.45)} />

      {/* hearth and slab */}
      <rect x="104" y="346" width="392" height="118" rx="8" fill="#efe4d3" stroke={INK} strokeWidth="2.5" {...d(0.2)} />
      <rect x="90" y="334" width="420" height="16" rx="5" fill="#e3d2ba" stroke={INK} strokeWidth="2.5" {...d(0.25)} />
      <path d="M186 464 V424 Q300 372 414 424 V464 Z" fill="#5a4334" stroke={INK} strokeWidth="2.5" {...d(0.55)} />

      {/* firewood: shakes when the fire is stoked */}
      <g key={logsShake} className={logsShake ? "intro-shake" : undefined}>
        {logs.map((l, i) => (
          <g key={i}>
            <circle cx={l.x} cy={l.y} r={l.r} fill="#e2b787" stroke="#8a5a35" strokeWidth="2" {...d(0.9 + i * 0.04)} />
            <circle cx={l.x} cy={l.y} r={l.r * 0.5} fill="none" stroke="#b9824f" strokeWidth="1.5" className="intro-fade" style={{ ["--d" as string]: `${1.2 + i * 0.04}s` } as React.CSSProperties} />
          </g>
        ))}
      </g>

      {/* ground, basil pot and pizza peel */}
      <path d="M40 464 H560" stroke={INK} strokeWidth="2.5" strokeLinecap="round" {...d(0)} />
      <path d="M58 464 L64 422 H108 L114 464 Z" fill="#cf6a43" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" {...d(0.8)} />
      {[
        [74, 404, -28],
        [88, 396, 6],
        [100, 406, 32],
        [84, 384, -8],
      ].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="15" fill="#5f8a45" stroke={INK} strokeWidth="1.8" transform={`rotate(${r} ${x} ${y})`} {...d(1 + i * 0.06)} />
      ))}
      <path d="M506 462 L548 270" stroke="#8a5a35" strokeWidth="6" strokeLinecap="round" {...d(0.95)} />
      <ellipse cx="556" cy="236" rx="28" ry="38" fill="#e7cfa9" stroke={INK} strokeWidth="2.5" transform="rotate(12 556 236)" {...d(1.05)} />
    </svg>
  );
}
