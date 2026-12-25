import "server-only";

import { seasons } from "@/lib/availability";
import { cancelFee, type SpaData, type StayData, type TableData } from "@/lib/bookings";
import { tastingMenus, venues } from "@/lib/dining";
import { experiences, offers } from "@/lib/experiences";
import { film } from "@/lib/media";
import { extras, ratePlans, rooms } from "@/lib/rooms";
import { arrivals } from "@/lib/site";
import { categories, treatments } from "@/lib/spa";
import { facts, faqs, history, journal, sections } from "@/lib/story";
import { formatLongDate, formatPrice, formatTime, parseISODate, pluralize, startOfDay, toISODate, toMinutes, wallClock } from "@/lib/utils";

import { run } from "./db";
import { policies } from "./policies";
import { UserError, type AppConfig, type Field, type Item, type SettingField, type SiteRecord } from "./types";

/* ------------------------------------------------- what the site ships with */

/** Descriptions of the sample photos, for screen readers. Uploaded photos use the item's name. */
export const photoAlts: Record<string, string> = {};

const plain = <T extends { image: string; imageAlt?: string }>(list: T[]) =>
  structuredClone(list).map(({ imageAlt, ...x }) => {
    if (imageAlt) photoAlts[x.image] = imageAlt;
    return x;
  });

// Copied now, before the live data replaces these arrays.
const seed = {
  room: structuredClone(rooms).map(({ images, ...r }) => {
    for (const i of images) photoAlts[i.src] = i.alt;
    return { ...r, photos: images.map((i) => i.src) };
  }),
  rate: structuredClone(ratePlans),
  season: structuredClone(seasons),
  extra: structuredClone(extras),
  venue: plain(venues),
  menu: structuredClone(tastingMenus),
  treatment: structuredClone(treatments),
  experience: plain(experiences),
  offer: plain(offers),
  section: structuredClone(sections),
  fact: structuredClone(facts),
  history: structuredClone(history),
  journal: plain(journal),
  faq: structuredClone(faqs),
  arrival: structuredClone(arrivals),
};

/* ---------------------------------------------------------------- settings */

const CONTACT = "Contact details";
const STORY = "About the hotel";
const STAYS = "Stays";
const TABLES = "Restaurant and spa bookings";

const time = { test: /^([01]\d|2[0-3]):[0-5]\d$/, message: "use 24-hour time, like 15:00." };
const monthDay = { test: /^((0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]))?$/, message: "use month-day, like 01-05 for 5 January, or leave it empty." };

