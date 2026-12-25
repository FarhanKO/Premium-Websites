import { addDays, formatTime, fromMinutes, startOfDay, toISODate, toMinutes } from "./utils";

/** Sample details. The owner replaces them in the admin, and lib/live.ts puts the saved ones here. */
export const site = {
  name: "Fiamma",
  tagline: "Wood-fired kitchen & wine bar",
  description:
    "Fiamma is a wood-fired Italian kitchen and natural wine bar in Old Harbour. Hand-rolled pasta, 72-hour dough, and a 900°F oak oven. Book a table, order for pickup, or plan an event.",
  established: "2014",
  chef: "Marco Bellini",
  chefQuote: "My grandmother cooked for twelve people every Sunday with one oven and no recipes. I'm still trying to cook like her.",
  chefStory: "",
  address: {
    street: "214 Lantern Row",
    area: "Old Harbour",
    city: "Harbour City",
  },
  phone: "(555) 014-2290",
  email: "ciao@fiamma.example",
  instagram: "",
  tiktok: "",
  maps: "",
  /** Tables, opening hours and events all run on this clock, wherever the visitor is. */
  timezone: "America/New_York",
  /** days we're shut that aren't in the weekly hours, as YYYY-MM-DD */
  closedDates: [] as string[],
  /** Online bookings above this size go to the events team. */
  maxOnlineParty: 8,
};

export const fullAddress = () => [site.address.street, site.address.area, site.address.city].filter(Boolean).join(", ");
export const phoneHref = () => `tel:${site.phone.replace(/[^\d+]/g, "")}`;

export const nav = [
  { href: "/menu/", label: "Menu" },
  { href: "/order/", label: "Order online" },
  { href: "/events/", label: "Events" },
  { href: "/gift-cards/", label: "Gift cards" },
  { href: "/visit/", label: "Visit" },
] as const;

export const socials = () =>
  [
    { label: "Instagram", href: site.instagram },
    { label: "TikTok", href: site.tiktok },
    { label: "Google Maps", href: site.maps },
  ].filter((x) => x.href);

/* ------------------------------------------------------------------ hours */

export type ServiceId = "brunch" | "lunch" | "dinner";

export type Session = { service: ServiceId; label: string; open: string; close: string };

/** Opening sessions keyed by weekday (0 = Sunday). Monday is our day off. */
export const openingHours: Record<number, Session[]> = {
  0: [
    { service: "brunch", label: "Brunch", open: "10:00", close: "15:00" },
    { service: "dinner", label: "Dinner", open: "17:00", close: "21:30" },
  ],
  1: [],
  2: [
    { service: "lunch", label: "Lunch", open: "12:00", close: "14:30" },
    { service: "dinner", label: "Dinner", open: "17:30", close: "22:00" },
  ],
  3: [
    { service: "lunch", label: "Lunch", open: "12:00", close: "14:30" },
    { service: "dinner", label: "Dinner", open: "17:30", close: "22:00" },
  ],
  4: [
    { service: "lunch", label: "Lunch", open: "12:00", close: "14:30" },
    { service: "dinner", label: "Dinner", open: "17:30", close: "22:30" },
  ],
  5: [
    { service: "lunch", label: "Lunch", open: "12:00", close: "15:00" },
    { service: "dinner", label: "Dinner", open: "17:30", close: "23:30" },
  ],
  6: [
    { service: "brunch", label: "Brunch", open: "10:00", close: "15:00" },
    { service: "dinner", label: "Dinner", open: "17:30", close: "23:30" },
  ],
};

export const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** What's on for a date: the weekly hours, unless we're shut that day. */
export const sessionsOn = (date: Date) => (site.closedDates.includes(toISODate(date)) ? [] : openingHours[date.getDay()]);

/** Week rows starting Monday, the way a menu card prints them. The arrays inside are the live ones. */
export const hoursTable = [1, 2, 3, 4, 5, 6, 0].map((day) => ({ day, name: weekdays[day], sessions: openingHours[day] }));

