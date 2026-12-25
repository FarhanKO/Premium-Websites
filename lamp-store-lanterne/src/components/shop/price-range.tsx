"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { cn, formatPrice } from "@/lib/utils";

type Range = [number, number];

type PriceRangeProps = {
  min: number;
  max: number;
  step?: number;
  value: Range;
  /** Fires continuously while dragging, for live results. */
  onChange: (v: Range) => void;
  /** Fires when the user lets go, types a value or uses a preset. */
  onCommit: (v: Range) => void;
  /** Prices of products matching the other filters, drawn as a histogram. */
  prices: number[];
  /** How many products fall inside the current range. */
  count: number;
};

const BINS = 20;

export function PriceRange({ min, max, step = 10, value, onChange, onCommit, prices, count }: PriceRangeProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState<0 | 1 | null>(null);
  const [hover, setHover] = React.useState<0 | 1 | null>(null);
  const latest = React.useRef(value);
  React.useLayoutEffect(() => {
    latest.current = value;
  }, [value]);

  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));

  const setThumb = (thumb: 0 | 1, raw: number): Range => {
    const [lo, hi] = latest.current;
    const v = snap(raw);
    const next: Range = thumb === 0 ? [Math.min(v, hi - step), hi] : [lo, Math.max(v, lo + step)];
    latest.current = next;
    onChange(next);
    return next;
  };

  const valueAt = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    return min + ((clientX - rect.left) / rect.width) * (max - min);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const v = valueAt(e.clientX);
    const [lo, hi] = latest.current;
    const thumb: 0 | 1 = Math.abs(v - lo) < Math.abs(v - hi) || (v < lo && lo === hi) ? 0 : 1;
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(thumb);
    setThumb(thumb, v);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (active === null) return;
    setThumb(active, valueAt(e.clientX));
  };

  const onPointerUp = () => {
    if (active === null) return;
    setActive(null);
    onCommit(latest.current);
  };

  const onKeyDown = (thumb: 0 | 1) => (e: React.KeyboardEvent) => {
    const cur = latest.current[thumb];
    const moves: Record<string, number> = {
      ArrowLeft: cur - step,
      ArrowDown: cur - step,
      ArrowRight: cur + step,
      ArrowUp: cur + step,
      PageDown: cur - step * 5,
      PageUp: cur + step * 5,
      Home: min,
      End: max,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    onCommit(setThumb(thumb, moves[e.key]));
  };

  // Histogram of matching products; bars inside the range are highlighted.
  const bins = React.useMemo(() => {
    const counts = Array.from({ length: BINS }, () => 0);
    for (const p of prices) {
      const i = Math.min(BINS - 1, Math.floor(((p - min) / (max - min)) * BINS));
      if (i >= 0) counts[i]++;
    }
    const peak = Math.max(1, ...counts);
    return counts.map((c, i) => ({
      height: c === 0 ? 0 : 18 + (c / peak) * 82,
      from: min + (i / BINS) * (max - min),
      to: min + ((i + 1) / BINS) * (max - min),
    }));
  }, [prices, min, max]);

  const [lo, hi] = value;
  const full = lo === min && hi === max;
  const presets: { label: string; range: Range }[] = [
    { label: "Under $150", range: [min, 150] },
    { label: "$150–300", range: [150, 300] },
    { label: "$300–500", range: [300, 500] },
    { label: "$500+", range: [500, max] },
  ];

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="font-display text-xl tabular-nums tracking-tight">
          {formatPrice(lo)} <span className="text-ink-3">–</span> {formatPrice(hi)}
          {hi === max && <span className="text-ink-3">+</span>}
        </p>
        <motion.p key={count} initial={{ opacity: 0.4, y: -3 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-ink-3">
          {count} {count === 1 ? "piece" : "pieces"}
        </motion.p>
      </div>

      <div className="mt-4 flex h-14 items-end gap-[3px]" aria-hidden>
        {bins.map((b, i) => {
          const inside = b.to > lo && b.from < hi;
          return (
            <motion.span
              key={i}
              className={cn("flex-1 rounded-t-[3px] transition-colors duration-300", inside ? "bg-ink" : "bg-ink/12")}
              initial={false}
              animate={{ height: `${b.height}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
            />
          );
        })}
      </div>

      <div
        ref={trackRef}
        className="relative -mt-px h-8 cursor-pointer touch-none select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="absolute inset-x-0 top-0 h-1 rounded-full bg-ink/10" />
        <div className="absolute top-0 h-1 rounded-full bg-gradient-to-r from-ember to-ember-2" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />

        {([0, 1] as const).map((thumb) => {
          const v = value[thumb];
          const lifted = active === thumb || hover === thumb;
          return (
            <div
              key={thumb}
              role="slider"
              tabIndex={0}
              aria-label={thumb === 0 ? "Minimum price" : "Maximum price"}
              aria-valuemin={thumb === 0 ? min : lo + step}
              aria-valuemax={thumb === 0 ? hi - step : max}
              aria-valuenow={v}
              aria-valuetext={formatPrice(v)}
              onKeyDown={onKeyDown(thumb)}
              onPointerEnter={() => setHover(thumb)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(thumb)}
              onBlur={() => setHover(null)}
              className="group absolute top-0.5 -translate-x-1/2 -translate-y-1/2 outline-none"
              style={{ left: `${pct(v)}%`, zIndex: active === thumb ? 3 : 2 }}
            >
              <motion.span
                className="block size-6 rounded-full border-[2.5px] border-ink bg-paper shadow-[0_4px_14px_-4px_rgba(26,23,20,0.45)] group-focus-visible:ring-4 group-focus-visible:ring-ember/35"
                animate={{ scale: active === thumb ? 1.22 : lifted ? 1.1 : 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 28 }}
              />
              <AnimatePresence>
                {lifted && (
                  <motion.span
                    initial={{ opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.9 }}
                    transition={{ duration: 0.18 }}
                    className={cn(
                      "pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-xs font-medium tabular-nums text-paper shadow-lg",
                      // lean each bubble inward so neither is clipped at the track ends
                      thumb === 0 ? "-translate-x-[22%]" : "-translate-x-[78%]",
                    )}
                  >
                    {formatPrice(v)}
                    <span
                      className={cn(
                        "absolute top-full -translate-x-1/2 border-x-4 border-t-4 border-x-transparent border-t-ink",
                        thumb === 0 ? "left-[22%]" : "left-[78%]",
                      )}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <PriceInput label="Min" value={lo} onCommit={(n) => onCommit([Math.min(snap(n), hi - step), hi])} />
        <span className="h-px w-3 bg-ink/25" />
        <PriceInput label="Max" value={hi} onCommit={(n) => onCommit([lo, Math.max(snap(n), lo + step)])} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {presets.map((p) => {
          const on = lo === p.range[0] && hi === p.range[1];
          return (
            <button
              key={p.label}
              type="button"
              aria-pressed={on}
              onClick={() => onCommit(on ? [min, max] : p.range)}
              className={cn("rounded-full border px-2.5 py-1 text-xs transition-colors", on ? "border-ink bg-ink text-paper" : "border-ink/12 hover:border-ink/40")}
            >
              {p.label}
            </button>
          );
        })}
        {!full && (
          <button type="button" onClick={() => onCommit([min, max])} className="px-1.5 text-xs text-ink-3 underline underline-offset-4 hover:text-ink">
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

function PriceInput({ label, value, onCommit }: { label: string; value: number; onCommit: (n: number) => void }) {
  const [draft, setDraft] = React.useState(String(value));
  const [shown, setShown] = React.useState(value);
  if (shown !== value) {
    setShown(value);
    setDraft(String(value));
  }
  const commit = () => {
    const n = Number(draft.replace(/[^\d]/g, ""));
    if (Number.isFinite(n) && draft.trim() !== "") onCommit(n);
    else setDraft(String(value));
  };
  return (
    <label className="flex h-10 items-center gap-1.5 rounded-xl border border-ink/12 bg-surface px-3 text-sm transition-colors focus-within:border-ink">
      <span className="text-[10px] uppercase tracking-wider text-ink-3">{label}</span>
      <span className="text-ink-3">$</span>
      <input
        inputMode="numeric"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
        className="w-full min-w-0 bg-transparent tabular-nums outline-none"
        aria-label={`${label}imum price`}
      />
    </label>
  );
}
