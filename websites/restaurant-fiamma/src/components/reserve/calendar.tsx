"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { bookingWindowDays, getDayStatus, type DayStatus } from "@/lib/reservations";
import { closedDays } from "@/lib/site";
import { addDays, cn, isSameDay, startOfDay, toISODate } from "@/lib/utils";

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const statusLabel: Record<DayStatus, string> = {
  past: "in the past",
  closed: "closed",
  full: "fully booked",
  limited: "few tables left",
  open: "available",
  beyond: "not open for booking yet",
};

export function BookingCalendar({ value, onChange, today, party }: { value: Date | null; onChange: (d: Date) => void; today: Date; party: number }) {
  const [month, setMonth] = React.useState(() => {
    const base = value ?? today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const lastBookable = addDays(startOfDay(today), bookingWindowDays);
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= lastBookable;

  return (
    <div className="rounded-[22px] border border-line bg-paper p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-semibold">{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            disabled={!canPrev}
            className="grid size-9 place-items-center rounded-full hover:bg-ink/5 disabled:opacity-30"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            disabled={!canNext}
            className="grid size-9 place-items-center rounded-full hover:bg-ink/5 disabled:opacity-30"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label="Choose a date">
        {WEEK.map((d) => (
          <div key={d} className="pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3" aria-hidden>
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={`blank-${i}`} />;
          const status = getDayStatus(d, today, party);
          const disabled = status === "past" || status === "closed" || status === "beyond";
          const selected = value && isSameDay(d, value);
          const isToday = isSameDay(d, today);
          return (
            <button
              key={toISODate(d)}
              type="button"
              disabled={disabled}
              onClick={() => onChange(d)}
              aria-pressed={!!selected}
              aria-label={`${d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}, ${statusLabel[status]}`}
              className={cn(
                "relative flex aspect-square flex-col items-center justify-center rounded-xl text-[15px] font-medium tabular-nums transition-colors",
                disabled && "cursor-not-allowed text-ink-3/50",
                status === "closed" && "line-through decoration-ink-3/40",
                !disabled && !selected && "hover:bg-card",
                status === "full" && !selected && "text-ink-3",
                selected && "bg-tomato text-card",
                isToday && !selected && "ring-1 ring-ink/25",
              )}
            >
              {d.getDate()}
              {!disabled && (
                <span
                  className={cn(
                    "absolute bottom-1.5 h-1 w-1 rounded-full",
                    status === "open" && (selected ? "bg-card" : "bg-basil-2"),
                    status === "limited" && (selected ? "bg-card" : "bg-saffron"),
                    status === "full" && (selected ? "bg-card/70" : "bg-ink-3/50"),
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-3">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-basil-2" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-saffron" /> Filling up
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-ink-3/50" /> Waitlist only
        </span>
        {closedDays() && <span>Closed {closedDays()}</span>}
      </div>
    </div>
  );
}
