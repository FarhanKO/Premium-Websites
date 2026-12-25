"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarPlus, Copy } from "lucide-react";

import { GiftCardArt } from "@/components/gift/gift-card-art";
import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Receipt, ReceiptRow, ReceiptRule } from "@/components/ui/receipt";
import type { AnyView, GiftView, TableView, TicketView } from "@/lib/bookings";
import { downloadIcs } from "@/lib/ics";
import { site } from "@/lib/site";
import { useUI } from "@/lib/store";
import { formatDate, formatLongDate, formatPrice, formatTime, parseISODate, pluralize, toISODate } from "@/lib/utils";

import { CancelButton, confirmationNote, paidLine, PayPanel, problemWith, ReviewForm, useRemember, type PayInfo } from "./parts";

type Record = Exclude<AnyView, { kind: "order" }>;

const startOf = (date: string, time: string) => {
  const d = parseISODate(date);
  const [h, m] = time.split(":").map(Number);
  d.setHours(h, m);
  return d;
};

export function addToCalendar(r: TableView | TicketView) {
  downloadIcs(
    r.kind === "table"
      ? { title: `Table at ${site.name} (${r.data.party})`, start: startOf(r.data.date, r.data.time), minutes: 120, uid: r.code, description: `Booking ${r.code} for ${r.data.party}, ${r.data.areaName}.` }
      : { title: `${r.data.eventName} at ${site.name}`, start: startOf(r.data.date, r.data.start), minutes: r.data.durationMins, uid: r.code, description: `Booking ${r.code}, ${pluralize(r.data.qty, "seat")}.` },
  );
}

export function BookingView({ record, ...pay }: { record: Record } & PayInfo) {
  const [r, setRecord] = React.useState(record);
  const now = useNow();
  useRemember(r);
  const problem = problemWith(r);
  const first = r.name.split(" ")[0];
  const past = now !== null && r.kind !== "gift" && r.data.date < toISODate(now) && !problem;
  const title = r.kind === "table" ? "Your table is booked" : r.kind === "ticket" ? "You're in" : r.data.delivery === "emailed" ? "Your gift is sent" : "Your gift is ready";

  return (
    <div className="mx-auto grid max-w-[1440px] items-start gap-12 px-5 pb-28 pt-32 sm:px-8 lg:grid-cols-[1fr_400px] lg:px-12 lg:pt-40">
      <div>
        <p className="font-serif text-4xl italic text-ink-2">{problem ? `Reference ${r.code}` : r.kind === "gift" ? `Grazie, ${first}.` : `A presto, ${first}.`}</p>
        <h1 className="mt-2 font-condensed text-[clamp(3.2rem,7.5vw,6.5rem)] font-extrabold uppercase leading-[0.85] text-tomato">{problem?.title ?? title}</h1>
        <p className="mt-6 max-w-lg text-lg text-ink-2">{problem?.body ?? (r.kind === "gift" ? giftNote(r) : confirmationNote(r))}</p>
        {r.canPay && <PayPanel record={r} {...pay} />}
        {r.kind === "gift" && r.data.giftCode && !problem && <GiftCode code={r.data.giftCode} />}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {r.kind !== "gift" && !problem && !past && (
            <button type="button" onClick={() => addToCalendar(r)} className={buttonClasses()}>
              <CalendarPlus size={17} /> Add to calendar
            </button>
          )}
          <Link href="/account/" className={buttonClasses({ variant: "outline" })}>
            My bookings
          </Link>
          {r.canCancel && <CancelButton record={r} label="Cancel booking" onDone={(x) => setRecord(x as Record)} />}
        </div>
        {!problem && !past && r.kind === "table" && !r.canCancel && (
          <p className="mt-4 text-sm text-ink-3">
            It&apos;s too late to cancel online. Please call us on {site.phone}.
          </p>
        )}
        {past && (
          <div className="mt-12 max-w-xl">
            <ReviewForm code={r.code} name={r.name} />
          </div>
        )}
      </div>
      {r.kind === "table" ? <TableReceipt r={r} /> : r.kind === "ticket" ? <TicketReceipt r={r} /> : <GiftReceipt r={r} />}
    </div>
  );
}

