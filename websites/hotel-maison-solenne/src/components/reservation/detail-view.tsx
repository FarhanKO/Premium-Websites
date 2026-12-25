"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";

import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, SelectField, TextArea } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { arrivalTimes, cancelFee, type AnyView, type StayView } from "@/lib/bookings";
import { getVenue } from "@/lib/dining";
import { at, downloadIcs } from "@/lib/ics";
import { extras, getRoom } from "@/lib/rooms";
import { site } from "@/lib/site";
import { useUI } from "@/lib/store";
import { cn, formatLongDate, formatPrice, nightsBetween, parseISODate, pluralize, startOfDay } from "@/lib/utils";

import { CancelPanel, confirmationNote, euros, paidLine, PayPanel, problemWith, ReviewForm, useRemember, type PayInfo } from "./parts";

export function DetailView({ record, methods, bdtRate }: { record: AnyView } & PayInfo) {
  const [r, setRecord] = React.useState(record);
  useRemember(record);
  const problem = problemWith(r);
  const first = r.name.split(" ")[0];
  const over = r.status === "completed";
  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-28 pt-[calc(var(--header-h)+3rem)] sm:px-8 lg:px-12">
      <p className="eyebrow text-ink-3">{r.kind === "stay" ? "Your stay" : r.kind === "table" ? "Your table" : "Your treatment"}</p>
      <h1 className="font-display mt-4 max-w-4xl text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.98]">
        {problem ? (
          problem.title
        ) : over ? (
          <>
            Thank you for <em>coming</em>, {first}
          </>
        ) : (
          <>
            We look forward to <em>welcoming you</em>, {first}
          </>
        )}
      </h1>
      <p role="status" className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-ink-2">
        {problem ? problem.body : over ? "We hope to see you again." : confirmationNote(r)}
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-4 border-y border-line py-5">
        <span className={cn("eyebrow px-3 py-1.5 text-[9.5px]", problem ? "bg-danger/10 text-danger" : "bg-ink text-ivory")}>{r.status}</span>
        <span className="font-display text-xl tracking-[0.06em]">{r.code}</span>
        <Link href="/reservation" className="eyebrow link-line ml-auto pb-1 text-ink-3">
          All my bookings
        </Link>
      </div>

      {r.kind === "stay" ? <Stay r={r} onChange={setRecord} methods={methods} bdtRate={bdtRate} /> : <Visit r={r} onChange={setRecord} />}
      {over && <ReviewForm code={r.code} name={r.name} />}
    </div>
  );
}

/* -------------------------------------------------------- tables and treatments */

