import { offers, type Offer } from "./experiences";
import { getExtra, getRatePlan, getRoom, rooms, type Extra, type RatePlan, type Room } from "./rooms";
import { closedLabel, site, taken } from "./site";
import { addDays, nightsBetween, parseISODate, toISODate } from "./utils";

/* --------------------------------------------------------------- seasons */

/** Months are 1–12; `percent` applies to every room's rate. The first season that lists a month wins. */
export type Season = { id: string; label: string; months: (number | string)[]; percent: number; minStay?: number };

export const seasons: Season[] = [
  { id: "high", label: "High summer", months: [7, 8], percent: 145, minStay: 3 },
  { id: "summer", label: "Summer", months: [6, 9], percent: 120 },
  { id: "shoulder", label: "Spring & autumn", months: [4, 5, 10], percent: 100 },
  { id: "quiet", label: "Winter", months: [11, 12, 1, 2, 3], percent: 82 },
];

const STANDARD: Season = { id: "standard", label: "Standard", months: [], percent: 100 };
const inMonths = (months: (number | string)[], d: Date) => months.some((m) => Number(m) === d.getMonth() + 1);

export const seasonOf = (d: Date) => seasons.find((s) => inMonths(s.months, d)) ?? STANDARD;

/** The yearly rest (which may run over New Year) and any single closed days. */
export function isClosed(d: Date) {
  const iso = toISODate(d);
  if (site.closedDates.includes(iso)) return true;
  const { from, to } = site.closed;
  if (!from || !to) return false;
  const key = iso.slice(5);
  return from <= to ? key >= from && key <= to : key >= from || key <= to;
}

/** Nightly rate for a room on one date, before the rate plan. */
export function nightlyRate(room: Room, d: Date) {
  const weekend = d.getDay() === 5 || d.getDay() === 6 ? 1 + site.weekendPercent / 100 : 1;
  return Math.round((room.rate * (seasonOf(d).percent / 100) * weekend) / 10) * 10;
}

export const roomKey = (iso: string, slug: string) => `room:${iso}:${slug}`;

/** Rooms of this type still free on a night. */
export function keysLeft(room: Room, d: Date) {
  if (isClosed(d)) return 0;
  return Math.max(0, room.keys - (taken[roomKey(toISODate(d), room.slug)] ?? 0));
}

/** Lowest nightly rate across room types with one free, used to price the calendar. */
export function fromRate(d: Date) {
  const rates = rooms.filter((r) => keysLeft(r, d) > 0).map((r) => nightlyRate(r, d));
  return rates.length ? Math.min(...rates) : null;
}

export const minimumStay = (d: Date) => seasonOf(d).minStay ?? 1;

/* ----------------------------------------------------------------- stays */

export type StayQuery = { checkIn: string; checkOut: string; adults: number; children: number };

export function stayNights(q: Pick<StayQuery, "checkIn" | "checkOut">) {
  const start = parseISODate(q.checkIn);
  return Array.from({ length: Math.max(0, nightsBetween(start, parseISODate(q.checkOut))) }, (_, i) => addDays(start, i));
}

export type RoomAvailability = {
  room: Room;
  available: boolean;
  reason?: string;
  /** fewest rooms left across the stay */
  left: number;
  /** each night's rate, before the rate plan */
  nightly: number[];
};

export function checkRoom(room: Room, q: StayQuery): RoomAvailability {
  const nights = stayNights(q);
  const left = nights.length ? Math.min(...nights.map((d) => keysLeft(room, d))) : 0;
  let reason: string | undefined;
  if (q.adults > room.maxAdults || q.adults + q.children > room.sleeps) reason = `Sleeps ${room.sleeps}, up to ${room.maxAdults} adults`;
  else if (nights.some(isClosed)) reason = "The house is closed on these dates";
  else if (left === 0) reason = "Fully booked on these dates";
  return { room, available: !reason && nights.length > 0, reason, left, nightly: nights.map((d) => nightlyRate(room, d)) };
}

