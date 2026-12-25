"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Loader2, Users } from "lucide-react";

import { useClientValue, useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Chip, Field, Input, Textarea } from "@/components/ui/primitives";
import { AppleSwitch } from "@/components/unlumen-ui/apple-switch";
import { ApiError, messageOf } from "@/lib/api";
import { book } from "@/lib/book";
import { areaName, areas, dietaryNeeds, getDayStatus, getSlots, occasions, type AreaId } from "@/lib/reservations";
import { sessionsOn, site } from "@/lib/site";
import { useUI } from "@/lib/store";
import { addDays, cn, digitsOnly, EMAIL_RE, formatLongDate, formatTime, parseISODate, pluralize, startOfDay, toISODate } from "@/lib/utils";

import { BookingCalendar } from "./calendar";
import { WaitlistForm } from "./waitlist-form";

const steps = ["Your table", "Your details", "Confirmed"];

/** The first area this group can book on a day, or any area that seats them. */
const areaFor = (party: number, date: Date | null, now: Date) => {
  const fits = areas.filter((a) => a.maxParty >= party);
  return fits.find((a) => date && getSlots(date, a.id, now).some((s) => s.seatsLeft >= party)) ?? fits[0];
};

/** Party, date and time from the URL, falling back to 2 guests on the next day with free tables. */
function readPrefill(search: string | null, now: Date | null) {
  const params = new URLSearchParams(search ?? "");
  const p = Number(params.get("party"));
  const party = p >= 1 && p <= 20 ? p : 2;
  const t = params.get("time");
  const time = t && /^\d{2}:\d{2}$/.test(t) ? t : null;
  if (!now) return { party, date: null, time };
  const d = params.get("date");
  const parsed = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? parseISODate(d) : null;
  const status = parsed ? getDayStatus(parsed, now) : null;
  if (parsed && status !== "past" && status !== "closed" && status !== "beyond") return { party, date: parsed, time };
  // first day that still has a free table (today may be past its last seating)
  for (let i = 0; i < 14; i++) {
    const day = startOfDay(addDays(now, i));
    const free = getDayStatus(day, now, Math.min(party, site.maxOnlineParty));
    if (free === "open" || free === "limited") return { party, date: day, time };
  }
  return { party, date: null, time };
}

