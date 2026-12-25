"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Loader2, Users } from "lucide-react";

import type { PayInfo } from "@/components/booking/parts";
import { GiftRedeem, type Redeemed } from "@/components/gift/gift-redeem";
import { PaymentPicker, taka } from "@/components/shared/payment-methods";
import { getLenis, useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { CloseButton, Field, Input, Select, SectionTitle, Sheet, Stepper, Textarea } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { book } from "@/lib/book";
import { budgets, eventTypes, events, seatsLeft, spaces, upcomingDates, type FiammaEvent } from "@/lib/events";
import { cn, digitsOnly, EMAIL_RE, formatDate, formatPrice, formatTime, parseISODate, toISODate } from "@/lib/utils";

export function EventsView(pay: PayInfo) {
  const [booking, setBooking] = React.useState<{ event: FiammaEvent; date: Date } | null>(null);
  const [space, setSpace] = React.useState<string>("");

  const enquireAbout = (spaceId: string) => {
    setSpace(spaceId);
    const el = document.getElementById("enquire");
    if (!el) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: -100 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12" aria-labelledby="events-title">
        <SectionTitle eyebrow="Classes & suppers" title="On the" accent="calendar" intro="Small groups, long tables and flour everywhere. Seats are limited, so book ahead." />
        <h2 id="events-title" className="sr-only">
          Upcoming events
        </h2>
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {events.map((e) => (
            <EventCard key={e.id} event={e} onBook={(date) => setBooking({ event: e, date })} />
          ))}
        </div>
      </section>

      <section id="spaces" className="scroll-mt-24 bg-paper-2/70 py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <SectionTitle eyebrow="Private dining" title="Our" accent="rooms" intro="Every room comes with its own host, a menu planned with the chef, and the wine list to match." />
          <div className="mt-14 space-y-6">
            {spaces.map((s, i) => (
              <motion.article
                key={s.id}
                id={s.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
                className={cn("grid scroll-mt-28 overflow-hidden rounded-[28px] border border-line bg-card md:grid-cols-2", i % 2 === 1 && "md:[&>*:first-child]:order-2")}
              >
                <div className="relative min-h-[280px] overflow-hidden">
                  <Image src={s.image} alt={s.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] hover:scale-105" />
                </div>
                <div className="flex flex-col p-7 sm:p-10">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">{String(i + 1).padStart(2, "0")} · Private space</p>
                  <h3 className="mt-3 font-condensed text-5xl font-extrabold uppercase leading-[0.88] text-tomato">{s.name}</h3>
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-2">{s.description}</p>
                  <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                    <div>
                      <dt className="text-xs text-ink-3">Seated</dt>
                      <dd className="font-condensed text-3xl font-extrabold">{s.seated}</dd>
                    </div>
                    {s.standing && (
                      <div>
                        <dt className="text-xs text-ink-3">Standing</dt>
                        <dd className="font-condensed text-3xl font-extrabold">{s.standing}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-xs text-ink-3">{s.perPerson ? "Per guest" : "Minimum spend"}</dt>
                      <dd className="font-condensed text-3xl font-extrabold">{formatPrice(s.perPerson ?? s.minSpend ?? 0)}</dd>
                    </div>
                  </dl>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1.5 text-sm">
                        <Check size={13} className="text-basil" /> {f}
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => enquireAbout(s.id)} className={buttonClasses({ variant: "outline", className: "mt-8 self-start" })}>
                    Enquire about this room <ArrowRight size={16} />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <EnquiryForm space={space} onSpaceChange={setSpace} />

      <Sheet open={!!booking} onClose={() => setBooking(null)} label="Book seats">
        {booking && <TicketFlow key={`${booking.event.id}-${toISODate(booking.date)}`} event={booking.event} date={booking.date} onClose={() => setBooking(null)} {...pay} />}
      </Sheet>
    </>
  );
}

function EventCard({ event, onBook }: { event: FiammaEvent; onBook: (date: Date) => void }) {
  const now = useNow();
  const dates = now ? upcomingDates(event, now, 3) : [];
  const [picked, setPicked] = React.useState(0);
  const date = dates[picked];
  const left = date ? seatsLeft(event, date) : null;

  return (
    <article id={event.id} className="group flex scroll-mt-28 flex-col overflow-hidden rounded-[28px] border border-line bg-card">
      <div className="relative aspect-[16/9] overflow-hidden">
        <Image src={event.image} alt="" fill sizes="(min-width: 1024px) 680px, 100vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-card/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] backdrop-blur">{event.kicker}</span>
        <span className="absolute bottom-4 right-4 rounded-full bg-tomato px-4 py-1.5 font-serif text-2xl italic text-card">${event.price}</span>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <h3 className="font-condensed text-4xl font-extrabold uppercase leading-[0.9] text-tomato">{event.name}</h3>
        <p className="mt-3 text-ink-2">{event.description}</p>
        <ul className="mt-4 space-y-1 text-sm text-ink-2">
          {event.includes.map((inc) => (
            <li key={inc} className="flex items-center gap-2">
              <Check size={14} className="text-basil" /> {inc}
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold">Choose a date</p>
          <div className="flex flex-wrap gap-2">
            {!now && <span className="h-11 w-64 animate-pulse rounded-full bg-paper-2" />}
            {now && dates.length === 0 && <span className="text-sm text-ink-3">No dates coming up.</span>}
            {dates.map((d, i) => {
              const l = seatsLeft(event, d);
              return (
                <button
                  key={toISODate(d)}
                  type="button"
                  aria-pressed={picked === i}
                  onClick={() => setPicked(i)}
                  className={cn(
                    "rounded-2xl border-[1.5px] px-3.5 py-2 text-left text-sm transition-colors",
                    picked === i ? "border-ink bg-paper" : "border-line hover:border-ink/30",
                  )}
                >
                  <span className="block font-semibold">{formatDate(d)}</span>
                  <span className={cn("block text-xs", l === 0 ? "text-ink-3" : l <= 3 ? "text-tomato" : "text-ink-3")}>
                    {l === 0 ? "Sold out" : `${l} left`} · {formatTime(event.start)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-auto flex items-center justify-between gap-4 pt-8">
          <p className="flex items-center gap-1.5 text-sm text-ink-3">
            <Users size={15} /> {event.capacity} guests max
          </p>
          <button type="button" disabled={!date || left === 0} onClick={() => date && onBook(date)} className={buttonClasses()}>
            {left === 0 ? "Sold out" : "Book seats"}
          </button>
        </div>
      </div>
    </article>
  );
}

function TicketFlow({ event, date, onClose, methods, bdtRate }: { event: FiammaEvent; date: Date; onClose: () => void } & PayInfo) {
  const router = useRouter();
  const left = seatsLeft(event, date);
  const [qty, setQty] = React.useState(Math.max(1, Math.min(2, left)));
  const [who, setWho] = React.useState({ name: "", email: "" });
  const [provider, setProvider] = React.useState(methods[0]?.id ?? "");
  const [gift, setGift] = React.useState<Redeemed | null>(null);
  const [problem, setProblem] = React.useState("");
  const [attempted, setAttempted] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const total = event.price * qty;
  const credit = gift ? Math.min(gift.balance, total) : 0;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (who.name.trim().length < 2) errs.name = "Who's coming?";
    if (!EMAIL_RE.test(who.email)) errs.email = "So we can reach you about the booking.";
    return errs;
  };
  const errors = attempted ? validate() : {};

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setAttempted(true);
    if (Object.keys(errs).length) return;
    setSaving(true);
    setProblem("");
    try {
      await book("ticket", { ...who, event: event.id, date: toISODate(date), qty, total, provider, gift: gift?.code ?? "" });
    } catch (err) {
      setSaving(false);
      setProblem(messageOf(err));
      router.refresh();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5 sm:px-8">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">
            {formatDate(date, { weekday: "long", month: "long", day: "numeric" })} · {formatTime(event.start)}
          </p>
          <h2 className="mt-1 font-condensed text-4xl font-extrabold uppercase leading-none text-tomato">{event.name}</h2>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <form onSubmit={submit} noValidate className="grid gap-8 p-6 sm:grid-cols-[1fr_1.1fr] sm:p-8">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-paper-2/70 p-4">
                <div>
                  <p className="font-semibold">Seats</p>
                  <p className="text-sm text-ink-3">{left} left at {formatPrice(event.price)} each</p>
                </div>
                <Stepper value={qty} onChange={setQty} min={1} max={Math.max(1, Math.min(6, left))} label="seats" />
              </div>
              <Field label="Name" htmlFor="t-name" error={errors.name}>
                <Input id="t-name" autoComplete="name" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} aria-invalid={!!errors.name} />
              </Field>
              <Field label="Email" htmlFor="t-email" error={errors.email}>
                <Input id="t-email" type="email" autoComplete="email" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} aria-invalid={!!errors.email} />
              </Field>
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <span className="text-ink-2">Total</span>
                <span className="font-condensed text-4xl font-extrabold">{formatPrice(total)}</span>
              </div>
            </div>
            <div>
              {total > credit ? (
                <PaymentPicker methods={methods} value={provider} onChange={setProvider} takaTotal={taka(total - credit, bdtRate)} />
              ) : (
                <p className="text-ink-2">Your gift card covers everything.</p>
              )}
              <div className="mt-4">
                <GiftRedeem value={gift} onChange={setGift} credit={credit} />
              </div>
              {problem && (
                <p role="alert" className="mt-4 text-sm text-tomato">
                  {problem}
                </p>
              )}
              <button type="submit" disabled={saving} className={buttonClasses({ size: "lg", className: "mt-6 w-full" })}>
                {saving ? <Loader2 size={18} className="animate-spin" aria-label="One moment" /> : total > credit ? `Pay ${formatPrice(total - credit, { cents: credit > 0 })}` : "Book seats"}
              </button>
              <p className="mt-3 text-center text-xs text-ink-3">
                You can cancel up to two days before. <Link href="/terms/" className="underline underline-offset-4">Terms</Link>
              </p>
            </div>
      </form>
    </div>
  );
}

function EnquiryForm({ space, onSpaceChange }: { space: string; onSpaceChange: (s: string) => void }) {
  const [form, setForm] = React.useState({ name: "", email: "", phone: "", type: eventTypes[0], date: "", guests: "20", budget: budgets[1], message: "" });
  const [attempted, setAttempted] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Your name, please.";
    if (!EMAIL_RE.test(form.email)) errs.email = "We'll reply here.";
    if (form.phone && digitsOnly(form.phone).length < 7) errs.phone = "That number looks short.";
    if (!form.date) errs.date = "Roughly when?";
    else if (parseISODate(form.date) < new Date()) errs.date = "Pick a date in the future.";
    const g = Number(form.guests);
    if (!g || g < 2 || g > 160) errs.guests = "Between 2 and 160 guests.";
    return errs;
  };
  const errors = attempted ? validate() : {};

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setAttempted(true);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("#enquire [aria-invalid=true]")?.focus());
      return;
    }
    setSending(true);
    setProblem("");
    try {
      await post("messages", {
        name: form.name,
        email: form.email,
        topic: "Event enquiry",
        message: form.message,
        details: { Occasion: form.type, Date: form.date, Guests: form.guests, Room: spaces.find((s) => s.id === space)?.name ?? "Not sure yet", Budget: form.budget, Phone: form.phone },
      });
      setSent(true);
    } catch (err) {
      setProblem(messageOf(err));
    }
    setSending(false);
  };

  return (
    <section id="enquire" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionTitle
          eyebrow="Plan something"
          title="Tell us"
          accent="about it"
          intro="Birthdays, weddings, launches, a dinner for the whole team. We'll come back to you with menus and a quote."
        />
        <div className="rounded-[28px] border border-line bg-card p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-10 text-center">
                <div className="mx-auto grid size-16 place-items-center rounded-full bg-basil-3 text-basil">
                  <Check size={28} />
                </div>
                <p className="mt-5 font-serif text-4xl italic">Grazie, {form.name.split(" ")[0]}.</p>
                <p className="mx-auto mt-3 max-w-md text-ink-2">
                  Your enquiry for {form.guests} guests on {formatDate(parseISODate(form.date), { weekday: "long", month: "long", day: "numeric" })} is with us. We&apos;ll reply to {form.email}.
                </p>
                <button type="button" onClick={() => setSent(false)} className={buttonClasses({ variant: "outline", className: "mt-6" })}>
                  Send another
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" htmlFor="e-name" error={errors.name}>
                  <Input id="e-name" autoComplete="name" value={form.name} onChange={set("name")} aria-invalid={!!errors.name} />
                </Field>
                <Field label="Email" htmlFor="e-email" error={errors.email}>
                  <Input id="e-email" type="email" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={!!errors.email} />
                </Field>
                <Field label="Phone" htmlFor="e-phone" hint="Optional" error={errors.phone}>
                  <Input id="e-phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} aria-invalid={!!errors.phone} />
                </Field>
                <Field label="Occasion" htmlFor="e-type">
                  <Select id="e-type" value={form.type} onChange={set("type")}>
                    {eventTypes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Date" htmlFor="e-date" error={errors.date}>
                  <Input id="e-date" type="date" value={form.date} onChange={set("date")} aria-invalid={!!errors.date} />
                </Field>
                <Field label="Guests" htmlFor="e-guests" error={errors.guests}>
                  <Input id="e-guests" type="number" min={2} max={160} value={form.guests} onChange={set("guests")} aria-invalid={!!errors.guests} />
                </Field>
                <Field label="Room" htmlFor="e-space">
                  <Select id="e-space" value={space} onChange={(e) => onSpaceChange(e.target.value)}>
                    <option value="">Not sure yet</option>
                    {spaces.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (up to {s.seated} seated)
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Budget" htmlFor="e-budget">
                  <Select id="e-budget" value={form.budget} onChange={set("budget")}>
                    {budgets.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Tell us more" htmlFor="e-msg" className="sm:col-span-2" hint="Dietary needs, music, timings, anything at all.">
                  <Textarea id="e-msg" value={form.message} onChange={set("message")} maxLength={1000} />
                </Field>
                {problem && (
                  <p role="alert" className="text-sm text-tomato sm:col-span-2">
                    {problem}
                  </p>
                )}
                <button type="submit" disabled={sending} className={buttonClasses({ size: "lg", className: "sm:col-span-2" })}>
                  {sending ? <Loader2 size={18} className="animate-spin" /> : "Send enquiry"}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