function Visit({ r, onChange }: { r: Exclude<AnyView, StayView>; onChange: (r: AnyView) => void }) {
  const d = r.data;
  const title = r.kind === "table" ? r.data.venueName : r.data.treatmentName;
  const minutes = r.kind === "table" ? 120 : r.data.minutes;
  const live = r.status === "confirmed";
  const hours = r.kind === "table" ? site.tableCancelHours : site.spa.cancelHours;
  return (
    <div className="mt-10 max-w-3xl">
      <dl className="grid gap-6 text-[15px] sm:grid-cols-2">
        <Fact label={r.kind === "table" ? "Where" : "Treatment"} value={title} />
        <Fact label="When" value={`${formatLongDate(parseISODate(d.date))} at ${d.time}`} />
        <Fact label="Guests" value={String(r.kind === "table" ? r.data.party : r.data.guests)} />
        {r.kind === "spa" ? <Fact label="To pay at the spa" value={formatPrice(r.data.price)} /> : r.data.notes ? <Fact label="Notes" value={r.data.notes} /> : null}
        {r.kind === "spa" && <Fact label="Therapist" value={r.data.therapist} />}
        <Fact label="Booked by" value={`${r.name} · ${r.email}`} />
      </dl>
      {live && (
        <>
          <p className="mt-8 text-[14px] text-ink-3">
            {r.kind === "table" ? `Dress: ${getVenue(r.data.venueId)?.dress ?? "as you like"} ` : "Please arrive thirty minutes early. "}
            {r.canCancel ? `You can cancel online until ${pluralize(hours, "hour")} before.` : `To change it, call us on ${site.phone}.`}
          </p>
          <div className="no-print mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={buttonClasses({})}
              onClick={() => downloadIcs({ title: `${title} · ${site.name}`, start: at(d.date, d.time), end: new Date(at(d.date, d.time).getTime() + minutes * 60_000), description: r.code, uid: r.code })}
            >
              Add to calendar
            </button>
            {r.canCancel && <CancelPanel record={r} note="There is nothing to pay." onDone={onChange} />}
          </div>
        </>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- stays */

function Stay({ r, onChange, methods, bdtRate }: { r: StayView; onChange: (r: AnyView) => void } & PayInfo) {
  const now = useNow();
  const toast = useUI((s) => s.toast);
  const d = r.data;
  const room = getRoom(d.roomSlug);
  const [arrival, setArrival] = React.useState(d.arrival);
  const [requests, setRequests] = React.useState(d.requests);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [problem, setProblem] = React.useState("");
  const daysTo = now ? nightsBetween(startOfDay(now), parseISODate(d.checkIn)) : null;
  const live = r.status === "confirmed";
  const editable = live && daysTo !== null && daysTo > 0;
  const owed = r.paymentStatus === "none" ? r.total : r.total - r.due;
  const fee = now ? cancelFee(d, r.total, now) : 0;

  const save = async (change: Record<string, string>, done: { title: string; description?: string }) => {
    setBusy(Object.values(change)[0] ?? "notes");
    setProblem("");
    try {
      onChange((await post<{ record: StayView }>("stay", { code: r.code, key: r.key, ...change })).record);
      toast(done);
    } catch (e) {
      setProblem(messageOf(e));
    }
    setBusy(null);
  };

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0">
        <dl className="grid gap-6 text-[15px] sm:grid-cols-2">
          <Fact label="Arrival" value={`${formatLongDate(parseISODate(d.checkIn))}, from ${site.checkIn}`} />
          <Fact label="Departure" value={`${formatLongDate(parseISODate(d.checkOut))}, by ${site.checkOut}`} />
          <Fact label="Room & rate" value={`${d.roomName} · ${d.planName}`} />
          <Fact label="Guests" value={`${pluralize(d.adults, "adult")}${d.children ? `, ${pluralize(d.children, "child", "children")}` : ""}`} />
          <Fact label="Lead guest" value={`${d.title ? `${d.title} ` : ""}${r.name} · ${r.email}`} />
          <Fact label="Payment" value={paidLine(r) ?? (d.pay === "hotel" ? "At the hotel" : "Not paid")} />
          <Fact label="Cancellation" value={d.policy} className="sm:col-span-2" />
        </dl>

        {r.canPay && <PayPanel record={r} methods={methods} bdtRate={bdtRate} />}

        {problem && (
          <p role="alert" className="mt-8 text-[14px] text-danger">
            {problem}
          </p>
        )}

        {editable && (
          <>
            <section className="no-print mt-14">
              <h2 className="eyebrow text-ink-3">Arrival & notes for the concierge</h2>
              <div className="mt-6 grid gap-8 sm:grid-cols-[220px_1fr]">
                <SelectField id="r-arrival" label="Expected arrival" value={arrival} onChange={(e) => setArrival(e.target.value)} options={[{ value: "", label: "Not sure yet" }, ...arrivalTimes]} />
                <TextArea id="r-requests" label="Requests" optional value={requests} maxLength={1000} onChange={(e) => setRequests(e.target.value)} placeholder="A table on the terrace, flowers for an anniversary…" />
              </div>
              <button type="button" disabled={busy !== null} onClick={() => save({ arrival, requests }, { title: "Saved", description: "The concierge has your arrival time and requests." })} className={buttonClasses({ variant: "outline", className: "mt-6" })}>
                Save notes
              </button>
            </section>

            <section className="no-print mt-14">
              <h2 className="eyebrow text-ink-3">Enhance your stay</h2>
              <p className="mt-3 text-[14px] text-ink-2">Extras you add here are paid at the hotel.</p>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {extras.map((x) => {
                  const on = d.extras.find((e) => e.id === x.id);
                  return (
                    <li key={x.id} className="flex items-center justify-between gap-6 py-4">
                      <div className="min-w-0">
                        <p className="font-display text-[19px]">{x.name}</p>
                        <p className="text-[13px] text-ink-3">
                          {x.detail} {formatPrice(x.price)}
                          {x.unit === "night" ? " per night" : x.unit === "person" ? " per guest" : ""}
                        </p>
                      </div>
                      {on?.paid ? (
                        <span className="eyebrow shrink-0 text-[10px] text-ink-3">Paid</span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() => save(on ? { remove: x.id } : { add: x.id }, { title: on ? "Removed from your stay" : "Added to your stay", description: x.name })}
                          className={buttonClasses({ variant: on ? "ink" : "outline", size: "sm", className: "shrink-0" })}
                          aria-label={`${on ? "Remove" : "Add"} ${x.name}`}
                        >
                          {on ? "Remove" : "Add"}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        )}

        {live && (
          <div className="no-print mt-14 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => downloadIcs({ title: `Stay at ${site.name}: ${d.roomName}`, start: at(d.checkIn, site.checkIn), end: at(d.checkOut, site.checkOut), description: `${r.code}\n${d.roomName}, ${d.planName}\n${site.phone}`, uid: r.code })}
              className={buttonClasses({})}
            >
              Add to calendar
            </button>
            <button type="button" onClick={() => window.print()} className={buttonClasses({ variant: "outline" })}>
              Print
            </button>
            {r.canCancel && now && (
              <CancelPanel record={r} note={`${d.policy} ${fee === 0 ? "If you cancel today, there's nothing to pay." : `If you cancel today, the fee is ${euros(fee)}.`}`} onDone={onChange} />
            )}
          </div>
        )}

        {(r.status === "cancelled" || r.status === "expired") && (
          <Link href="/book" className={buttonClasses({ className: "mt-12" })}>
            Make a new reservation <Arrow />
          </Link>
        )}
        {live && (
          <Link href="/dining#reserve" className="no-print eyebrow link-line mt-12 inline-block pb-1 text-ink-3">
            Reserve a table for your first evening
          </Link>
        )}
      </div>

      <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
        {room && (
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image src={room.images[0].src} alt={room.images[0].alt} fill sizes="400px" className="object-cover" />
          </div>
        )}
        <div className={cn("border border-line bg-card p-6", room && "border-t-0")}>
          <p className="eyebrow text-ink-3">Folio</p>
          <ul className="mt-4 space-y-2 text-[14px] tabular">
            <Line label={`Room, ${pluralize(d.nights, "night")}`} value={formatPrice(d.roomTotal)} />
            {d.planSupplement > 0 && <Line label={d.supplementLabel} value={formatPrice(d.planSupplement)} />}
            {d.offer && <Line label={d.offer.name} value={`−${formatPrice(d.offer.amount)}`} />}
            {d.extras.map((e) => (
              <Line key={e.id} label={e.qty > 1 ? `${e.name} × ${e.qty}` : e.name} value={formatPrice(e.amount)} />
            ))}
            <Line label="Tourist tax" value={formatPrice(d.cityTax, { cents: true })} />
          </ul>
          <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="eyebrow">Total</span>
            <span className="font-display text-[26px] tabular">{euros(r.total)}</span>
          </p>
          {live && owed > 0 && <p className="mt-2 text-[13px] text-ink-3">{euros(owed)} to pay at the hotel.</p>}
        </div>
      </aside>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex justify-between gap-4">
      <span className="text-ink-2">{label}</span>
      <span>{value}</span>
    </li>
  );
}

function Fact({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <dt className="eyebrow text-[9.5px] text-ink-3">{label}</dt>
      <dd className="mt-1.5 break-words">{value}</dd>
    </div>
  );
}