const settings: SettingField[] = [
  { key: "name", label: "Hotel name", group: CONTACT, value: "Maison Solenne", sample: true },
  { key: "short", label: "Name in the logo", group: CONTACT, value: "Solenne", sample: true, help: "Short, one word if you can." },
  { key: "legal_name", label: "Registered business name", group: CONTACT, value: "Maison Solenne (sample)", sample: true, help: "Shown on the policy pages." },
  { key: "email", label: "Email", group: CONTACT, value: "reservations@maisonsolenne.example", sample: true, help: "Shown on the site. New bookings and messages are sent here." },
  { key: "concierge", label: "Concierge email", group: CONTACT, value: "concierge@maisonsolenne.example", sample: true, help: "Shown on the contact page." },
  { key: "phone", label: "Phone", group: CONTACT, value: "+33 4 93 01 19 12", sample: true },
  { key: "phone_hours", label: "When the phone is answered", group: CONTACT, value: "daily 08:00 – 22:00", sample: true },
  { key: "address", label: "Address", group: CONTACT, type: "textarea", value: "1 Chemin des Falaises Blanches\n06230 Cap Solenne\nCôte d'Azur\nFrance", sample: true, help: "One part per line." },
  { key: "instagram", label: "Instagram link", group: CONTACT, value: "", help: "Leave empty to hide it." },
  { key: "pinterest", label: "Pinterest link", group: CONTACT, value: "", help: "Leave empty to hide it." },
  { key: "maps", label: "Google Maps link", group: CONTACT, value: "", help: "Leave empty to search for the address instead." },
  { key: "tagline", label: "Tagline", group: STORY, value: "A palace on the white cliffs of the Riviera", sample: true },
  { key: "description", label: "Description for search engines", group: STORY, type: "textarea", value: "Maison Solenne is a Belle Époque palace hotel at the tip of Cap Solenne on the Côte d'Azur: rooms and suites above the sea, two restaurants, a cliffside spa and seven hectares of gardens.", sample: true },
  { key: "place", label: "Place", group: STORY, value: "Cap Solenne", sample: true, help: "The town or area, used in short captions." },
  { key: "established", label: "Open since", group: STORY, value: "1912", sample: true, help: "A year." },
  { key: "stars", label: "Star rating", group: STORY, type: "number", value: "5", sample: true, help: "Your official rating. Enter 0 to leave it out." },
  { key: "timezone", label: "Time zone", group: STAYS, type: "timezone", value: "Europe/Paris", sample: true, help: "For example Asia/Dhaka. All dates and times follow this clock." },
  { key: "check_in", label: "Check-in from", group: STAYS, value: "15:00", pattern: time },
  { key: "check_out", label: "Check-out by", group: STAYS, value: "12:00", pattern: time },
  { key: "closed_from", label: "Closed every year from", group: STAYS, value: "01-05", pattern: monthDay, help: "Month-day, like 01-05 for 5 January. Leave both empty if you never close." },
  { key: "closed_to", label: "Closed every year until", group: STAYS, value: "02-12", pattern: monthDay, help: "The last closed day." },
  { key: "closed_dates", label: "Extra closed days", group: STAYS, type: "textarea", value: "", pattern: { test: /^(\d{4}-\d{2}-\d{2}(\s+|$))*$/, message: "put one date per line, like 2027-01-01." }, help: "One date per line, like 2027-01-01." },
  { key: "weekend_percent", label: "Added on Friday and Saturday nights (%)", group: STAYS, type: "number", value: "10" },
  { key: "city_tax", label: "Tourist tax per adult, per night (€)", group: STAYS, type: "number", value: "6.25", sample: true, help: "Set by your town. Check the current amount." },
  { key: "table_cancel_hours", label: "Tables: free to cancel until, in hours before", group: TABLES, type: "number", value: "2" },
  { key: "spa_rooms", label: "Treatment rooms", group: TABLES, type: "number", value: "7", help: "How many treatments can run at the same time." },
  { key: "spa_first", label: "First treatment", group: TABLES, value: "09:00", pattern: time },
  { key: "spa_last", label: "Last treatment starts", group: TABLES, value: "19:00", pattern: time },
  { key: "spa_cancel_hours", label: "Treatments: free to cancel until, in hours before", group: TABLES, type: "number", value: "6" },
];

/* --------------------------------------------------------------- catalogue */

const choices = (values: readonly string[]) => values.map((value) => ({ value, label: value }));
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((label, i) => ({ value: String(i), label }));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((label, i) => ({ value: String(i + 1), label }));
const name: Field = { name: "name", label: "Name", type: "text", required: true };
const title: Field = { name: "title", label: "Title", type: "text", required: true };
const detail: Field = { name: "detail", label: "Description", type: "textarea", required: true };
const price: Field = { name: "price", label: "Price (€)", type: "number", required: true };
const image: Field = { name: "image", label: "Photo", type: "images", required: true, single: true, help: "Only the first photo is used." };
const priceColumn = { key: "price", label: "Price", money: true };