/** For example "Tue–Sun from 5:30 pm". */
export function serviceHours(service: ServiceId) {
  const week = [1, 2, 3, 4, 5, 6, 0];
  const on = week.map((d) => openingHours[d].find((s) => s.service === service));
  const runs: string[] = [];
  for (let i = 0; i < 7; i++) {
    if (!on[i]) continue;
    const start = i;
    while (on[i + 1]) i++;
    const short = (n: number) => weekdays[week[n]].slice(0, 3);
    runs.push(i === start ? short(i) : i === start + 1 ? `${short(start)} & ${short(i)}` : `${short(start)}–${short(i)}`);
  }
  const first = on.flatMap((s) => s?.open ?? []).sort()[0];
  return first ? `${runs.join(", ")} from ${formatTime(first)}` : "Not at the moment";
}

/** For example "Mondays", or an empty string when we're open all week. */
export const closedDays = () => [1, 2, 3, 4, 5, 6, 0].filter((d) => !openingHours[d].length).map((d) => `${weekdays[d]}s`).join(", ");

export type OpenState =
  | { open: true; session: Session; closesAt: string; closingSoon: boolean }
  | { open: false; next: { day: number; session: Session; daysAhead: number } | null };

export function getOpenState(now: Date): OpenState {
  const mins = now.getHours() * 60 + now.getMinutes();
  const today = sessionsOn(now);
  const current = today.find((s) => mins >= toMinutes(s.open) && mins < toMinutes(s.close));
  if (current) {
    return { open: true, session: current, closesAt: current.close, closingSoon: toMinutes(current.close) - mins <= 45 };
  }
  for (let ahead = 0; ahead < 21; ahead++) {
    const day = (now.getDay() + ahead) % 7;
    const sessions = sessionsOn(addDays(now, ahead)).filter((s) => ahead > 0 || toMinutes(s.open) > mins);
    if (sessions.length) return { open: false, next: { day, session: sessions[0], daysAhead: ahead } };
  }
  return { open: false, next: null };
}

/* ------------------------------------------------------------------ ordering */

export const ordering = {
  taxRate: 0.08,
  minDelivery: 25,
  /** minutes from now before the first pickup slot */
  leadTime: 25,
  slotEvery: 15,
  /** how many orders the kitchen takes for one 15-minute slot */
  perSlot: 8,
};

/** Seats and slots already taken, by resource name. Comes from the database. */
export const taken: Record<string, number> = {};
export const orderSlotKey = (iso: string, time: string) => `slot:${iso}:${time}`;

export type DeliveryZone = { id: string; name: string; fee: number; eta: string };

export const deliveryZones: DeliveryZone[] = [
  { id: "old-harbour", name: "Old Harbour", fee: 2.5, eta: "25–35 min" },
  { id: "riverside", name: "Riverside", fee: 3.5, eta: "30–40 min" },
  { id: "hill-quarter", name: "Hill Quarter", fee: 4.5, eta: "35–45 min" },
  { id: "northgate", name: "Northgate", fee: 5.5, eta: "40–55 min" },
];

export type PromoCode = { code: string; label: string; kind: "percent" | "fixed" | "delivery"; value: number; min?: number };

export const promoCodes: PromoCode[] = [
  { code: "CIAO10", label: "10% off your order", kind: "percent", value: 10 },
  { code: "PIZZANIGHT", label: "$5 off orders over $40", kind: "fixed", value: 5, min: 40 },
  { code: "FREEDELIVERY", label: "Free delivery", kind: "delivery", value: 0 },
];

export const tipOptions = [0, 10, 15, 20] as const;

/** Upcoming pickup/delivery windows from opening hours, starting `leadTime` from now. */
export function getOrderSlots(now: Date, limit = 24) {
  const slots: { date: Date; time: string; label: string; dayLabel: string; service: ServiceId }[] = [];
  const earliest = now.getHours() * 60 + now.getMinutes() + ordering.leadTime;
  for (let ahead = 0; ahead < 7 && slots.length < limit; ahead++) {
    const date = startOfDay(addDays(now, ahead));
    for (const session of sessionsOn(date)) {
      const start = toMinutes(session.open) + 15;
      const end = toMinutes(session.close) - 15;
      for (let m = start; m <= end && slots.length < limit; m += ordering.slotEvery) {
        if (ahead === 0 && m < earliest) continue;
        const time = fromMinutes(m);
        if ((taken[orderSlotKey(toISODate(date), time)] ?? 0) >= ordering.perSlot) continue;
        slots.push({
          service: session.service,
          date,
          time,
          label: time,
          dayLabel: ahead === 0 ? "Today" : ahead === 1 ? "Tomorrow" : weekdays[date.getDay()],
        });
      }
    }
  }
  return slots;
}
