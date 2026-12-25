"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

import { PaymentPicker, taka } from "@/components/shared/payment-methods";
import { getLenis, useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, SelectField, Stepper, TextArea, TextField } from "@/components/ui/primitives";
import { ApiError, messageOf } from "@/lib/api";
import { checkRoom, extraQty, priceStay, quoteStay, stayNights, validateStay, type StayQuery } from "@/lib/availability";
import { book } from "@/lib/book";
import { arrivalTimes, occasions, titles } from "@/lib/bookings";
import { extras, getRatePlan, getRoom, partyLimits, policyText, ratePlans, rooms, type Extra } from "@/lib/rooms";
import { phoneHref, site } from "@/lib/site";
import { cn, digitsOnly, EMAIL_RE, formatLongDate, formatPrice, parseISODate, pluralize, startOfDay } from "@/lib/utils";

import type { PayInfo } from "../reservation/parts";
import { RangeCalendar } from "./range-calendar";
import { StaySummary } from "./stay-summary";

type Step = "stay" | "room" | "extras" | "guest" | "pay";

type Guest = { title: string; first: string; last: string; email: string; phone: string; country: string; arrival: string; occasion: string; requests: string };

const emptyGuest: Guest = { title: "", first: "", last: "", email: "", phone: "", country: "", arrival: "15:00", occasion: "", requests: "" };

const STEPS: { id: Step; label: string }[] = [
  { id: "stay", label: "Dates" },
  { id: "room", label: "Room & rate" },
  { id: "extras", label: "Enhance" },
  { id: "guest", label: "Details" },
  { id: "pay", label: "Payment" },
];

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function partyFromParams(p: URLSearchParams) {
  const most = partyLimits();
  return { adults: Math.min(most.adults, Math.max(1, Math.floor(Number(p.get("adults"))) || 2)), children: Math.min(most.children, Math.max(0, Math.floor(Number(p.get("children"))) || 0)) };
}

function queryFromParams(p: URLSearchParams): StayQuery | null {
  const checkIn = p.get("in") ?? "";
  const checkOut = p.get("out") ?? "";
  if (!ISO.test(checkIn) || !ISO.test(checkOut)) return null;
  return { checkIn, checkOut, ...partyFromParams(p) };
}

const ease = [0.16, 1, 0.3, 1] as const;

