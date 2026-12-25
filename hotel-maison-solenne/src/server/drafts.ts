import "server-only";

import { checkRoom, quoteStay, roomKey, stayNights, validateStay, type StayQuery } from "@/lib/availability";
import { arrivalTimes, occasions, therapists, titles, type SpaData, type StayData, type TableData } from "@/lib/bookings";
import { getVenue, tableKeys, tableSlots } from "@/lib/dining";
import { getExtra, getRatePlan, getRoom, policyText } from "@/lib/rooms";
import { site } from "@/lib/site";
import { getTreatment, spaKeys, spaSlots } from "@/lib/spa";
import { digitsOnly, formatPrice, formatTime, parseISODate, startOfDay, toISODate, wallClock } from "@/lib/utils";

import { email, int, text } from "./http";
import { loadLive } from "./live";
import { toMinor } from "./money";
import { UserError, type Draft, type Item } from "./types";

/** Loads the current rates and bookings, and says what time it is at the hotel. */
export async function hotelNow() {
  await loadLive();
  return wallClock(site.timezone);
}

function customer(input: Item) {
  const c = { name: text(input, "name", { label: "Name", min: 2, max: 100 }), email: email(input), phone: text(input, "phone", { label: "Phone", max: 30 }) };
  if (digitsOnly(c.phone).length < 7) throw new UserError("Enter a phone number we can reach you on.", "phone");
  return c;
}

const isoDate = (input: Item, key: string, label: string) => {
  const v = text(input, key, { label, min: 1, max: 10 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || toISODate(parseISODate(v)) !== v) throw new UserError(`${label} isn't a real date.`, key);
  return v;
};

const oneOf = (list: string[], v: unknown) => list.find((x) => x === v) ?? list[0];

export async function stayDraft(input: Item): Promise<Draft> {
  const now = await hotelNow();
  const who = customer(input);
  const q: StayQuery = {
    checkIn: isoDate(input, "checkIn", "Arrival"),
    checkOut: isoDate(input, "checkOut", "Departure"),
    adults: int(input, "adults", 1, 20, "Adults"),
    children: int(input, "children", 0, 20, "Children"),
  };
  const problem = validateStay(q, startOfDay(now));
  if (problem) throw new UserError(problem, "dates");
  const room = getRoom(String(input.room));
  const plan = getRatePlan(String(input.plan));
  if (!room || !plan) throw new UserError("That room or rate isn't available any more. Please choose again.", "room");
  const free = checkRoom(room, q);
  if (!free.available) throw new UserError(`${room.name}: ${free.reason?.toLowerCase() ?? "not available"}. Please choose another room or other dates.`, "room");
  if (free.nightly.length < (plan.minNights ?? 1)) throw new UserError(`${plan.name} needs at least ${plan.minNights} nights.`, "plan");

  const wanted = Array.isArray(input.extras) ? [...new Set(input.extras.map(String))] : [];
  if (wanted.some((id) => !getExtra(id))) throw new UserError("One of the extras isn't offered any more. Please review them.", "extras");
  const quote = quoteStay(q, room.slug, plan.id, wanted)!;
  if (typeof input.total === "number" && Math.abs(input.total - quote.total) >= 0.01) {
    throw new UserError(`Rates have changed since you opened this page. The total is now ${formatPrice(quote.total, { cents: true })}. Please check it before you confirm.`);
  }
  if (input.terms !== true) throw new UserError("Please accept the terms of stay.", "terms");

  const atHotel = plan.refundable && plan.payAtHotel && input.pay === "hotel";
  const total = toMinor(quote.total);
  const data: StayData = {
    ...q,
    nights: quote.nights,
    roomSlug: room.slug,
    roomName: room.name,
    planName: plan.name,
    policy: policyText(plan),
    refundable: plan.refundable,
    freeDays: plan.freeDays ?? 0,
    lateNights: plan.lateNights ?? 1,
    roomTotal: quote.roomTotal,
    planSupplement: quote.planSupplement,
    supplementLabel: plan.supplementLabel ?? "Inclusions",
    offer: quote.offer,
    extras: quote.extras.map((l) => ({ id: l.extra.id, name: l.extra.name, qty: l.qty, amount: l.amount, paid: !atHotel })),
    cityTax: quote.cityTax,
    pay: atHotel ? "hotel" : "online",
    title: oneOf(titles, input.title),
    country: text(input, "country", { label: "Country", max: 80 }),
    arrival: arrivalTimes.find((t) => t === input.arrival) ?? "",
    occasion: oneOf(occasions, input.occasion),
    requests: text(input, "requests", { label: "Requests", max: 1000 }),
  };
  return {
    customer: who,
    total,
    due: atHotel ? 0 : total,
    data,
    holds: stayNights(q).map((d) => ({ resource: roomKey(toISODate(d), room.slug), units: 1, capacity: room.keys, soldOut: `Sorry, the last ${room.name} for those dates has just been booked. Please choose another room.` })),
  };
}

export async function tableDraft(input: Item): Promise<Draft> {
  const now = await hotelNow();
  const who = customer(input);
  const venue = getVenue(String(input.venue));
  if (!venue) throw new UserError("Choose where you'd like to eat.", "venue");
  const party = int(input, "party", 1, venue.maxParty, "Guests");
  const date = isoDate(input, "date", "Date");
  const slot = tableSlots(venue, parseISODate(date), now).find((s) => s.time === input.time);
  if (!slot) throw new UserError("That time isn't available. Please pick another.", "time");
  const soldOut = `Sorry, ${formatTime(slot.time)} doesn't have ${party} seats left. Please pick another time.`;
  if (slot.left < party) throw new UserError(soldOut, "time");
  const data: TableData = { venueId: venue.id, venueName: venue.name, date, time: slot.time, party, notes: text(input, "notes", { label: "Notes", max: 400 }) };
  return { customer: who, total: 0, due: 0, data, holds: tableKeys(date, venue.id, slot.time).map((resource) => ({ resource, units: party, capacity: venue.seats, soldOut })) };
}

export async function spaDraft(input: Item): Promise<Draft> {
  const now = await hotelNow();
  const who = customer(input);
  const t = getTreatment(String(input.treatment));
  if (!t) throw new UserError("Choose a treatment.", "treatment");
  const date = isoDate(input, "date", "Date");
  const slot = spaSlots(t, parseISODate(date), now).find((s) => s.time === input.time);
  const soldOut = "Sorry, that time isn't available any more. Please pick another.";
  if (!slot?.free) throw new UserError(soldOut, "time");
  const data: SpaData = { treatmentId: t.id, treatmentName: t.name, minutes: t.minutes, price: t.price, guests: t.category === "For two" ? 2 : 1, date, time: slot.time, therapist: oneOf(therapists, input.therapist) };
  return { customer: who, total: toMinor(t.price), due: 0, data, holds: spaKeys(date, slot.time, t.minutes).map((resource) => ({ resource, units: 1, capacity: site.spa.rooms, soldOut })) };
}
