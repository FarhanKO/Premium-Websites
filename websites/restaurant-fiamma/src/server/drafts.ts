import "server-only";

import type { GiftData, OrderData, TableData, TicketData } from "@/lib/bookings";
import { eventKey, events, giftDesigns, giftExperiences, upcomingDates } from "@/lib/events";
import { getDish, madeDuring, optionLabels, unitPrice } from "@/lib/menu";
import { bagTotals, MAX_QTY, type BagLine } from "@/lib/pricing";
import { areas, dietaryNeeds, getSlots, occasions, tableKeys } from "@/lib/reservations";
import { deliveryZones, getOpenState, getOrderSlots, ordering, orderSlotKey, site, tipOptions } from "@/lib/site";
import { addDays, digitsOnly, formatDate, formatPrice, formatTime, parseISODate, toISODate, wallClock } from "@/lib/utils";

import { findGiftCard } from "./gifts";
import { email, int, text } from "./http";
import { loadLive } from "./live";
import { toMinor } from "./money";
import { UserError, type Draft, type Item } from "./types";

/** Loads the current menu, hours and seats, and says what time it is at the restaurant. */
async function restaurantNow() {
  await loadLive();
  return wallClock(site.timezone);
}

function customer(input: Item, phoneNeeded: boolean) {
  const c = { name: text(input, "name", { label: "Name", min: 2, max: 100 }), email: email(input), phone: text(input, "phone", { label: "Phone", max: 30 }) };
  if (phoneNeeded && digitsOnly(c.phone).length < 7) throw new UserError("Enter a phone number we can reach you on.", "phone");
  return c;
}

/** How much of a total a gift card covers, and the hold that stops it being spent twice. */
async function giftCredit(input: Item, total: number) {
  const code = text(input, "gift", { label: "Gift card code", max: 20 });
  if (!code) return { credit: 0, stock: [] };
  const card = await findGiftCard(code);
  if (!card) throw new UserError("We couldn't find that gift card.", "gift");
  if (!card.balance) throw new UserError("That gift card has nothing left on it.", "gift");
  const credit = Math.min(card.balance, total);
  return { credit, stock: [{ kind: "giftcard", id: card.code, qty: credit, name: "the money on that gift card" }] };
}

const sameTotal = (input: Item, total: number) => {
  if (typeof input.total === "number" && Math.abs(input.total - total) >= 0.01) {
    throw new UserError(`Prices have changed since you opened this page. The total is now ${formatPrice(total, { cents: true })}. Reload the page to see the new prices.`);
  }
};