const catalog: AppConfig["catalog"] = [
  {
    kind: "room", label: "Rooms and suites", singular: "Room type", idKey: "slug", titleKey: "name", seed: () => seed.room, blank: () => ({}),
    columns: [{ key: "keys", label: "Rooms" }, { key: "rate", label: "Per night", money: true }],
    check: (r) => {
      if (Number(r.maxAdults) > Number(r.sleeps)) throw new UserError("Adults can't be more than the number of guests it sleeps.");
    },
    fields: [
      name,
      { name: "french", label: "Small line above the name", type: "text", help: "The house uses the name in French. Leave empty to show nothing." },
      { name: "kind", label: "Type", type: "select", required: true, options: choices(["Room", "Suite", "Pavilion"]) },
      { name: "view", label: "View", type: "select", required: true, options: choices(["Garden", "Sea", "Cliff"]) },
      { name: "keys", label: "How many you have", type: "number", required: true, help: "The site stops selling a night once this many are booked. Lower it if some are out of use." },
      { name: "rate", label: "Rate per night (€)", type: "number", required: true, min: 1, help: "Before the season and weekend adjustments." },
      { name: "sleeps", label: "Sleeps, children included", type: "number", required: true, min: 1 },
      { name: "maxAdults", label: "Most adults", type: "number", required: true, min: 1 },
      { name: "size", label: "Size (m²)", type: "number", required: true, min: 1 },
      { name: "beds", label: "Beds", type: "text", required: true },
      { name: "floor", label: "Where it is", type: "text", required: true },
      { name: "summary", label: "One-line summary", type: "text", required: true },
      { name: "story", label: "Description", type: "textarea", required: true },
      { name: "highlights", label: "Highlights", type: "list", required: true, help: "One per line." },
      { name: "amenities", label: "Amenities", type: "list", required: true, help: "One per line." },
      { name: "photos", label: "Photos", type: "images", required: true, help: "The first is the main one. Four or more look best." },
      { name: "plan", label: "Drawn floor plan", type: "select", options: ["garden", "sea", "junior", "belle", "pavilion", "solenne"].map((value) => ({ value, label: `Sample plan: ${value}` })), help: "Sample drawings. Choose None unless one matches your room." },
    ],
  },
  {
    kind: "season", label: "Seasons", singular: "Season", idKey: "id", titleKey: "label", seed: () => seed.season, blank: () => ({}), columns: [{ key: "percent", label: "% of the rate" }],
    fields: [
      { name: "label", label: "Name", type: "text", required: true },
      { name: "months", label: "Months", type: "multi", required: true, options: MONTHS, help: "If two seasons share a month, the first in the list counts. A month without a season uses the normal rate." },
      { name: "percent", label: "Percent of the normal rate", type: "number", required: true, min: 1, max: 1000, help: "100 is the normal rate, 120 is 20% more." },
      { name: "minStay", label: "Shortest stay, in nights", type: "number", min: 1, max: 28 },
    ],
  },
  {
    kind: "rate", label: "Rate plans", singular: "Rate plan", idKey: "id", titleKey: "name", seed: () => seed.rate, columns: [{ key: "percent", label: "% of the rate" }],
    fields: [
      name,
      { name: "description", label: "Short description", type: "text", required: true },
      { name: "percent", label: "Percent of the room rate", type: "number", required: true, min: 1, max: 1000 },
      { name: "perNight", label: "Extra per night (€)", type: "number" },
      { name: "supplementLabel", label: "What the extra is called on the bill", type: "text" },
      { name: "minNights", label: "Shortest stay, in nights", type: "number", min: 1, max: 28 },
      { name: "refundable", label: "Can be cancelled for free up to a point", type: "checkbox", help: "If not ticked, guests pay when they book and get nothing back." },
      { name: "freeDays", label: "Free to cancel until, in days before arrival", type: "number" },
      { name: "lateNights", label: "Nights charged after that", type: "number", min: 1 },
      { name: "payAtHotel", label: "Guests may pay at the hotel", type: "checkbox" },
      { name: "policyNote", label: "Anything else about cancelling", type: "textarea" },
    ],
    check: (p) => {
      if (!p.refundable && p.payAtHotel) throw new UserError("A rate that can't be cancelled has to be paid when booking. Untick “may pay at the hotel”.");
    },
  },
  {
    kind: "extra", label: "Extras", singular: "Extra", idKey: "id", titleKey: "name", seed: () => seed.extra, blank: () => ({}), columns: [priceColumn, { key: "unit", label: "Per" }],
    fields: [name, { ...detail, type: "text" }, price, { name: "unit", label: "Charged per", type: "select", required: true, options: [{ value: "stay", label: "Stay" }, { value: "night", label: "Night" }, { value: "person", label: "Guest" }] }, { name: "group", label: "Shown under", type: "select", required: true, options: choices(["Arrival", "In your room", "During your stay"]) }],
  },
  {
    kind: "offer", label: "Offers", singular: "Offer", idKey: "id", titleKey: "name", seed: () => seed.offer, blank: () => ({}), columns: [],
    fields: [
      name,
      { name: "tagline", label: "Tagline", type: "text", required: true },
      detail,
      { name: "terms", label: "Terms", type: "text", required: true },
      { name: "plan", label: "Rate plan", type: "select", required: true, options: seed.rate.map((r) => ({ value: r.id, label: r.name })) },
      { name: "freeNight", label: "Free night", type: "number", min: 2, max: 28, help: "Enter 4 to make the fourth night free. Leave empty if there's no free night." },
      { name: "months", label: "Arrival months for the free night", type: "multi", options: MONTHS, help: "Leave all empty for the whole year." },
      image,
    ],
  },
  {
    kind: "venue", label: "Restaurants and bars", singular: "Venue", idKey: "id", titleKey: "name", seed: () => seed.venue, blank: () => ({}), columns: [{ key: "seats", label: "Seats online" }],
    check: (v) => {
      if ((v.slots as string[]).some((s) => !time.test.test(s))) throw new UserError("Sittings: use 24-hour times, like 19:30.");
    },
    fields: [
      name,
      { name: "kind", label: "What it is", type: "text", required: true, help: "For example: Gastronomic restaurant" },
      { name: "hours", label: "Hours, in words", type: "text", required: true },
      { name: "dress", label: "Dress", type: "text", required: true },
      { name: "summary", label: "One-line summary", type: "text", required: true },
      { name: "story", label: "Description", type: "textarea", required: true },
      { name: "slots", label: "Sittings", type: "list", required: true, help: "One time per line, like 19:30." },
      { name: "seats", label: "Seats you take online bookings for", type: "number", required: true, min: 1, help: "At any one time. A booking holds its seats for two hours." },
      { name: "maxParty", label: "Largest group online", type: "number", required: true, min: 1 },
      { name: "closedDays", label: "Closed on", type: "multi", options: WEEKDAYS },
      { name: "months", label: "Only open in", type: "multi", options: MONTHS, help: "Leave all empty if it's open all year." },
      image,
      { name: "film", label: "Film instead of the photo", type: "select", options: Object.keys(film).map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) })) },
    ],
  },
  {
    kind: "menu", label: "Tasting menus", singular: "Menu", idKey: "id", titleKey: "name", seed: () => seed.menu, blank: () => ({}), columns: [priceColumn],
    fields: [name, price, { name: "pairing", label: "Wine pairing (€)", type: "number" }, { name: "courses", label: "Courses", type: "list", required: true, help: "One per line." }],
  },
  {
    kind: "treatment", label: "Spa treatments", singular: "Treatment", idKey: "id", titleKey: "name", seed: () => seed.treatment, blank: () => ({}), columns: [{ key: "minutes", label: "Minutes" }, priceColumn],
    fields: [name, { name: "category", label: "Type", type: "select", required: true, options: choices(categories) }, { name: "minutes", label: "Length in minutes", type: "number", required: true, min: 15, max: 480 }, price, detail, { name: "signature", label: "Mark as a signature treatment", type: "checkbox" }],
  },
  {
    kind: "experience", label: "Experiences", singular: "Experience", idKey: "id", titleKey: "name", seed: () => seed.experience, blank: () => ({}), columns: [priceColumn],
    fields: [name, { name: "place", label: "Where", type: "text", required: true }, { name: "duration", label: "How long", type: "text", required: true }, { name: "season", label: "When", type: "text", required: true }, price, { name: "per", label: "Price is per", type: "select", required: true, options: [{ value: "guest", label: "Guest" }, { value: "group", label: "Group" }] }, detail, image],
  },
  {
    kind: "section", label: "Page texts", singular: "Text", idKey: "id", titleKey: "name", seed: () => seed.section, columns: [{ key: "title", label: "Title" }],
    fields: [
      { name: "eyebrow", label: "Small line above", type: "text" },
      title,
      { name: "accent", label: "End of the title, in italics", type: "text" },
      { name: "body", label: "Text", type: "textarea" },
      { name: "description", label: "Description for search engines", type: "textarea", help: "Only used for whole pages." },
    ],
  },
  {
    kind: "fact", label: "Numbers", singular: "Number", idKey: "id", titleKey: "label", seed: () => seed.fact, columns: [{ key: "value", label: "Number" }],
    fields: [{ name: "value", label: "Number", type: "number", required: true }, { name: "suffix", label: "Unit", type: "text" }, { name: "label", label: "What it counts", type: "text", required: true }],
  },
  {
    kind: "history", label: "History", singular: "Moment", idKey: "id", titleKey: "title", seed: () => seed.history, blank: () => ({}), columns: [{ key: "year", label: "Year" }],
    fields: [{ name: "year", label: "Year", type: "text", required: true }, title, { name: "body", label: "Text", type: "textarea", required: true }],
  },
  {
    kind: "journal", label: "Journal", singular: "Story", idKey: "id", titleKey: "title", seed: () => seed.journal, blank: () => ({}), columns: [],
    fields: [title, { name: "kicker", label: "Topic", type: "text", required: true }, image],
  },
  {
    kind: "faq", label: "Questions", singular: "Question", idKey: "id", titleKey: "question", seed: () => seed.faq, blank: () => ({}), columns: [{ key: "page", label: "Page" }],
    fields: [{ name: "page", label: "Shown on", type: "select", required: true, options: [{ value: "contact", label: "Contact page" }, { value: "spa", label: "Spa page" }] }, { name: "question", label: "Question", type: "text", required: true }, { name: "answer", label: "Answer", type: "textarea", required: true }],
  },
  {
    kind: "arrival", label: "Getting here", singular: "Way to arrive", idKey: "id", titleKey: "mode", seed: () => seed.arrival, blank: () => ({}), columns: [{ key: "time", label: "Time" }],
    fields: [{ name: "mode", label: "How", type: "text", required: true, help: "For example: By car" }, { name: "time", label: "How long", type: "text", required: true }, detail],
  },
];

