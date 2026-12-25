"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { DayStrip, SlotPicker } from "@/components/ui/day-strip";
import { Arrow, Container, SectionMark, SelectField, Stepper, TextArea, TextField } from "@/components/ui/primitives";
import { VideoAmbient } from "@/components/unlumen-ui/video-ambient";
import { messageOf } from "@/lib/api";
import { book } from "@/lib/book";
import { DAYS_AHEAD, getVenue, tableSlots, tastingMenus, venueOpen, venues } from "@/lib/dining";
import { film } from "@/lib/media";
import { site } from "@/lib/site";
import { cn, digitsOnly, EMAIL_RE, formatPrice, parseISODate, startOfDay } from "@/lib/utils";

export function DiningView() {
  const [venueId, setVenueId] = React.useState(venues[0]?.id ?? "");
  return (
    <>
      <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <SectionMark index="I" label="Where to eat" />
          <div className="mt-16 space-y-28 lg:space-y-40">
            {venues.map((v, i) => (
              <article key={v.id} id={v.id} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-20">
                <div className={cn("relative", i % 2 === 1 && "lg:order-2")}>
                  {v.film ? (
                    <VideoAmbient src={film[v.film].src} poster={film[v.film].poster} autoPlay muted loop controls={false} blurAmount={70} intensity={0.5} label={v.name} videoClassName="aspect-[4/3] object-cover" />
                  ) : (
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image src={v.image} alt={v.imageAlt ?? ""} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="eyebrow text-ink-3">
                    <span className="font-display mr-3 text-[14px] normal-case italic tracking-normal">0{i + 1}</span>
                    {v.kind}
                  </p>
                  <h2 className="font-display mt-5 text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.98]">{v.name}</h2>
                  <p className="mt-7 max-w-lg text-[16px] leading-relaxed text-ink-2">{v.story}</p>
                  <dl className="mt-8 grid gap-4 border-t border-line pt-6 text-[14px] sm:grid-cols-2">
                    <div>
                      <dt className="eyebrow text-[9.5px] text-ink-3">Hours</dt>
                      <dd className="mt-1.5 text-ink-2">{v.hours}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow text-[9.5px] text-ink-3">Dress</dt>
                      <dd className="mt-1.5 text-ink-2">{v.dress}</dd>
                    </div>
                  </dl>
                  <a href="#reserve" onClick={() => setVenueId(v.id)} className={buttonClasses({ variant: "outline", className: "mt-8" })}>
                    <span>
                      Reserve<span className="max-[419px]:sr-only"> at {v.name}</span>
                    </span>{" "}
                    <Arrow />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {tastingMenus.length > 0 && <section className="bg-ivory-2 py-24 lg:py-32">
        <Container>
          <SectionMark index="II" label="Tasting menus" />
          <div className="mt-14 grid gap-px border border-line bg-line lg:grid-cols-2">
            {tastingMenus.map((m) => (
              <div key={m.id} className="bg-ivory p-8 sm:p-12">
                <div className="flex items-baseline justify-between gap-6 border-b border-line pb-6">
                  <h3 className="font-display text-[clamp(2rem,3.4vw,3rem)]">{m.name}</h3>
                  <p className="text-right">
                    <span className="font-display block text-2xl tabular">{formatPrice(m.price)}</span>
                    {m.pairing ? <span className="text-[12.5px] text-ink-3">wine pairing {formatPrice(m.pairing)}</span> : null}
                  </p>
                </div>
                <ol className="mt-6 space-y-4">
                  {m.courses.map((c, i) => (
                    <li key={c} className="flex gap-5 text-[15.5px] leading-snug">
                      <span className="font-display w-5 shrink-0 italic text-ink-3 tabular">{i + 1}</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[13px] text-ink-3">Menus change with the week&apos;s catch. Tell us about allergies when you reserve; the kitchen will adapt every course.</p>
        </Container>
      </section>}

      {getVenue(venueId) && <TableForm venueId={venueId} setVenueId={setVenueId} />}
    </>
  );
}

function TableForm({ venueId, setVenueId }: { venueId: string; setVenueId: (id: string) => void }) {
  const now = useNow();
  const today = now ? startOfDay(now) : null;
  const router = useRouter();
  const [date, setDate] = React.useState<string | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  const [party, setParty] = React.useState(2);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  const venue = getVenue(venueId)!;
  const slots = date && now ? tableSlots(venue, parseISODate(date), now) : [];
  const full = slots.filter((s) => s.left < party).map((s) => s.time);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!date) errs.date = "Choose a day.";
    if (!time || full.includes(time)) errs.time = "Choose a time.";
    if (!name.trim()) errs.name = "The name for the table.";
    if (!EMAIL_RE.test(email.trim())) errs.email = "A valid email for the confirmation.";
    if (digitsOnly(phone).length < 7) errs.phone = "A number we can reach you on.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setProblem("");
    try {
      await book("table", { venue: venueId, date, time, party, name, email, phone, notes });
    } catch (err) {
      setProblem(messageOf(err));
      setBusy(false);
      // Someone may have just taken that time.
      router.refresh();
    }
  };

  return (
    <section id="reserve" className="scroll-mt-20 bg-ivory py-24 lg:py-32">
      <Container>
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <SectionMark index="III" label="Reserve a table" />
            <p className="font-display mt-10 text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02]">
              A table, <em>held for you</em>
            </p>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink-2">Hotel guests and visitors are both welcome. For parties larger than {venue.maxParty}, write to the concierge.</p>
            <p className="mt-6 text-[14px] text-ink-3">
              {site.phone} · {site.concierge}
            </p>
          </div>

          <form onSubmit={submit} noValidate className="min-w-0 border border-line bg-card p-6 sm:p-10">
                <SelectField
                  id="t-venue"
                  label="Restaurant"
                  value={venueId}
                  onChange={(e) => {
                    setVenueId(e.target.value);
                    setTime(null);
                    setDate(null);
                  }}
                  options={venues.map((v) => ({ value: v.id, label: `${v.name} — ${v.kind}` }))}
                />
                <div className="mt-8">
                  <p className="eyebrow mb-3 text-ink-3">Day</p>
                  {today && <DayStrip today={today} value={date} onChange={(d) => {
                        setDate(d);
                        setTime(null);
                      }} days={DAYS_AHEAD} closed={(d) => !venueOpen(venue, d)} label="Day" />}
                  {errors.date && <p className="mt-2 text-[13px] text-danger">{errors.date}</p>}
                </div>
                <div className="mt-8">
                  <p className="eyebrow mb-3 text-ink-3">Time</p>
                  {date ? <SlotPicker slots={slots.map((s) => s.time)} taken={full} value={time} onChange={setTime} label="Time" /> : <p className="text-[14px] text-ink-3">Choose a day to see the sittings.</p>}
                  {errors.time && <p className="mt-2 text-[13px] text-danger">{errors.time}</p>}
                </div>
                <div className="mt-6 border-y border-line">
                  <Stepper label="Guests" value={party} min={1} max={venue.maxParty} onChange={setParty} />
                </div>
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <TextField id="t-name" label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
                  <TextField id="t-email" type="email" label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
                  <TextField id="t-phone" type="tel" label="Phone" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} />
                </div>
                <TextArea id="t-notes" label="Allergies or an occasion" optional maxLength={400} className="mt-8" value={notes} onChange={(e) => setNotes(e.target.value)} />
                {problem && (
                  <p role="alert" className="mt-6 text-[14px] text-danger">
                    {problem}
                  </p>
                )}
                <button type="submit" disabled={busy} className={buttonClasses({ size: "lg", className: "mt-10 w-full sm:w-auto" })}>
                  {busy ? "Booking…" : "Book the table"} <Arrow />
                </button>
          </form>
        </div>
      </Container>
    </section>
  );
}