const isoDate = (input: Item, key: string, label: string) => {
  const v = text(input, key, { label, min: 1, max: 10 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || toISODate(parseISODate(v)) !== v) throw new UserError(`${label} isn't a real date.`, key);
  return v;
};

export async function tableDraft(input: Item): Promise<Draft> {
  const now = await restaurantNow();
  const who = customer(input, true);
  const party = int(input, "party", 1, site.maxOnlineParty, "Guests");
  const area = areas.find((a) => a.id === input.area);
  if (!area) throw new UserError("Choose where you'd like to sit.", "area");
  if (party > area.maxParty) throw new UserError(`${area.name} seats up to ${area.maxParty} at one table.`, "area");
  const date = isoDate(input, "date", "Date");
  const slot = getSlots(parseISODate(date), area.id, now).find((s) => s.time === input.time);
  if (!slot) throw new UserError("That time isn't available. Please pick another.", "time");
  const soldOut = `Sorry, ${formatTime(slot.time)} just filled up. Please pick another time.`;
  if (slot.seatsLeft < party) throw new UserError(soldOut, "time");
  const data: TableData = {
    date,
    time: slot.time,
    party,
    area: area.id,
    areaName: area.name,
    occasion: occasions.find((o) => o === input.occasion) ?? "",
    dietary: Array.isArray(input.dietary) ? dietaryNeeds.filter((d) => (input.dietary as unknown[]).includes(d)) : [],
    notes: text(input, "notes", { label: "Notes", max: 400 }),
  };
  return { customer: who, total: 0, due: 0, data, holds: tableKeys(date, area.id, slot.time).map((resource) => ({ resource, units: party, capacity: area.seats, soldOut })) };
}

export async function orderDraft(input: Item): Promise<Draft> {
  const now = await restaurantNow();
  const who = customer(input, true);
  if (!Array.isArray(input.lines) || !input.lines.length || input.lines.length > 60) throw new UserError("Your order is empty.");
  const lines = (input.lines as Item[]).map((l, i): BagLine => {
    const dish = getDish(String(l?.dishId));
    if (!dish?.takeaway) throw new UserError("Something in your order is no longer on the takeaway menu. Please review it.");
    const chosen = Array.isArray(l.optionIds) ? l.optionIds.map(String) : [];
    const groups = dish.options ?? [];
    if (chosen.some((id) => !groups.some((g) => g.options.some((o) => o.id === id)))) throw new UserError(`The choices for ${dish.name} have changed. Please remove it and add it again.`);
    for (const g of groups) {
      const n = g.options.filter((o) => chosen.includes(o.id)).length;
      if ((g.required && n === 0) || (g.type === "single" && n > 1)) throw new UserError(`${dish.name}: choose one option for "${g.label}".`);
    }
    return { key: String(i), dishId: dish.id, optionIds: [...new Set(chosen)], qty: int(l, "qty", 1, MAX_QTY, "Quantity"), note: text(l, "note", { label: "Note", max: 200 }) || undefined };
  });

  const fulfilment = input.fulfilment === "delivery" ? "delivery" : "pickup";
  const zone = deliveryZones.find((z) => z.id === input.zone);
  if (fulfilment === "delivery" && !zone) throw new UserError("Choose your neighbourhood.", "zone");
  const tipPercent = tipOptions.find((t) => t === input.tip) ?? 0;
  const t = bagTotals(lines, typeof input.promo === "string" ? input.promo : null, { fulfilment, zoneId: zone?.id, tipPercent });
  if (fulfilment === "delivery" && t.subtotal < ordering.minDelivery) throw new UserError(`Delivery starts at ${formatPrice(ordering.minDelivery)}.`);
  sameTotal(input, t.total);

  let slot: OrderData["slot"] = null;
  let service;
  if (input.slot) {
    const [date, time] = String(input.slot).split("|");
    const found = getOrderSlots(now, 1000).find((x) => toISODate(x.date) === date && x.time === time);
    if (!found) throw new UserError("That time isn't available any more. Please pick another.", "when");
    slot = { date, time };
    service = found.service;
  } else {
    const state = getOpenState(now);
    if (!state.open || getOrderSlots(now, 1)[0]?.dayLabel !== "Today") throw new UserError("The kitchen isn't taking orders for right now. Please pick a time.", "when");
    service = state.session.service;
  }
  const wrong = lines.map((l) => getDish(l.dishId)!).find((d) => !madeDuring(d, service));
  if (wrong) throw new UserError(`${wrong.name} is only made at brunch. Pick a brunch time, or remove it.`, "when");

  const counter = input.pay === "counter" && fulfilment === "pickup";
  const total = toMinor(t.total);
  const gift = await giftCredit(input, total);
  const data: OrderData = {
    lines: t.resolved.map((l) => ({ dishId: l.dishId, name: l.dish.name, qty: l.qty, unit: unitPrice(l.dish, l.optionIds), optionIds: l.optionIds, options: optionLabels(l.dish, l.optionIds), note: l.note })),
    fulfilment,
    slot,
    address: fulfilment === "delivery" ? { street: text(input, "street", { label: "Street address", min: 5 }), zone: zone!.name, instructions: text(input, "instructions", { label: "Instructions" }) } : null,
    pay: counter ? "counter" : "online",
    subtotal: t.subtotal,
    discount: t.discount,
    delivery: t.delivery,
    tax: t.tax,
    tip: t.tip,
    promo: t.promo?.code ?? null,
    giftCredit: gift.credit / 100,
  };
  return {
    customer: who,
    total,
    due: counter ? 0 : total - gift.credit,
    data,
    stock: gift.stock,
    holds: slot ? [{ resource: orderSlotKey(slot.date, slot.time), units: 1, capacity: ordering.perSlot, soldOut: "Sorry, that time just filled up. Please pick another." }] : [],
  };
}

export async function ticketDraft(input: Item): Promise<Draft> {
  const now = await restaurantNow();
  const who = customer(input, false);
  const event = events.find((e) => e.id === input.event);
  if (!event) throw new UserError("That event isn't on any more.");
  const date = isoDate(input, "date", "Date");
  if (!upcomingDates(event, now, 3).some((d) => toISODate(d) === date)) throw new UserError("That date isn't available. Please pick another.");
  const qty = int(input, "qty", 1, 6, "Seats");
  const total = event.price * qty;
  sameTotal(input, total);
  const gift = await giftCredit(input, toMinor(total));
  const data: TicketData = { eventId: event.id, eventName: event.name, date, start: event.start, durationMins: event.durationMins, qty, price: event.price, giftCredit: gift.credit / 100 };
  return {
    customer: who,
    total: toMinor(total),
    due: toMinor(total) - gift.credit,
    data,
    stock: gift.stock,
    holds: [{ resource: eventKey(date, event.id), units: qty, capacity: event.capacity, soldOut: `Sorry, there aren't enough seats left on ${formatDate(parseISODate(date))}.` }],
  };
}

export async function giftDraft(input: Item): Promise<Draft> {
  const now = await restaurantNow();
  const from = text(input, "from", { label: "Your name", min: 2, max: 30 });
  const experience = input.experience ? giftExperiences.find((e) => e.id === input.experience) : null;
  if (input.experience && !experience) throw new UserError("That experience isn't available any more.");
  const value = experience?.value ?? int(input, "amount", 25, 1000, "The amount");
  sameTotal(input, value);
  const today = toISODate(now);
  const deliverOn = input.deliverOn ? isoDate(input, "deliverOn", "The day to send it") : today;
  if (deliverOn < today || deliverOn > toISODate(addDays(now, 365))) throw new UserError("Pick a day within the next year.", "deliverOn");
  const data: GiftData = {
    value,
    label: experience?.name ?? `${formatPrice(value)} gift card`,
    design: giftDesigns.find((d) => d.id === input.design)?.id ?? "pomodoro",
    to: text(input, "to", { label: "Their name", min: 2, max: 30 }),
    toEmail: email(input, "toEmail"),
    from,
    message: text(input, "message", { label: "The note", max: 200 }),
    deliverOn,
  };
  return { customer: { name: from, email: email(input) }, total: toMinor(value), due: toMinor(value), data };
}