/* ----------------------------------------------------------------- records */

const euros = (n: number) => formatPrice(n, { cents: true });

/** What the guest still owes at the hotel, in cents. */
export const owedAtHotel = (r: SiteRecord) => (r.payment_status === "none" ? r.total : r.total - r.due);

function summary(r: SiteRecord) {
  if (r.kind === "table") {
    const d = r.data as unknown as TableData;
    return [
      { label: "Where", value: d.venueName },
      { label: "When", value: `${formatLongDate(parseISODate(d.date))}, ${formatTime(d.time)}` },
      { label: "Guests", value: String(d.party) },
      ...(d.notes ? [{ label: "Notes", value: d.notes }] : []),
    ];
  }
  if (r.kind === "spa") {
    const d = r.data as unknown as SpaData;
    return [
      { label: "Treatment", value: `${d.treatmentName}, ${d.minutes} minutes` },
      { label: "When", value: `${formatLongDate(parseISODate(d.date))}, ${formatTime(d.time)}` },
      { label: "Guests", value: String(d.guests) },
      { label: "Therapist", value: d.therapist },
      { label: "Payment", value: "At the spa" },
    ];
  }
  const d = r.data as unknown as StayData;
  return [
    { label: "Room", value: d.roomName },
    { label: "Arrival", value: `${formatLongDate(parseISODate(d.checkIn))}${d.arrival ? `, around ${d.arrival}` : ""}` },
    { label: "Departure", value: formatLongDate(parseISODate(d.checkOut)) },
    { label: "Guests", value: `${pluralize(d.adults, "adult")}${d.children ? `, ${pluralize(d.children, "child", "children")}` : ""}` },
    { label: `${d.planName}, ${pluralize(d.nights, "night")}`, value: euros(d.roomTotal) },
    ...(d.planSupplement ? [{ label: d.supplementLabel, value: euros(d.planSupplement) }] : []),
    ...(d.offer ? [{ label: d.offer.name, value: `−${euros(d.offer.amount)}` }] : []),
    ...d.extras.map((x) => ({ label: x.qty > 1 ? `${x.name} × ${x.qty}` : x.name, value: euros(x.amount) })),
    { label: "Tourist tax", value: euros(d.cityTax) },
    ...(owedAtHotel(r) > 0 && r.status !== "cancelled" ? [{ label: "To pay at the hotel", value: euros(owedAtHotel(r) / 100) }] : []),
    ...(d.occasion ? [{ label: "Occasion", value: d.occasion }] : []),
    ...(d.requests ? [{ label: "Requests", value: d.requests }] : []),
    ...(d.country ? [{ label: "Country", value: d.country }] : []),
    { label: "Cancellation terms", value: d.policy },
    ...(d.cancelFee !== undefined ? [{ label: "Cancellation fee", value: d.cancelFee ? euros(d.cancelFee) : "None" }] : []),
  ];
}

