import "server-only";

import { orderStatuses, type GiftData, type OrderData, type TableData, type TicketData } from "@/lib/bookings";
import { events, giftExperiences, spaces } from "@/lib/events";
import { allergenLabels, categories, dishes, specials } from "@/lib/menu";
import { areas, canStillCancel } from "@/lib/reservations";
import { deliveryZones, openingHours, promoCodes, weekdays } from "@/lib/site";
import { formatDate, formatLongDate, formatPrice, formatTime, parseISODate, toISODate, wallClock } from "@/lib/utils";

import { money } from "./money";
import { policies } from "./policies";
import { UserError, type AppConfig, type Field, type Item, type SettingField, type SiteRecord } from "./types";

/* ------------------------------------------------- what the site ships with */

// Copied now, before the live data replaces these arrays.
const HOME: Record<string, string> = { "nduja-burrata": "Most ordered", "cacio-e-pepe": "House classic", burrata: "Seasonal", tiramisu: "Signature" };
const sets = [...new Map(dishes.flatMap((d) => d.options ?? []).map((g) => [g.id, g])).values()];
const seed = {
  category: structuredClone(categories),
  dish: structuredClone(dishes).map(({ options, ...d }) => ({ ...d, optionSets: (options ?? []).map((g) => g.id), home: d.id in HOME, badge: HOME[d.id] })),
  options: structuredClone(sets).map((g) => ({ ...g, options: g.options.map((o) => ({ label: o.label, price: o.price })) })),
  special: structuredClone(specials),
  event: structuredClone(events),
  space: structuredClone(spaces),
  experience: structuredClone(giftExperiences),
  zone: structuredClone(deliveryZones),
  promo: structuredClone(promoCodes),
  area: structuredClone(areas),
  hours: [1, 2, 3, 4, 5, 6, 0].map((d) => ({ id: String(d), name: weekdays[d], sessions: openingHours[d].map(({ service, open, close }) => ({ service, open, close })) })),
  travel: [
    { id: "bus", title: "By bus or ferry", body: "Buses 4 and 11 stop at Market Hall, one minute away. The harbour ferry docks at the end of Wharf Lane." },
    { id: "car", title: "Parking", body: "The Wharf Lane car park is two minutes' walk. Free after 6 pm and all day Sunday." },
    { id: "access", title: "Access", body: "Step-free entrance on Chandler St, an accessible restroom, and space for wheelchairs at every table." },
  ],
  faq: [
    { id: "walk-ins", question: "Do you take walk-ins?", answer: "Yes. We keep the wine bar and about a third of the dining room for walk-ins every night. Weekends after 7 pm can mean a wait." },
    { id: "allergies", question: "Can you handle allergies and dietary needs?", answer: "Most dishes can be made vegetarian, and many vegan or gluten-free. We have a gluten-free pizza base, but it's baked in the same oven, so we can't promise no traces for coeliacs. Tell us when you book and your server will go through the menu with you." },
    { id: "children", question: "Are children welcome?", answer: "Very. We have high chairs, a small kids' menu, crayons and paper tablecloths. On Sundays kids under 10 eat free from the long table." },
    { id: "dress-code", question: "Is there a dress code?", answer: "No. Come as you are." },
    { id: "cancelling", question: "What's your cancellation policy?", answer: "You can cancel online for free until 2 pm on the day, or until your table's time if that's earlier. After that, please call us." },
    { id: "own-wine", question: "Can I bring my own wine?", answer: "On Tuesdays, yes. Corkage is $25 a bottle, waived if you also buy a bottle from our list." },
  ],
};

/* ---------------------------------------------------------------- settings */

const CONTACT = "Contact details";
const STORY = "About the restaurant";
const BOOKING = "Bookings and hours";
const SELLING = "Orders and gift cards";