export function ReserveFlow() {
  const now = useNow();
  const toast = useUI((s) => s.toast);
  const router = useRouter();

  const [step, setStep] = React.useState(0);
  // Prefill from the homepage quick-book bar (?party=2&date=2026-11-02&time=19:00).
  const search = useClientValue(() => window.location.search);
  const prefill = React.useMemo(() => readPrefill(search, now), [search, now]);
  const [pickedParty, setParty] = React.useState<number | null>(null);
  const [pickedDate, setDate] = React.useState<Date | null>(null);
  const [pickedArea, setArea] = React.useState<AreaId | null>(null);
  const [pickedTime, setTime] = React.useState<string | null>(null);
  const party = pickedParty ?? prefill.party;
  const date = pickedDate ?? prefill.date;
  const time = pickedTime ?? prefill.time;
  const [details, setDetails] = React.useState({ name: "", email: "", phone: "", notes: "" });
  const [occasion, setOccasion] = React.useState<string | null>(null);
  const [dietary, setDietary] = React.useState<string[]>([]);
  const [newsletter, setNewsletter] = React.useState(false);
  const [attempted, setAttempted] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [problem, setProblem] = React.useState("");

  const largeParty = party > site.maxOnlineParty;
  // Fall back to an area with room if the group doesn't fit the chosen one.
  const picked = areas.find((a) => a.id === pickedArea && a.maxParty >= party);
  const areaInfo = now ? (picked ?? areaFor(largeParty ? 1 : party, date, now)) : undefined;
  const area = areaInfo?.id ?? "";
  const slots = now && date && !largeParty ? getSlots(date, area, now) : [];
  const chosen = slots.find((s) => s.time === time && s.seatsLeft >= party);
  const services = Array.from(new Set(slots.map((s) => s.service)));

  const toDetails = () => {
    if (!chosen) {
      toast({ title: "Pick a time first", description: "Tap one of the available times." });
      return;
    }
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (details.name.trim().length < 2) errs.name = "The name for the booking.";
    if (!EMAIL_RE.test(details.email)) errs.email = "We'll send your confirmation here.";
    if (digitsOnly(details.phone).length < 7) errs.phone = "In case we need to reach you on the day.";
    return errs;
  };
  const errors = attempted ? validate() : {};

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setAttempted(true);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setSaving(true);
    setProblem("");
    try {
      await book("table", { ...details, party, area, date: toISODate(date!), time: chosen?.time, occasion, dietary, news: newsletter });
    } catch (err) {
      setSaving(false);
      setProblem(messageOf(err));
      // Someone else took it: show the times that are left now.
      if (err instanceof ApiError && ["time", "date", "area", "party"].includes(err.field ?? "")) {
        setTime(null);
        setStep(0);
        router.refresh();
      }
    }
  };

  if (!now) return <div className="h-[70vh]" aria-busy="true" />;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-28 sm:px-8 lg:px-12">
      {/* progress */}
      <ol className="mb-10 flex items-center gap-3 text-sm" aria-label="Booking steps">
        {steps.map((label, i) => (
          <li key={label} className="flex items-center gap-3">
            <span
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1.5 font-semibold transition-colors",
                i === step ? "bg-ink text-paper" : i < step ? "text-tomato" : "text-ink-3",
              )}
              aria-current={i === step ? "step" : undefined}
            >
              <span className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
              <span className={cn(i !== step && "hidden sm:inline")}>{label}</span>
            </span>
            {i < steps.length - 1 && <span className="h-px w-6 bg-line sm:w-12" />}
          </li>
        ))}
      </ol>

      {problem && (
        <p role="alert" className="mb-8 rounded-2xl bg-tomato-3/60 px-5 py-4">
          {problem}
        </p>
      )}

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="table" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-8">
              <section>
                <h2 className="mb-3 text-lg font-semibold">How many of you?</h2>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: site.maxOnlineParty }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={party === n}
                      onClick={() => setParty(n)}
                      className={cn(
                        "grid size-12 place-items-center rounded-2xl border-[1.5px] text-lg font-semibold tabular-nums transition-colors",
                        party === n ? "border-tomato bg-tomato text-card" : "border-line bg-card hover:border-ink/30",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-pressed={largeParty}
                    onClick={() => setParty(site.maxOnlineParty + 1)}
                    className={cn(
                      "h-12 rounded-2xl border-[1.5px] px-4 font-semibold transition-colors",
                      largeParty ? "border-tomato bg-tomato text-card" : "border-line bg-card hover:border-ink/30",
                    )}
                  >
                    {site.maxOnlineParty + 1}+
                  </button>
                </div>
              </section>

              {largeParty ? (
                <div className="rounded-[22px] bg-saffron-3/60 p-6">
                  <p className="font-serif text-3xl italic">A big table — lovely.</p>
                  <p className="mt-2 max-w-lg text-ink-2">
                    For a group this size we set a family-style menu and find you a room. Tell us the date and we&apos;ll get back to you with options.
                  </p>
                  <Link href="/events/#enquire" className={buttonClasses({ className: "mt-5" })}>
                    Send a group enquiry <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <>
                  <div className="grid gap-8 xl:grid-cols-2">
                    <section>
                      <h2 className="mb-3 text-lg font-semibold">Which day?</h2>
                      {/* starts again on the right month when the day comes from the link */}
                      <BookingCalendar key={date ? `${date.getFullYear()}-${date.getMonth()}` : "none"} value={date} onChange={setDate} today={now} party={party} />
                    </section>
                    <section>
                      <h2 className="mb-3 text-lg font-semibold">Where would you like to sit?</h2>
                      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                        {areas.map((a) => {
                          const tooBig = party > a.maxParty;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              disabled={tooBig}
                              aria-pressed={area === a.id}
                              onClick={() => setArea(a.id)}
                              className={cn(
                                "flex items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 py-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                                area === a.id ? "border-ink bg-card" : "border-line hover:border-ink/30",
                              )}
                            >
                              <span>
                                <span className="block font-semibold">{a.name}</span>
                                <span className="block text-sm text-ink-3">{a.blurb}</span>
                              </span>
                              <span className="flex items-center gap-1 text-xs text-ink-3">
                                <Users size={13} /> up to {a.maxParty}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  </div>

                  <section>
                    <h2 className="mb-1 text-lg font-semibold">What time?</h2>
                    <p className="mb-4 text-sm text-ink-3">{date ? `${formatLongDate(date)} · ${areaName(area)} · ${pluralize(party, "guest")}` : "Choose a day first."}</p>
                    {date && slots.length === 0 && (
                      <p className="rounded-2xl bg-paper-2/70 px-4 py-6 text-center text-ink-2">
                        {areaInfo && !sessionsOn(date).some((s) => areaInfo.services.includes(s.service)) ? `${areaInfo.name} isn't open that day.` : "No times left that day."} Try another day or area.
                      </p>
                    )}
                    {date && slots.length > 0 && slots.every((s) => s.seatsLeft < party) && <WaitlistForm key={toISODate(date) + party} date={date} party={party} />}
                    <div className="space-y-5">
                      {services.map((svc) => (
                        <div key={svc}>
                          <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">{svc}</p>
                          <div className="flex flex-wrap gap-2">
                            {slots
                              .filter((s) => s.service === svc)
                              .map((s) => {
                                const full = s.seatsLeft < party;
                                const on = time === s.time && !full;
                                return (
                                  <button
                                    key={s.time}
                                    type="button"
                                    disabled={full}
                                    aria-pressed={on}
                                    onClick={() => setTime(s.time)}
                                    className={cn(
                                      "relative h-12 min-w-[84px] rounded-2xl border-[1.5px] px-3 text-sm font-semibold tabular-nums transition-colors",
                                      full && "cursor-not-allowed border-dashed border-line text-ink-3/60 line-through",
                                      !full && !on && "border-line bg-card hover:border-ink/30",
                                      on && "border-tomato bg-tomato text-card",
                                    )}
                                  >
                                    {formatTime(s.time)}
                                    {!full && s.seatsLeft < party * 2 && (
                                      <span className={cn("absolute -top-2 right-2 rounded-full px-1.5 text-[10px] font-semibold", on ? "bg-card text-tomato" : "bg-saffron text-ink")}>Last one</span>
                                    )}
                                  </button>
                                );
                              })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>

            <SummaryCard party={party} date={date} time={chosen?.time ?? null} area={area} largeParty={largeParty}>
              {!largeParty && (
                <button type="button" onClick={toDetails} disabled={!chosen} className={buttonClasses({ size: "lg", className: "mt-6 w-full" })}>
                  Continue <ArrowRight size={17} />
                </button>
              )}
            </SummaryCard>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="details" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <form onSubmit={confirm} noValidate className="space-y-8 rounded-[26px] border border-line bg-card p-5 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" htmlFor="r-name" error={errors.name} className="sm:col-span-2">
                  <Input id="r-name" autoComplete="name" value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} aria-invalid={!!errors.name} />
                </Field>
                <Field label="Email" htmlFor="r-email" error={errors.email}>
                  <Input id="r-email" type="email" autoComplete="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} aria-invalid={!!errors.email} />
                </Field>
                <Field label="Mobile" htmlFor="r-phone" error={errors.phone}>
                  <Input id="r-phone" type="tel" autoComplete="tel" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} aria-invalid={!!errors.phone} />
                </Field>
              </div>

              <fieldset>
                <legend className="mb-3 text-sm font-medium text-ink-2">Celebrating something?</legend>
                <div className="flex flex-wrap gap-2">
                  {occasions.map((o) => (
                    <Chip key={o} selected={occasion === o} onClick={() => setOccasion(occasion === o ? null : o)}>
                      {o}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-3 text-sm font-medium text-ink-2">Dietary needs at the table</legend>
                <div className="flex flex-wrap gap-2">
                  {dietaryNeeds.map((d) => (
                    <Chip key={d} selected={dietary.includes(d)} onClick={() => setDietary((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))}>
                      {d}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <Field label="Anything else?" htmlFor="r-notes" hint="High chair, wheelchair access, a surprise we should know about…">
                <Textarea id="r-notes" value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} maxLength={400} />
              </Field>

              <AppleSwitch tone="tomato" size="sm" checked={newsletter} onCheckedChange={setNewsletter} label="Send me the monthly letter" description="New dishes, events and the odd recipe." />

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={() => setStep(0)} className={buttonClasses({ variant: "ghost" })}>
                  <ArrowLeft size={16} /> Change table
                </button>
                <button type="submit" disabled={saving} className={buttonClasses({ size: "lg" })}>
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Holding your table…
                    </>
                  ) : (
                    "Confirm booking"
                  )}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-ink-3">
                We hold tables for 15 minutes. If plans change, you can cancel online until 2 pm on the day. By booking you agree to our{" "}
                <Link href="/terms/" className="underline underline-offset-4">booking terms</Link> and{" "}
                <Link href="/privacy/" className="underline underline-offset-4">privacy policy</Link>.
              </p>
            </form>
            <SummaryCard party={party} date={date} time={chosen?.time ?? null} area={area} largeParty={false} />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

function SummaryCard({
  party,
  date,
  time,
  area,
  largeParty,
  children,
}: {
  party: number;
  date: Date | null;
  time: string | null;
  area: AreaId;
  largeParty: boolean;
  children?: React.ReactNode;
}) {
  const rows = [
    { label: "Guests", value: largeParty ? `${site.maxOnlineParty + 1} or more` : pluralize(party, "guest") },
    { label: "Date", value: date ? formatLongDate(date) : "—" },
    { label: "Time", value: time ? formatTime(time) : "—" },
    { label: "Seating", value: areaName(area) },
  ];
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="linen overflow-hidden rounded-[26px] border border-line">
        <div className="bg-tomato px-6 py-5 text-card">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-card">Your table</p>
          <p className="mt-1 font-condensed text-4xl font-extrabold uppercase leading-none">{time && date ? `${formatTime(time)}` : "Not yet chosen"}</p>
        </div>
        <dl className="divide-y divide-line px-6 py-2">
          {rows.map((r) => (
            <div key={r.label} className="flex justify-between gap-4 py-3 text-[15px]">
              <dt className="text-ink-3">{r.label}</dt>
              <dd className="text-right font-medium">{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="px-6 pb-6">
          {children}
          <p className="mt-4 text-xs leading-relaxed text-ink-3">Free cancellation until 2 pm on the day. Tables are booked for two hours.</p>
        </div>
      </div>
    </aside>
  );
}