function giftNote(r: GiftView) {
  const g = r.data;
  if (g.delivery === "emailed") return `We've emailed the card to ${g.toEmail}. Here's the code too, in case they can't find it.`;
  if (g.delivery === "not emailed") return `We couldn't email ${g.toEmail}, so please pass this code on to ${g.to} yourself.`;
  return `We'll email it to ${g.toEmail} on ${formatLongDate(parseISODate(g.deliverOn))}. Here's the code, in case you'd like to give it to ${g.to} yourself.`;
}

function GiftCode({ code }: { code: string }) {
  const toast = useUI((s) => s.toast);
  return (
    <div className="mt-6 flex max-w-md items-center gap-3 rounded-2xl border border-line bg-card p-3 pl-5">
      <span className="flex-1 font-mono text-lg tracking-[0.12em]">{code}</span>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(code);
          toast({ title: "Code copied" });
        }}
        className={buttonClasses({ variant: "outline", size: "sm" })}
      >
        <Copy size={14} /> Copy
      </button>
    </div>
  );
}

function TableReceipt({ r }: { r: TableView }) {
  const d = r.data;
  return (
    <Receipt code={r.code} heading="Table reservation">
      <div className="space-y-1">
        <ReceiptRow label="Date" value={formatDate(parseISODate(d.date))} />
        <ReceiptRow label="Time" value={formatTime(d.time)} />
        <ReceiptRow label="Guests" value={d.party} />
        <ReceiptRow label="Seating" value={d.areaName} />
        <ReceiptRow label="Name" value={r.name} />
        {d.occasion && <ReceiptRow label="Occasion" value={d.occasion} />}
      </div>
      {(d.dietary.length > 0 || d.notes) && (
        <>
          <ReceiptRule />
          {d.dietary.length > 0 && <p className="text-[11px] uppercase tracking-[0.1em]">Kitchen note: {d.dietary.join(", ")}</p>}
          {d.notes && <p className="mt-1 text-[11px] text-ink-3">“{d.notes}”</p>}
        </>
      )}
    </Receipt>
  );
}

function TicketReceipt({ r }: { r: TicketView }) {
  const d = r.data;
  return (
    <Receipt code={r.code} heading="Event booking">
      <div className="space-y-1">
        <ReceiptRow label="Event" value={d.eventName} />
        <ReceiptRow label="Date" value={formatDate(parseISODate(d.date))} />
        <ReceiptRow label="Starts" value={formatTime(d.start)} />
        <ReceiptRow label="Seats" value={d.qty} />
        <ReceiptRow label="Name" value={r.name} />
        <ReceiptRow label="TOTAL" value={formatPrice(r.total, { cents: true })} strong />
        {d.giftCredit > 0 && <ReceiptRow label="From gift card" value={`−${formatPrice(d.giftCredit, { cents: true })}`} />}
      </div>
      <PaidFooter r={r} />
    </Receipt>
  );
}

function GiftReceipt({ r }: { r: GiftView }) {
  const g = r.data;
  return (
    <div className="space-y-8">
      <GiftCardArt design={g.design} amount={g.value} label={g.label.startsWith("$") ? undefined : g.label} to={g.to} from={g.from} code={g.giftCode} />
      <Receipt code={r.code} heading="Gift card">
        <div className="space-y-1">
          <ReceiptRow label="To" value={g.to} />
          <ReceiptRow label="Send on" value={formatDate(parseISODate(g.deliverOn))} />
          <ReceiptRow label="TOTAL" value={formatPrice(r.total, { cents: true })} strong />
        </div>
        {g.message && <p className="mt-3 text-[11px] text-ink-3">“{g.message}”</p>}
        <PaidFooter r={r} />
      </Receipt>
    </div>
  );
}

function PaidFooter({ r }: { r: AnyView }) {
  const paid = paidLine(r);
  if (!paid) return null;
  return (
    <>
      <ReceiptRule />
      <p className="text-[11px] uppercase tracking-[0.12em] text-ink-3">{paid}</p>
    </>
  );
}