/* ----------------------------------------------------------------- quote */

export type ExtraLine = { extra: Extra; qty: number; amount: number };

export type Quote = {
  nights: number;
  room: Room;
  plan: RatePlan;
  roomTotal: number;
  planSupplement: number;
  /** an offer with a free night, when the stay earns it */
  offer: { name: string; amount: number } | null;
  extras: ExtraLine[];
  cityTax: number;
  total: number;
};

export function extraQty(extra: Extra, nights: number, guests: number) {
  if (extra.unit === "night") return nights;
  if (extra.unit === "person") return guests;
  return 1;
}

const freeNightOffer = (plan: RatePlan, arrival: Date, nights: number): Offer | undefined =>
  offers.find((o) => o.freeNight && o.plan === plan.id && nights >= o.freeNight && (!o.months?.length || inMonths(o.months, arrival)));

/** What a stay costs at one rate, before extras and city tax. */
export function priceStay(q: StayQuery, room: Room, plan: RatePlan) {
  const { nightly } = checkRoom(room, q);
  const roomTotal = Math.round((nightly.reduce((s, n) => s + n, 0) * plan.percent) / 100);
  const planSupplement = (plan.perNight ?? 0) * nightly.length;
  const free = nightly.length ? freeNightOffer(plan, parseISODate(q.checkIn), nightly.length) : undefined;
  const offer = free ? { name: free.name, amount: Math.round((nightly[free.freeNight! - 1] * plan.percent) / 100) } : null;
  return { nights: nightly.length, roomTotal, planSupplement, offer, sum: roomTotal + planSupplement - (offer?.amount ?? 0) };
}

export function quoteStay(q: StayQuery, roomSlug: string, planId: string, extraIds: string[]): Quote | null {
  const room = getRoom(roomSlug);
  const plan = getRatePlan(planId);
  if (!room || !plan) return null;
  const { nights, roomTotal, planSupplement, offer, sum } = priceStay(q, room, plan);
  const extras = extraIds.flatMap((id) => {
    const extra = getExtra(id);
    if (!extra) return [];
    const qty = extraQty(extra, nights, q.adults + q.children);
    return [{ extra, qty, amount: extra.price * qty }];
  });
  const cityTax = Math.round(site.cityTax * q.adults * nights * 100) / 100;
  const total = Math.round((sum + extras.reduce((s, l) => s + l.amount, 0) + cityTax) * 100) / 100;
  return { nights, room, plan, roomTotal, planSupplement, offer, extras, cityTax, total };
}

/* ----------------------------------------------------------- validation */

export const MAX_AHEAD_MONTHS = 18;

export function validateStay(q: StayQuery, today: Date): string | null {
  if (!q.checkIn || !q.checkOut) return "Choose your arrival and departure.";
  const inDate = parseISODate(q.checkIn);
  const outDate = parseISODate(q.checkOut);
  if (inDate < today) return "Arrival can't be in the past.";
  const n = nightsBetween(inDate, outDate);
  if (n < 1) return "Departure must be after arrival.";
  if (n > 28) return "For stays longer than 28 nights, our reservations team will tailor a rate.";
  if (outDate > new Date(today.getFullYear(), today.getMonth() + MAX_AHEAD_MONTHS + 1, 0)) return `We take bookings up to ${MAX_AHEAD_MONTHS} months ahead.`;
  if (n < minimumStay(inDate)) return `In ${seasonOf(inDate).label.toLowerCase()} we ask for a minimum of ${minimumStay(inDate)} nights.`;
  if (stayNights(q).some(isClosed)) return closedLabel() ? `The house is closed on one of these nights. Its yearly rest is ${closedLabel()}.` : "The house is closed on one of these nights.";
  if (q.adults < 1) return "At least one adult, please.";
  return null;
}
