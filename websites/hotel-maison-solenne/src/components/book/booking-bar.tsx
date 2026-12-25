"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, Stepper } from "@/components/ui/primitives";
import { validateStay } from "@/lib/availability";
import { partyLimits } from "@/lib/rooms";
import { cn, formatDate, nightsBetween, parseISODate, pluralize, startOfDay } from "@/lib/utils";

import { RangeCalendar } from "./range-calendar";

type Panel = "dates" | "guests" | null;

function stayHref(q: { checkIn: string | null; checkOut: string | null; adults: number; children: number }, room?: string) {
  const p = new URLSearchParams({ adults: String(q.adults), children: String(q.children) });
  if (q.checkIn && q.checkOut) {
    p.set("in", q.checkIn);
    p.set("out", q.checkOut);
  }
  if (room) p.set("room", room);
  return `/book?${p.toString()}`;
}

/** Arrival · departure · guests, as a strip. Opens the calendar and guest picker in place. */
export function BookingBar({ placement = "down", className, room }: { placement?: "up" | "down"; className?: string; room?: string }) {
  const router = useRouter();
  const now = useNow();
  const today = now ? startOfDay(now) : null;
  const [panel, setPanel] = React.useState<Panel>(null);
  const [checkIn, setCheckIn] = React.useState<string | null>(null);
  const [checkOut, setCheckOut] = React.useState<string | null>(null);
  const [adults, setAdults] = React.useState(2);
  const [children, setChildren] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!panel) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  const submit = () => {
    if (!today) return;
    const problem = checkIn && checkOut ? validateStay({ checkIn, checkOut, adults, children }, today) : null;
    if (problem) {
      setError(problem);
      setPanel("dates");
      return;
    }
    // Without dates, the booking page starts at its calendar.
    router.push(stayHref({ checkIn, checkOut, adults, children }, room));
  };

  const most = partyLimits();
  const nights = checkIn && checkOut ? nightsBetween(parseISODate(checkIn), parseISODate(checkOut)) : 0;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div className="grid grid-cols-2 border border-line bg-card/95 text-ink shadow-[0_30px_80px_-40px_rgba(26,25,21,0.5)] backdrop-blur md:grid-cols-[1fr_1fr_1fr_auto]">
        <BarField label="Arrival" value={checkIn ? formatDate(parseISODate(checkIn)) : "Add date"} active={panel === "dates" && !checkOut} onClick={() => setPanel(panel === "dates" ? null : "dates")} />
        <BarField
          label="Departure"
          value={checkOut ? formatDate(parseISODate(checkOut)) : "Add date"}
          note={nights ? pluralize(nights, "night") : undefined}
          active={panel === "dates" && !!checkIn && !checkOut}
          onClick={() => setPanel(panel === "dates" ? null : "dates")}
          className="border-l border-line"
        />
        <BarField
          label="Guests"
          value={`${pluralize(adults, "adult")}${children ? `, ${pluralize(children, "child", "children")}` : ""}`}
          active={panel === "guests"}
          onClick={() => setPanel(panel === "guests" ? null : "guests")}
          className="col-span-2 border-t border-line md:col-span-1 md:border-l md:border-t-0"
        />
        <button type="button" onClick={submit} className={buttonClasses({ variant: "ink", size: "lg", className: "col-span-2 h-auto min-h-14 md:col-span-1 md:px-10" })}>
          Check availability <Arrow />
        </button>
      </div>

      <AnimatePresence>
        {panel && today && (
          <motion.div
            initial={{ opacity: 0, y: placement === "up" ? 10 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: placement === "up" ? 10 : -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "absolute left-0 z-30 w-full border border-line bg-card p-5 text-ink shadow-[0_40px_90px_-40px_rgba(26,25,21,0.55)] sm:p-7",
              placement === "up" ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]",
              panel === "guests" && "md:left-auto md:right-0 md:w-[380px]",
            )}
            data-lenis-prevent
          >
            {panel === "dates" ? (
              <>
                <RangeCalendar
                  today={today}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  onChange={(r) => {
                    setCheckIn(r.checkIn);
                    setCheckOut(r.checkOut);
                    setError(null);
                    if (r.checkIn && r.checkOut) setPanel("guests");
                  }}
                />
                {error && (
                  <p role="alert" className="mt-3 text-[13px] text-danger">
                    {error}
                  </p>
                )}
              </>
            ) : (
              <div className="divide-y divide-line">
                <Stepper label="Adults" value={adults} min={1} max={most.adults} onChange={setAdults} />
                <Stepper label="Children" note="Up to 12 years" value={children} min={0} max={most.children} onChange={setChildren} />
                <p className="pt-4 text-[12.5px] text-ink-3">Travelling with more? Write to us and we&apos;ll look for neighbouring rooms.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BarField({
  label,
  value,
  note,
  active,
  onClick,
  className,
}: {
  label: string;
  value: string;
  note?: string;
  active?: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button type="button" onClick={onClick} aria-expanded={active} className={cn("group relative px-5 py-3.5 text-left transition-colors hover:bg-ivory-2 sm:px-6", className)}>
      <span className="eyebrow block text-[10px] text-ink-3">{label}</span>
      <span className="font-display mt-1 block truncate text-[19px] leading-tight">
        {value}
        {note && <span className="ml-2 font-sans text-[12px] text-ink-3">· {note}</span>}
      </span>
      <span aria-hidden className={cn("absolute inset-x-5 bottom-0 h-px origin-left bg-ink transition-transform duration-500", active ? "scale-x-100" : "scale-x-0")} />
    </button>
  );
}
