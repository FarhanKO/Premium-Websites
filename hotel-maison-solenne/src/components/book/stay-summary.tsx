import Image from "next/image";

import type { Quote, StayQuery } from "@/lib/availability";
import type { Room } from "@/lib/rooms";
import { site } from "@/lib/site";
import { formatDate, formatPrice, nightsBetween, parseISODate, pluralize } from "@/lib/utils";

/** The folio: everything chosen so far, with the arithmetic shown. */
export function StaySummary({ query, room, quote }: { query: StayQuery | null; room?: Room | null; quote?: Quote | null }) {
  const nights = query ? nightsBetween(parseISODate(query.checkIn), parseISODate(query.checkOut)) : 0;
  return (
    <aside className="border border-line bg-card">
      {room && (
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image src={room.images[0].src} alt={room.images[0].alt} fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="p-6 sm:p-7">
        <p className="eyebrow text-ink-3">Your stay</p>
        <p className="font-display mt-2 text-[26px] leading-tight">{room ? room.name : site.name}</p>
        {query ? (
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-[14px]">
            <div>
              <dt className="eyebrow text-[9.5px] text-ink-3">Arrival</dt>
              <dd className="mt-1">{formatDate(parseISODate(query.checkIn), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</dd>
            </div>
            <div>
              <dt className="eyebrow text-[9.5px] text-ink-3">Departure</dt>
              <dd className="mt-1">{formatDate(parseISODate(query.checkOut), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</dd>
            </div>
            <div>
              <dt className="eyebrow text-[9.5px] text-ink-3">Nights</dt>
              <dd className="mt-1">{nights}</dd>
            </div>
            <div>
              <dt className="eyebrow text-[9.5px] text-ink-3">Guests</dt>
              <dd className="mt-1">
                {pluralize(query.adults, "adult")}
                {query.children ? `, ${pluralize(query.children, "child", "children")}` : ""}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-4 text-[14px] text-ink-3">Choose your dates to see rooms and rates.</p>
        )}

        {quote && (
          <div className="mt-6 border-t border-line pt-5 text-[14px]">
            <p className="eyebrow text-[9.5px] text-ink-3">{quote.plan.name} rate</p>
            <ul className="mt-3 space-y-2 tabular">
              <Line label={`Room, ${pluralize(quote.nights, "night")}`} value={quote.roomTotal} />
              {quote.planSupplement > 0 && <Line label={quote.plan.supplementLabel ?? "Inclusions"} value={quote.planSupplement} />}
              {quote.offer && <Line label={quote.offer.name} value={-quote.offer.amount} />}
              {quote.extras.map((e) => (
                <Line key={e.extra.id} label={`${e.extra.name}${e.qty > 1 ? ` × ${e.qty}` : ""}`} value={e.amount} />
              ))}
              <Line label="Tourist tax" value={quote.cityTax} cents />
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
              <span className="eyebrow">Total</span>
              <span className="font-display text-[28px] tabular">{formatPrice(quote.total, { cents: quote.total % 1 !== 0 })}</span>
            </div>
            <p className="mt-2 text-[12.5px] text-ink-3">
              {quote.plan.refundable && quote.plan.payAtHotel ? "Pay when you book, or at the hotel." : "Paid when you book."} Taxes included.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

function Line({ label, value, cents }: { label: string; value: number; cents?: boolean }) {
  return (
    <li className="flex items-baseline justify-between gap-4">
      <span className="text-ink-2">{label}</span>
      <span>{formatPrice(value, { cents })}</span>
    </li>
  );
}