const settings: SettingField[] = [
  { key: "name", label: "Restaurant name", group: CONTACT, value: "Fiamma" },
  { key: "legal_name", label: "Registered business name", group: CONTACT, value: "Fiamma Restaurant (sample)", sample: true, help: "Shown on the policy pages." },
  { key: "email", label: "Email", group: CONTACT, value: "ciao@fiamma.example", sample: true, help: "Shown on the site. New bookings, orders and messages are sent here." },
  { key: "phone", label: "Phone", group: CONTACT, value: "(555) 014-2290", sample: true },
  { key: "address", label: "Address", group: CONTACT, type: "textarea", value: "214 Lantern Row\nOld Harbour\nHarbour City", sample: true, help: "Three lines: street, neighbourhood, city." },
  { key: "instagram", label: "Instagram link", group: CONTACT, value: "", help: "Leave empty to hide it." },
  { key: "tiktok", label: "TikTok link", group: CONTACT, value: "", help: "Leave empty to hide it." },
  { key: "maps", label: "Google Maps link", group: CONTACT, value: "", help: "Leave empty to hide it." },
  { key: "tagline", label: "Tagline", group: STORY, value: "Wood-fired kitchen & wine bar" },
  { key: "established", label: "Open since", group: STORY, value: "2014", sample: true, help: "A year." },
  { key: "chef", label: "Chef", group: STORY, value: "Marco Bellini", sample: true },
  { key: "chef_quote", label: "Chef's quote", group: STORY, type: "textarea", value: "My grandmother cooked for twelve people every Sunday with one oven and no recipes. I'm still trying to cook like her.", sample: true },
  { key: "chef_story", label: "Chef's story", group: STORY, type: "textarea", value: "Marco grew up above his family's trattoria outside Bologna, trained in Naples and cooked in London and Copenhagen before opening Fiamma in an old rope warehouse on Lantern Row. He still rolls the first batch of pasta himself every morning.", sample: true },
  { key: "timezone", label: "Time zone", group: BOOKING, type: "timezone", value: "America/New_York", sample: true, help: "For example Asia/Dhaka. Opening hours, tables and events all follow this clock." },
  { key: "closed_dates", label: "Extra closed days", group: BOOKING, type: "textarea", value: "", help: "One date per line, like 2027-01-01. The weekly hours have their own page." },
  { key: "max_party", label: "Largest online booking", group: BOOKING, type: "number", value: "8", help: "Bigger groups are sent to the enquiry form." },
  { key: "tax_rate", label: "Tax (%)", group: SELLING, type: "number", value: "8", sample: true, help: "One flat rate on food orders. Ask an accountant what applies to you." },
  { key: "min_delivery", label: "Smallest delivery order ($)", group: SELLING, type: "number", value: "25" },
  { key: "lead_time", label: "Minutes needed to prepare an order", group: SELLING, type: "number", value: "25" },
  { key: "per_slot", label: "Orders per 15 minutes", group: SELLING, type: "number", value: "8", help: "A time disappears from the checkout once it has this many orders." },
  { key: "gift_amounts", label: "Gift card amounts ($)", group: SELLING, value: "50, 100, 150, 250", help: "Separate them with commas." },
];

/* --------------------------------------------------------------- catalogue */

