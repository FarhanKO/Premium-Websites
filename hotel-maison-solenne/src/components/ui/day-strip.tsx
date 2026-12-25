"use client";

import { addDays, cn, toISODate } from "@/lib/utils";

/** The next few weeks as a row of days; closed days are shown but can't be chosen. */
export function DayStrip({
  today,
  value,
  onChange,
  days = 21,
  closed,
  label,
}: {
  today: Date;
  value: string | null;
  onChange: (iso: string) => void;
  days?: number;
  /** days that can't be chosen */
  closed: (d: Date) => boolean;
  label: string;
}) {
  const list = Array.from({ length: days }, (_, i) => addDays(today, i));
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1" data-lenis-prevent>
      {list.map((d) => {
        const iso = toISODate(d);
        const off = closed(d);
        const on = value === iso;
        return (
          <button
            key={iso}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={off}
            onClick={() => onChange(iso)}
            aria-label={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + (off ? ", closed" : "")}
            className={cn(
              "flex w-16 shrink-0 flex-col items-center border py-3 transition-colors",
              on ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink",
              off && "cursor-not-allowed border-line text-ink-3/40 line-through hover:border-line",
            )}
          >
            <span className="eyebrow text-[9px]">{d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
            <span className="font-display mt-1 text-[22px] leading-none tabular">{d.getDate()}</span>
            <span className={cn("mt-1 text-[10px]", on ? "text-ivory/70" : "text-ink-3")}>{d.toLocaleDateString("en-GB", { month: "short" })}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SlotPicker({ slots, value, onChange, label, taken = [] }: { slots: string[]; value: string | null; onChange: (s: string) => void; label: string; taken?: string[] }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {slots.map((s) => {
        const off = taken.includes(s);
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={value === s}
            disabled={off}
            onClick={() => onChange(s)}
            className={cn(
              "min-w-[4.5rem] border px-3 py-2.5 text-[14px] tabular transition-colors",
              value === s ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink",
              off && "cursor-not-allowed text-ink-3/40 line-through hover:border-line",
            )}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}