export function BookingFlow({ methods, bdtRate }: PayInfo) {
  const params = useSearchParams();
  const router = useRouter();
  const now = useNow();
  const today = now ? startOfDay(now) : null;
  const top = React.useRef<HTMLDivElement>(null);

  const [query, setQuery] = React.useState<StayQuery | null>(() => queryFromParams(params));
  const [draftIn, setDraftIn] = React.useState<string | null>(query?.checkIn ?? null);
  const [draftOut, setDraftOut] = React.useState<string | null>(query?.checkOut ?? null);
  const [adults, setAdults] = React.useState(() => partyFromParams(params).adults);
  const [children, setChildren] = React.useState(() => partyFromParams(params).children);
  const [step, setStep] = React.useState<Step>(() => (query ? "room" : "stay"));
  const [roomSlug, setRoomSlug] = React.useState<string | null>(null);
  const [planId, setPlanId] = React.useState(() => getRatePlan(params.get("plan") ?? "")?.id ?? ratePlans[0]?.id ?? "");
  const [extraIds, setExtraIds] = React.useState<string[]>([]);
  const [guest, setGuest] = React.useState<Guest>(emptyGuest);
  const [guestErrors, setGuestErrors] = React.useState<Partial<Record<keyof Guest, string>>>({});
  const [pay, setPay] = React.useState<"online" | "hotel">("online");
  const [provider, setProvider] = React.useState(methods[0]?.id ?? "");
  const [news, setNews] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  const [agreed, setAgreed] = React.useState(false);
  const [agreeErr, setAgreeErr] = React.useState(false);
  const [stayErr, setStayErr] = React.useState<string | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const preferred = params.get("room");

  const room = roomSlug ? getRoom(roomSlug) : null;
  const quote = query && roomSlug ? quoteStay(query, roomSlug, planId, extraIds) : null;
  // dates in the link may be stale (in the past, or now closed); send the guest back to the calendar
  const mayPayLater = Boolean(quote?.plan.refundable && quote.plan.payAtHotel);
  const payNow = !mayPayLater || pay === "online";
  const most = partyLimits();
  const urlProblem = query && today ? validateStay(query, today) : null;

  const go = (s: Step) => {
    setStep(s);
    requestAnimationFrame(() => {
      const el = top.current;
      if (!el) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(el, { offset: -110, duration: 1.1 });
      else el.scrollIntoView({ behavior: "smooth" });
    });
  };

  const submitStay = () => {
    if (!today) return;
    const q = { checkIn: draftIn ?? "", checkOut: draftOut ?? "", adults, children };
    const problem = validateStay(q, today);
    if (problem) {
      setStayErr(problem);
      return;
    }
    setStayErr(null);
    setProblem("");
    setQuery(q);
    setRoomSlug(null);
    go("room");
  };

  const submitGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Partial<Record<keyof Guest, string>> = {};
    if (!guest.first.trim()) errs.first = "Your first name, please.";
    if (!guest.last.trim()) errs.last = "Your family name, please.";
    if (!EMAIL_RE.test(guest.email.trim())) errs.email = "A valid email, so we can confirm.";
    if (digitsOnly(guest.phone).length < 7) errs.phone = "A number where the concierge can reach you.";
    setGuestErrors(errs);
    if (Object.keys(errs).length === 0) go("pay");
  };

  const submitPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setAgreeErr(!agreed);
    if (!agreed || !query || !quote || processing) return;
    setProcessing(true);
    setProblem("");
    const { first, last, ...rest } = guest;
    try {
      await book("stay", { ...rest, name: `${first.trim()} ${last.trim()}`, ...query, room: roomSlug, plan: planId, extras: extraIds, total: quote.total, terms: agreed, news, pay: payNow ? "online" : "hotel", provider });
    } catch (err) {
      setProcessing(false);
      setProblem(messageOf(err));
      // Fetch the latest rates and free rooms, in case they're what changed.
      router.refresh();
      if (err instanceof ApiError && (err.field === "room" || err.field === "plan")) go("room");
      if (err instanceof ApiError && err.field === "dates") go("stay");
    }
  };

  if (!today) {
    return <div className="min-h-[60vh]" aria-busy="true" />;
  }

  const activeIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div ref={top} className="mx-auto max-w-[1360px] px-5 pb-28 pt-[calc(var(--header-h)+3rem)] sm:px-8 lg:px-12">
      <p className="eyebrow text-ink-3">Reservations · {site.name}</p>
          <h1 className="font-display mt-4 text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.98]">
            {step === "stay" && "When will you arrive?"}
            {step === "room" && "Choose your room"}
            {step === "extras" && <>A few <em>small luxuries</em></>}
            {step === "guest" && "Who is staying"}
            {step === "pay" && "Check and confirm"}
          </h1>
          <ol className="mt-10 grid grid-cols-5 border-t border-line" aria-label="Booking steps">
            {STEPS.map((s, i) => {
              const reachable = i < activeIndex;
              return (
                <li key={s.id} className="relative">
                  <span aria-hidden className={cn("absolute inset-x-0 top-[-1px] h-px origin-left bg-ink transition-transform duration-700", i <= activeIndex ? "scale-x-100" : "scale-x-0")} />
                  <button
                    type="button"
                    disabled={!reachable}
                    onClick={() => go(s.id)}
                    aria-current={s.id === step ? "step" : undefined}
                    className={cn("eyebrow w-full pt-4 text-left text-[10px] transition-colors", i === activeIndex ? "text-ink" : reachable ? "text-ink-2 hover:text-ink" : "text-ink-3/60")}
                  >
                    <span className="font-display mr-2 text-[13px] normal-case italic tracking-normal">{i + 1}</span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>

      <div className={"mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]"}>
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease }}>
              {step === "stay" && (
                <div>
                  <div className="border border-line bg-card p-5 sm:p-8">
                    <RangeCalendar
                      today={today}
                      checkIn={draftIn}
                      checkOut={draftOut}
                      onChange={(r) => {
                        setDraftIn(r.checkIn);
                        setDraftOut(r.checkOut);
                        setStayErr(null);
                      }}
                    />
                  </div>
                  <div className="mt-8 grid gap-2 border-y border-line sm:grid-cols-2 sm:gap-10">
                    <Stepper label="Adults" value={adults} min={1} max={most.adults} onChange={setAdults} />
                    <Stepper label="Children" note="Up to 12 years, cots on request" value={children} min={0} max={most.children} onChange={setChildren} />
                  </div>
                  {(stayErr || problem || urlProblem) && (
                    <p role="alert" className="mt-5 text-[14px] text-danger">
                      {stayErr ?? (problem || urlProblem)}
                    </p>
                  )}
                  <button type="button" onClick={submitStay} className={buttonClasses({ size: "lg", className: "mt-8" })}>
                    See rooms & rates <Arrow />
                  </button>
                </div>
              )}

              {step === "room" && query && (
                <RoomStep
                  query={query}
                  planId={planId}
                  preferred={preferred}
                  problem={urlProblem}
                  notice={problem}
                  onEditDates={() => go("stay")}
                  onChoose={(slug, plan) => {
                    setProblem("");
                    setRoomSlug(slug);
                    setPlanId(plan);
                    go("extras");
                  }}
                />
              )}

              {step === "extras" && query && room && (
                <div>
                  {(["Arrival", "In your room", "During your stay"] as Extra["group"][]).map((group) => (
                    <fieldset key={group} className="mb-10">
                      <legend className="eyebrow mb-4 text-ink-3">{group}</legend>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {extras
                          .filter((x) => x.group === group)
                          .map((x) => {
                            const on = extraIds.includes(x.id);
                            const nights = stayNights(query).length;
                            const qty = extraQty(x, nights, query.adults + query.children);
                            return (
                              <label
                                key={x.id}
                                className={cn("group relative flex cursor-pointer gap-4 border p-5 transition-colors", on ? "border-ink bg-card" : "border-line hover:border-line-2")}
                              >
                                <input
                                  type="checkbox"
                                  className="peer sr-only"
                                  checked={on}
                                  onChange={() => setExtraIds((ids) => (ids.includes(x.id) ? ids.filter((i) => i !== x.id) : [...ids, x.id]))}
                                />
                                <span aria-hidden className={cn("mt-1 grid size-4 shrink-0 place-items-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brass", on ? "border-ink bg-ink" : "border-line-2")}>
                                  {on && (
                                    <svg viewBox="0 0 10 8" className="w-2.5 text-ivory">
                                      <path d="M1 4l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                                    </svg>
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="font-display block text-[20px] leading-tight">{x.name}</span>
                                  <span className="mt-1 block text-[13.5px] text-ink-2">{x.detail}</span>
                                </span>
                                <span className="shrink-0 text-right text-[14px] tabular">
                                  {formatPrice(x.price * qty)}
                                  {qty > 1 && <span className="block text-[11.5px] text-ink-3">{qty} × {formatPrice(x.price)}</span>}
                                </span>
                              </label>
                            );
                          })}
                      </div>
                    </fieldset>
                  ))}
                  <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={() => go("guest")} className={buttonClasses({ size: "lg" })}>
                      {extraIds.length ? "Continue" : "Continue without"} <Arrow />
                    </button>
                    <button type="button" onClick={() => go("room")} className={buttonClasses({ variant: "outline", size: "lg" })}>
                      Back
                    </button>
                  </div>
                </div>
              )}

              {step === "guest" && (
                <form onSubmit={submitGuest} noValidate>
                  <div className="grid gap-8 sm:grid-cols-[140px_1fr_1fr]">
                    <SelectField id="g-title" label="Title" value={guest.title} onChange={(e) => setGuest({ ...guest, title: e.target.value })} options={titles.map((v) => ({ value: v, label: v || "—" }))} optional />
                    <TextField id="g-first" label="First name" autoComplete="given-name" value={guest.first} onChange={(e) => setGuest({ ...guest, first: e.target.value })} error={guestErrors.first} />
                    <TextField id="g-last" label="Family name" autoComplete="family-name" value={guest.last} onChange={(e) => setGuest({ ...guest, last: e.target.value })} error={guestErrors.last} />
                  </div>
                  <div className="mt-8 grid gap-8 sm:grid-cols-2">
                    <TextField id="g-email" type="email" label="Email" autoComplete="email" value={guest.email} onChange={(e) => setGuest({ ...guest, email: e.target.value })} error={guestErrors.email} />
                    <TextField id="g-phone" type="tel" label="Telephone" autoComplete="tel" value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} error={guestErrors.phone} />
                    <SelectField
                      id="g-country"
                      label="Country of residence"
                      value={guest.country}
                      onChange={(e) => setGuest({ ...guest, country: e.target.value })}
                      options={["France", "United Kingdom", "United States", "Italy", "Germany", "Switzerland", "Spain", "Belgium", "Netherlands", "United Arab Emirates", "Bangladesh", "India", "Japan", "Other"]}
                    />
                    <SelectField
                      id="g-arrival"
                      label="Expected arrival"
                      value={guest.arrival}
                      onChange={(e) => setGuest({ ...guest, arrival: e.target.value })}
                      options={arrivalTimes}
                    />
                    <SelectField
                      id="g-occasion"
                      label="Celebrating something?"
                      value={guest.occasion}
                      onChange={(e) => setGuest({ ...guest, occasion: e.target.value })}
                      options={occasions.map((v) => ({ value: v, label: v || "Nothing in particular" }))}
                      optional
                    />
                  </div>
                  <TextArea
                    id="g-requests"
                    label="Anything we should prepare?"
                    optional
                    className="mt-8"
                    maxLength={1000}
                    placeholder="Allergies, a feather-free room, a table for your first evening…"
                    value={guest.requests}
                    onChange={(e) => setGuest({ ...guest, requests: e.target.value })}
                  />
                  <div className="mt-10 flex flex-wrap gap-3">
                    <button type="submit" className={buttonClasses({ size: "lg" })}>
                      Continue <Arrow />
                    </button>
                    <button type="button" onClick={() => go("extras")} className={buttonClasses({ variant: "outline", size: "lg" })}>
                      Back
                    </button>
                  </div>
                </form>
              )}

              {step === "pay" && quote && (
                <form onSubmit={submitPay} noValidate>
                  <div className="border border-line bg-card p-6 sm:p-8">
                    {mayPayLater && (
                      <fieldset className="mb-6 grid gap-3 border-b border-line pb-6 sm:grid-cols-2">
                        <legend className="eyebrow mb-4 text-ink-3">When would you like to pay?</legend>
                        {([["online", "Now", "Everything settled before you arrive."], ["hotel", "At the hotel", "Nothing to pay today."]] as const).map(([value, label, hint]) => (
                          <label key={value} className="flex cursor-pointer items-start gap-3 border border-line p-4 has-checked:border-ink">
                            <input type="radio" name="when" value={value} checked={pay === value} onChange={() => setPay(value)} className="mt-1 size-4 accent-[#1a1915]" />
                            <span>
                              <span className="font-display block text-[19px] leading-tight">{label}</span>
                              <span className="text-[13px] text-ink-3">{hint}</span>
                            </span>
                          </label>
                        ))}
                      </fieldset>
                    )}
                    {payNow ? (
                      <>
                        <p className="eyebrow mb-4 text-ink-3">How would you like to pay?</p>
                        <PaymentPicker methods={methods} value={provider} onChange={setProvider} takaTotal={taka(quote.total, bdtRate)} />
                      </>
                    ) : (
                      <p className="text-[14.5px] text-ink-2">You&apos;ll pay {formatPrice(quote.total, { cents: quote.total % 1 !== 0 })} at the hotel.</p>
                    )}
                  </div>
                  <div className="mt-8 border-l border-brass pl-5 text-[14px] leading-relaxed text-ink-2">
                    <p className="eyebrow mb-2 text-ink">{quote.plan.name} · cancellation</p>
                    <p>{policyText(quote.plan)}</p>
                    <p className="mt-2">Check-in from {site.checkIn}; departure by {site.checkOut}. Tourist tax is charged per adult, per night.</p>
                  </div>
                  <label className="mt-8 flex cursor-pointer items-start gap-3 text-[14px] text-ink-2">
                    <input type="checkbox" checked={agreed} onChange={(e) => {
                        setAgreed(e.target.checked);
                        setAgreeErr(false);
                      }} className="mt-1 size-4 accent-[#1a1915]" aria-invalid={agreeErr} />
                    <span>
                      I accept the rate conditions above and the{" "}
                      <Link href="/terms" target="_blank" className="underline underline-offset-4">
                        terms of stay
                      </Link>
                      .
                    </span>
                  </label>
                  {agreeErr && (
                    <p role="alert" className="mt-2 text-[13px] text-danger">
                      Please accept the conditions to continue.
                    </p>
                  )}
                  <label className="mt-4 flex cursor-pointer items-start gap-3 text-[14px] text-ink-2">
                    <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} className="mt-1 size-4 accent-[#1a1915]" />
                    <span>Send me the newsletter. Optional, and you can leave at any time.</span>
                  </label>
                  {problem && (
                    <p role="alert" className="mt-6 text-[14px] text-danger">
                      {problem}
                    </p>
                  )}
                  <div className="mt-10 flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={processing} className={buttonClasses({ size: "lg", className: "min-w-[280px]" })}>
                      {processing ? (
                        <span className="flex items-center gap-3">
                          <span aria-hidden className="size-3 animate-spin rounded-full border border-ivory/40 border-t-ivory" /> Confirming with the house
                        </span>
                      ) : (
                        <>
                          {payNow ? `Pay ${formatPrice(quote.total, { cents: quote.total % 1 !== 0 })}` : "Confirm reservation"} <Arrow />
                        </>
                      )}
                    </button>
                    <button type="button" disabled={processing} onClick={() => go("guest")} className={buttonClasses({ variant: "outline", size: "lg" })}>
                      Back
                    </button>
                  </div>
                </form>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

          <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
            <StaySummary query={step === "stay" ? null : query} room={room} quote={quote} />
            <p className="mt-5 text-[13px] leading-relaxed text-ink-3">
              Prefer to speak to someone? Our reservations team answers {site.phoneHours} on{" "}
              <a className="link-line text-ink" href={phoneHref()}>
                {site.phone}
              </a>
              .
            </p>
          </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ rooms */

function RoomStep({
  query,
  planId,
  preferred,
  problem,
  notice,
  onEditDates,
  onChoose,
}: {
  query: StayQuery;
  planId: string;
  preferred: string | null;
  problem: string | null;
  /** why an earlier choice couldn't be booked */
  notice: string;
  onEditDates: () => void;
  onChoose: (slug: string, plan: string) => void;
}) {
  if (problem) {
    return (
      <div className="border border-line bg-card p-8">
        <p className="font-display text-2xl">These dates need another look.</p>
        <p className="mt-3 text-[15px] text-ink-2">{problem}</p>
        <button type="button" onClick={onEditDates} className={buttonClasses({ className: "mt-6" })}>
          Choose new dates <Arrow />
        </button>
      </div>
    );
  }

  const list = rooms
    .map((r) => checkRoom(r, query))
    .sort((a, b) => Number(b.room.slug === preferred) - Number(a.room.slug === preferred) || Number(b.available) - Number(a.available));
  const nights = stayNights(query).length;

  return (
    <div>
      {notice && (
        <p role="alert" className="mb-6 text-[14px] text-danger">
          {notice}
        </p>
      )}
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-5">
        <p className="text-[15px] text-ink-2">
          {formatLongDate(parseISODate(query.checkIn))} — {pluralize(nights, "night")}, {pluralize(query.adults + query.children, "guest")}
        </p>
        <button type="button" onClick={onEditDates} className="eyebrow link-line pb-1">
          Change dates
        </button>
      </div>
      <ul className="space-y-8">
        {list.map(({ room, available, reason, left }) => (
          <li key={room.slug} className={cn("grid border border-line bg-card md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]", !available && "[&_img]:opacity-50")}>
            <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-full">
              <Image src={room.images[0].src} alt={room.images[0].alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
              {available && left <= 2 && (
                <span className="eyebrow absolute left-4 top-4 bg-ivory px-3 py-2 text-[9.5px] text-ink">{left === 1 ? "The last one" : "Two left"} on these dates</span>
              )}
            </div>
            <div className="p-6 sm:p-7">
              <p className="eyebrow text-ink-3">{room.french}</p>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-display text-[30px] leading-tight">{room.name}</h2>
                <Link href={`/rooms/${room.slug}`} className="eyebrow link-line pb-0.5 text-ink-3" target="_blank">
                  View room
                </Link>
              </div>
              <p className="mt-2 text-[13.5px] text-ink-3">
                {room.size} m² · {room.view} view · {room.beds} · sleeps {room.sleeps}
              </p>
              {available ? (
                <ul className="mt-5 divide-y divide-line border-y border-line">
                  {ratePlans.map((p) => {
                    const { sum: amount, offer } = priceStay(query, room, p);
                    const short = nights < (p.minNights ?? 1);
                    return (
                      <li key={p.id} className={cn("flex flex-wrap items-center justify-between gap-4 py-4", p.id === planId && "bg-brass-3/40 -mx-3 px-3")}>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-[19px]">{p.name}</p>
                          <p className="text-[13px] text-ink-3">{p.description}</p>
                          {offer && <p className="mt-1 text-[13px] text-brass">{offer.name}: {formatPrice(offer.amount)} off</p>}
                        </div>
                        <div className="text-right">
                          <p className="font-display text-[22px] tabular">{formatPrice(amount)}</p>
                          <p className="text-[11.5px] text-ink-3">avg {formatPrice(Math.round(amount / nights))} / night</p>
                        </div>
                        <button type="button" disabled={short} onClick={() => onChoose(room.slug, p.id)} aria-label={`Select ${room.name}, ${p.name}`} className={buttonClasses({ variant: p.id === planId ? "ink" : "outline", size: "sm" })}>
                          {short ? `${p.minNights} nights min.` : "Select"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-5 border-t border-line pt-4 text-[14px] text-ink-2">{reason}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