const SERVICES = [{ value: "brunch", label: "Brunch" }, { value: "lunch", label: "Lunch" }, { value: "dinner", label: "Dinner" }];
const services: Field = { name: "services", label: "Served at", type: "multi", required: true, options: SERVICES };
const image: Field = { name: "image", label: "Photo", type: "images", single: true, help: "Only the first photo is used." };
const requiredImage = { ...image, required: true };
const name: Field = { name: "name", label: "Name", type: "text", required: true };
const description: Field = { name: "description", label: "Description", type: "textarea", required: true };
const price: Field = { name: "price", label: "Price ($)", type: "number", required: true };
const priceColumn = { key: "price", label: "Price", money: true };
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const catalog: AppConfig["catalog"] = [
  {
    kind: "dish", label: "Menu", singular: "Dish", idKey: "id", titleKey: "name", seed: () => seed.dish, blank: () => ({}),
    columns: [{ key: "category", label: "Section" }, priceColumn],
    fields: [
      name,
      { name: "italian", label: "Italian name", type: "text" },
      description,
      { name: "category", label: "Section", type: "select", required: true, options: seed.category.map((c) => ({ value: c.id, label: c.name })) },
      { ...price, help: "For wine, the price of a glass." },
      { name: "bottle", label: "Bottle price ($)", type: "number", help: "Wine only." },
      { name: "region", label: "Region", type: "text", help: "Wine only." },
      services,
      { name: "takeaway", label: "Can be ordered for pickup and delivery", type: "checkbox" },
      { name: "optionSets", label: "Choices", type: "multi", options: seed.options.map((g) => ({ value: g.id, label: g.label })) },
      { name: "tags", label: "Labels", type: "multi", options: [["vegetarian", "Vegetarian"], ["vegan", "Vegan"], ["glutenFree", "Gluten-free"], ["spicy", "Spicy"], ["nuts", "Contains nuts"], ["signature", "Signature"]].map(([value, label]) => ({ value, label })) },
      { name: "allergens", label: "Allergens", type: "multi", options: Object.entries(allergenLabels).map(([value, label]) => ({ value, label })), help: "Guests rely on this. Check it against the recipe." },
      image,
      { name: "pairing", label: "Wine pairing", type: "text" },
      { name: "note", label: "Note from the kitchen", type: "text" },
      { name: "home", label: "Show with the signature dishes on the home page", type: "checkbox", help: "Up to four, and each needs a photo." },
      { name: "badge", label: "Label on the home page", type: "text" },
    ],
  },
  {
    kind: "special", label: "Specials", singular: "Special", idKey: "id", titleKey: "name", seed: () => seed.special, blank: () => ({}), columns: [priceColumn],
    fields: [name, { name: "day", label: "When", type: "text", required: true, help: "For example: Fri & Sat" }, description, price, requiredImage],
  },
  {
    kind: "category", label: "Menu sections", singular: "Section", idKey: "id", titleKey: "name", seed: () => seed.category, columns: [],
    fields: [name, { name: "italian", label: "Italian name", type: "text", required: true }, { name: "blurb", label: "Line under the title", type: "text", required: true }],
  },
  {
    kind: "options", label: "Dish choices", singular: "Choice", idKey: "id", titleKey: "label", seed: () => seed.options, columns: [],
    fields: [{ name: "label", label: "Question", type: "text", required: true }, { name: "options", label: "Answers", type: "rows", required: true, columns: [{ key: "label", label: "Answer" }, { key: "price", label: "Extra price", number: true, optional: true }] }],
  },
  {
    kind: "event", label: "Events", singular: "Event", idKey: "id", titleKey: "name", seed: () => seed.event, blank: () => ({}), columns: [priceColumn, { key: "capacity", label: "Seats" }],
    check: (e) => {
      if (!TIME.test(String(e.start))) throw new UserError("Start time: use 24-hour time, like 19:00.");
    },
    fields: [
      name,
      { name: "kicker", label: "How often, in words", type: "text", required: true, help: "For example: Every Saturday" },
      { name: "recurrence.weekday", label: "Day", type: "select", required: true, options: weekdays.map((label, i) => ({ value: String(i), label })) },
      { name: "recurrence.nth", label: "Only these weeks of the month", type: "multi", options: ["1st", "2nd", "3rd", "4th", "5th"].map((label, i) => ({ value: String(i + 1), label })), help: "Leave all empty for every week." },
      { name: "start", label: "Start time", type: "text", required: true, help: "24-hour time, like 19:00" },
      { name: "durationMins", label: "Length in minutes", type: "number", required: true, min: 15 },
      { name: "price", label: "Price per seat ($)", type: "number", required: true },
      { name: "capacity", label: "Seats", type: "number", required: true, min: 1 },
      description,
      { name: "includes", label: "What's included", type: "list", help: "One per line." },
      requiredImage,
    ],
  },
  {
    kind: "area", label: "Seating areas", singular: "Area", idKey: "id", titleKey: "name", seed: () => seed.area, blank: () => ({}), columns: [{ key: "seats", label: "Seats online" }, { key: "maxParty", label: "Largest table" }],
    fields: [
      name,
      { name: "blurb", label: "Short description", type: "text", required: true },
      { name: "seats", label: "Seats you take online bookings for", type: "number", required: true, min: 1, help: "At any one time. Leave out the seats you keep for walk-ins. A booking holds its seats for two hours." },
      { name: "maxParty", label: "Largest group at one table", type: "number", required: true, min: 1 },
      services,
    ],
  },
  {
    kind: "hours", label: "Opening hours", singular: "Day", idKey: "id", titleKey: "name", seed: () => seed.hours, columns: [],
    check: (h) => {
      for (const s of h.sessions as { service: string; open: string; close: string }[]) {
        if (!SERVICES.some((x) => x.value === s.service)) throw new UserError(`"${s.service}" should be brunch, lunch or dinner.`);
        if (!TIME.test(s.open) || !TIME.test(s.close)) throw new UserError("Use 24-hour times, like 17:30.");
        if (s.close <= s.open) throw new UserError("Closing time must be after opening time, on the same day.");
      }
    },
    fields: [{ name: "sessions", label: "Open for", type: "rows", columns: [{ key: "service", label: "Brunch, lunch or dinner" }, { key: "open", label: "Opens" }, { key: "close", label: "Closes" }], help: "For example: dinner | 17:30 | 22:00. Leave empty when closed." }],
  },
  {
    kind: "zone", label: "Delivery areas", singular: "Delivery area", idKey: "id", titleKey: "name", seed: () => seed.zone, blank: () => ({}), columns: [{ key: "fee", label: "Fee", money: true }],
    fields: [name, { name: "fee", label: "Delivery fee ($)", type: "number", required: true }, { name: "eta", label: "How long it takes", type: "text", required: true, help: "For example: 25–35 min" }],
  },
  {
    kind: "promo", label: "Discount codes", singular: "Discount code", idKey: "code", titleKey: "code", seed: () => seed.promo, blank: () => ({}), columns: [{ key: "label", label: "Description" }],
    fields: [
      { name: "code", label: "Code", type: "text", required: true, help: "Capital letters and numbers. It can't be changed later." },
      { name: "label", label: "Description", type: "text", required: true },
      { name: "kind", label: "Gives", type: "select", required: true, options: [{ value: "percent", label: "A percentage off" }, { value: "fixed", label: "An amount off" }, { value: "delivery", label: "Free delivery" }] },
      { name: "value", label: "Percent or dollars off", type: "number", required: true, help: "Enter 0 for free delivery." },
      { name: "min", label: "Smallest order ($)", type: "number" },
    ],
    check: (p) => {
      if (p.kind === "percent" && Number(p.value) > 100) throw new UserError("A percentage can't be more than 100.");
    },
  },
  {
    kind: "giftcard", label: "Issued gift cards", singular: "Gift card", idKey: "code", titleKey: "code", seed: () => [], columns: [{ key: "stock", label: "Balance", cents: true }, { key: "value", label: "Bought for", cents: true }],
    fields: [
      { name: "stock", label: "Balance ($)", type: "number", required: true, scale: 100, help: "Lower this when someone spends it in the restaurant." },
      { name: "to", label: "For", type: "text" },
      { name: "toEmail", label: "Their email", type: "text" },
    ],
  },
  {
    kind: "experience", label: "Gift experiences", singular: "Experience", idKey: "id", titleKey: "name", seed: () => seed.experience, blank: () => ({}), columns: [{ key: "value", label: "Price", money: true }],
    fields: [name, { name: "value", label: "Price ($)", type: "number", required: true, min: 1 }, { name: "blurb", label: "Description", type: "text", required: true }],
  },
  {
    kind: "space", label: "Private rooms", singular: "Room", idKey: "id", titleKey: "name", seed: () => seed.space, blank: () => ({}), columns: [{ key: "seated", label: "Seated" }],
    fields: [
      name, description,
      { name: "seated", label: "Seated guests", type: "number", required: true, min: 1 },
      { name: "standing", label: "Standing guests", type: "number" },
      { name: "minSpend", label: "Minimum spend ($)", type: "number" },
      { name: "perPerson", label: "Price per guest ($)", type: "number", help: "Shown instead of the minimum spend." },
      { name: "features", label: "Features", type: "list", required: true, help: "One per line." },
      requiredImage,
    ],
  },
  {
    kind: "faq", label: "Questions", singular: "Question", idKey: "id", titleKey: "question", seed: () => seed.faq, blank: () => ({}), columns: [],
    fields: [{ name: "question", label: "Question", type: "text", required: true }, { name: "answer", label: "Answer", type: "textarea", required: true }],
  },
  {
    kind: "travel", label: "Getting here", singular: "Note", idKey: "id", titleKey: "title", seed: () => seed.travel, columns: [],
    fields: [{ name: "title", label: "Title", type: "text", required: true }, { name: "body", label: "Text", type: "textarea", required: true }],
  },
  {
    kind: "press", label: "Press quotes", singular: "Press quote", idKey: "id", titleKey: "outlet", seed: () => [], blank: () => ({}), columns: [],
    fields: [{ name: "outlet", label: "Publication", type: "text", required: true }, { name: "quote", label: "Quote", type: "textarea", required: true, help: "Only quotes that were really published." }],
  },
];