const later = { drafts: () => import("./drafts"), settings: () => import("./settings") };

async function hotelSettings() {
  const s = await (await later.settings()).getSettings();
  return { s, now: wallClock(s.timezone) };
}

/** Whether a booking for \`date\` and \`time\` is still at least \`hours\` away. */
const hoursAway = (date: string, at: string, now: Date) => (parseISODate(date).getTime() + toMinutes(at) * 60_000 - now.getTime()) / 3_600_000;

export const app: AppConfig = {
  key: "solenne",
  currency: "EUR",
  locale: "en-GB",
  records: [
    { kind: "stay", label: "Stays", singular: "Stay", prefix: "MS", statuses: ["confirmed", "checked in", "completed", "no-show"] },
    { kind: "table", label: "Tables", singular: "Table", prefix: "TB", statuses: ["confirmed", "seated", "completed", "no-show"] },
    { kind: "spa", label: "Spa bookings", singular: "Spa booking", prefix: "SP", statuses: ["confirmed", "completed", "no-show"] },
  ],
  reviews: "site",
  policies,
  settings,
  catalog,
  // Loaded when needed, because that file depends on this one.
  drafts: {
    stay: async (i: Item) => (await later.drafts()).stayDraft(i),
    table: async (i: Item) => (await later.drafts()).tableDraft(i),
    spa: async (i: Item) => (await later.drafts()).spaDraft(i),
  },
  summary,
  resultPath: (r) => `/reservation/?code=${r.code}&key=${r.token}`,
  canCancel: async (r) => {
    if (r.status !== "confirmed") return false;
    const { s, now } = await hotelSettings();
    if (r.kind === "stay") return String(r.data.checkIn) > toISODate(now);
    return hoursAway(String(r.data.date), String(r.data.time), now) >= Number(r.kind === "table" ? s.table_cancel_hours : s.spa_cancel_hours);
  },
  onCancelled: async (r) => {
    if (r.kind !== "stay") return;
    const { now } = await hotelSettings();
    // A stay that was never confirmed costs nothing to cancel.
    const fee = r.status === "confirmed" ? cancelFee(r.data as unknown as StayData, r.total / 100, startOfDay(now)) : 0;
    await run("update records set data = json_set(data, '$.cancelFee', ?) where id = ?", [fee, r.id]);
  },
};
