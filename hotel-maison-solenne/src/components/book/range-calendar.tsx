"use client";

import * as React from "react";

import { fromRate, isClosed, MAX_AHEAD_MONTHS, minimumStay, seasonOf } from "@/lib/availability";
import { closedLabel } from "@/lib/site";
import { addDays, cn, isSameDay, parseISODate, startOfDay, toISODate } from "@/lib/utils";

type Props = {
  today: Date;
  checkIn: string | null;
  checkOut: string | null;
  onChange: (range: { checkIn: string | null; checkOut: string | null }) => void;
  /** months shown side by side on wide screens */
  months?: 1 | 2;
  showRates?: boolean;
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function monthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7) cells.push(null);
  return cells;
}

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : String(n));

export function RangeCalendar({ today, checkIn, checkOut, onChange, months = 2, showRates = true }: Props) {
  const start = checkIn ? parseISODate(checkIn) : today;
  const [cursor, setCursor] = React.useState(() => new Date(start.getFullYear(), start.getMonth(), 1));
  const [hover, setHover] = React.useState<Date | null>(null);
  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + MAX_AHEAD_MONTHS, 1);
  const inDate = checkIn ? parseISODate(checkIn) : null;
  const outDate = checkOut ? parseISODate(checkOut) : null;

  const pick = (d: Date) => {
    if (!inDate || outDate || d <= inDate) {
      onChange({ checkIn: toISODate(d), checkOut: null });
      return;
    }
    // a departure can land on a closed or full day (you leave that morning), but every night inside must be free
    for (let x = new Date(inDate); x < d; x = addDays(x, 1)) {
      if (fromRate(x) === null) {
        onChange({ checkIn: toISODate(d), checkOut: null });
        return;
      }
    }
    onChange({ checkIn: toISODate(inDate), checkOut: toISODate(d) });
  };

  const rangeEnd = outDate ?? (inDate && hover && hover > inDate ? hover : null);

  const shown = Array.from({ length: months }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth() + i, 1));
  const canBack = cursor > minMonth;
  const canForward = shown[shown.length - 1] < maxMonth;

  return (
    <div className="select-none">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          disabled={!canBack}
          className="eyebrow p-2 text-ink-2 transition-colors hover:text-ink disabled:opacity-25"
          aria-label="Previous month"
        >
          ←
        </button>
        <p className="eyebrow text-ink-3">{inDate && !outDate ? "Now choose your departure" : "Choose your arrival"}</p>
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          disabled={!canForward}
          className="eyebrow p-2 text-ink-2 transition-colors hover:text-ink disabled:opacity-25"
          aria-label="Next month"
        >
          →
        </button>
      </div>

      <div className={cn("grid gap-8", months === 2 && "md:grid-cols-2")}>
        {shown.map((m, mi) => (
          <div key={m.toISOString()} className={cn(mi === 1 && "hidden md:block")}>
            <p className="font-display mb-3 text-center text-xl">{m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
            <div className="grid grid-cols-7 text-center">
              {WEEKDAYS.map((w) => (
                <span key={w} className="eyebrow pb-2 text-[9.5px] text-ink-3">
                  {w}
                </span>
              ))}
              {monthGrid(m.getFullYear(), m.getMonth()).map((d, i) => {
                if (!d) return <span key={`e${i}`} />;
                const past = d < startOfDay(today);
                const closed = isClosed(d);
                const isIn = inDate && isSameDay(d, inDate);
                const isOut = rangeEnd && isSameDay(d, rangeEnd);
                const within = inDate && rangeEnd && d > inDate && d < rangeEnd;
                // a closed day can still be picked as a departure
                const departurePick = inDate && !outDate && d > inDate;
                const rate = past || closed ? null : fromRate(d);
                const full = !past && !closed && rate === null;
                const disabled = past || ((closed || full) && !departurePick);
                const minStay = minimumStay(d);
                return (
                  <button
                    key={d.toISOString()}
                    type="button"
                    disabled={disabled}
                    onClick={() => pick(d)}
                    onMouseEnter={() => setHover(d)}
                    aria-pressed={!!(isIn || isOut)}
                    title={!past && !closed && minStay > 1 ? `${minStay}-night minimum in ${seasonOf(d).label.toLowerCase()}` : undefined}
                    className={cn(
                      "relative flex h-12 flex-col items-center justify-center text-[14px] tabular transition-colors",
                      within && "bg-brass-3/70",
                      (isIn || isOut) && "bg-ink text-ivory",
                      !isIn && !isOut && !disabled && "hover:bg-stone",
                      disabled && "cursor-not-allowed text-ink-3/40",
                      (closed || full) && !past && "line-through decoration-ink-3/40",
                    )}
                  >
                    {/* read as "Friday 25 December, from €800" */}
                    <span>
                      <span className="sr-only">{d.toLocaleDateString("en-GB", { weekday: "long" })} </span>
                      {d.getDate()}
                      <span className="sr-only">
                        {" "}
                        {d.toLocaleDateString("en-GB", { month: "long" })}
                        {closed ? ", the house is closed" : full ? ", fully booked" : rate && showRates ? ", from €" : ""}
                      </span>
                    </span>
                    {rate !== null && showRates && (
                      <span className={cn("text-[9.5px] leading-none", isIn || isOut ? "text-ivory/70" : "text-ink-3")}>{compact(rate)}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {showRates && <p className="mt-4 text-[12px] text-ink-3">Rates shown are the lowest nightly rate in euros, breakfast included.{closedLabel() && ` The house is closed every year, ${closedLabel()}.`}</p>}
    </div>
  );
}