/* ----------------------------------------------------------------- records */

const cents = (n: number) => formatPrice(n, { cents: true });

function summary(r: SiteRecord) {
  if (r.kind === "table") {
    const d = r.data as unknown as TableData;
    return [
      { label: "When", value: `${formatLongDate(parseISODate(d.date))}, ${formatTime(d.time)}` },
      { label: "Guests", value: String(d.party) },
      { label: "Seating", value: d.areaName },
      ...(d.occasion ? [{ label: "Occasion", value: d.occasion }] : []),
      ...(d.dietary.length ? [{ label: "Dietary needs", value: d.dietary.join(", ") }] : []),
      ...(d.notes ? [{ label: "Notes", value: d.notes }] : []),
    ];
  }
  if (r.kind === "ticket") {
    const d = r.data as unknown as TicketData;
    return [
      { label: "Event", value: d.eventName },
      { label: "When", value: `${formatLongDate(parseISODate(d.date))}, ${formatTime(d.start)}` },
      { label: "Seats", value: `${d.qty} × ${cents(d.price)}` },
      ...(d.giftCredit ? [{ label: "Paid with a gift card", value: cents(d.giftCredit) }] : []),
    ];
  }
  if (r.kind === "gift") {
    const d = r.data as unknown as GiftData;
    return [
      { label: "Gift", value: d.label },
      { label: "To", value: `${d.to} (${d.toEmail})` },
      { label: "Send on", value: formatLongDate(parseISODate(d.deliverOn)) },
      ...(d.message ? [{ label: "Note", value: d.message }] : []),
      ...(d.giftCode ? [{ label: "Code", value: d.giftCode }] : []),
      ...(d.delivery ? [{ label: "Email to them", value: d.delivery === "emailed" ? "Sent" : "Not sent: no mail server, or it failed. Pass the code on yourself." }] : []),
    ];
  }
  const d = r.data as unknown as OrderData;
  return [
    { label: d.fulfilment === "delivery" ? "Delivery" : "Pickup", value: d.slot ? `${formatDate(parseISODate(d.slot.date))}, ${formatTime(d.slot.time)}` : "As soon as possible" },
    ...(d.address ? [{ label: "Deliver to", value: [d.address.street, d.address.zone, d.address.instructions].filter(Boolean).join("\n") }] : []),
    ...d.lines.map((l) => ({ label: `${l.qty} × ${l.name}${l.options.length ? ` (${l.options.join(", ")})` : ""}${l.note ? `, note: ${l.note}` : ""}`, value: cents(l.unit * l.qty) })),
    ...(d.discount ? [{ label: `Discount (${d.promo})`, value: `−${cents(d.discount)}` }] : []),
    ...(d.fulfilment === "delivery" ? [{ label: "Delivery fee", value: cents(d.delivery) }] : []),
    { label: "Tax", value: cents(d.tax) },
    ...(d.tip ? [{ label: "Tip", value: cents(d.tip) }] : []),
    ...(d.giftCredit ? [{ label: "Paid with a gift card", value: cents(d.giftCredit) }] : []),
    ...(d.pay === "counter" ? [{ label: "To pay at pickup", value: money(r.total - Math.round(d.giftCredit * 100)) }] : []),
  ];
}

const later = { drafts: () => import("./drafts"), gifts: () => import("./gifts"), settings: () => import("./settings") };

export const app: AppConfig = {
  key: "fiamma",
  currency: "USD",
  locale: "en-US",
  records: [
    { kind: "table", label: "Table bookings", singular: "Booking", prefix: "RSV", statuses: ["confirmed", "seated", "completed", "no-show"] },
    { kind: "order", label: "Food orders", singular: "Order", prefix: "FM", statuses: orderStatuses },
    { kind: "ticket", label: "Event seats", singular: "Event booking", prefix: "EVT", statuses: ["confirmed", "attended"] },
    { kind: "gift", label: "Gift card sales", singular: "Gift card", prefix: "GFT", statuses: ["confirmed", "sent"] },
  ],
  reviews: "site",
  policies,
  settings,
  catalog,
  // Loaded when needed, because these files depend on this one.
  drafts: {
    table: async (i: Item) => (await later.drafts()).tableDraft(i),
    order: async (i: Item) => (await later.drafts()).orderDraft(i),
    ticket: async (i: Item) => (await later.drafts()).ticketDraft(i),
    gift: async (i: Item) => (await later.drafts()).giftDraft(i),
  },
  summary,
  resultPath: (r) => (r.kind === "order" ? `/track/?order=${r.code}&key=${r.token}` : `/booking/?code=${r.code}&key=${r.token}`),
  canCancel: async (r) => {
    const now = wallClock((await (await later.settings()).getSettings()).timezone);
    if (r.kind === "table") return r.status === "confirmed" && canStillCancel(String(r.data.date), String(r.data.time), now);
    if (r.kind === "ticket") return r.status === "confirmed" && String(r.data.date) > toISODate(new Date(now.getTime() + 2 * 86400_000));
    return r.kind === "order" && r.status === orderStatuses[0];
  },
  onConfirmed: async (r) => {
    if (r.kind === "gift") await (await later.gifts()).processGift(r.id);
  },
  onCancelled: async (r) => {
    if (r.kind === "gift") await (await later.gifts()).blockGiftCard(r);
  },
  onTick: async () => (await later.gifts()).processDueGifts(),
};
