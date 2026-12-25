import { site, taken } from "./site";
import { addDays, startOfDay, toISODate } from "./utils";

const u = (id: string) => `https://images.unsplash.com/${id}`;

export type Space = {
  id: string;
  name: string;
  seated: number;
  standing?: number;
  minSpend?: number;
  perPerson?: number;
  description: string;
  features: string[];
  image: string;
};

export const spaces: Space[] = [
  {
    id: "long-room",
    name: "The Long Room",
    seated: 24,
    standing: 40,
    minSpend: 1800,
    description: "Our private dining room. One long oak table under the skylight, with its own entrance and sound system.",
    features: ["Private entrance", "Screen & HDMI", "Set or family-style menus"],
    image: u("photo-1769638913500-4a0b6ac4561a"),
  },
  {
    id: "chefs-counter",
    name: "Chef's Counter",
    seated: 8,
    perPerson: 135,
    description: "Eight stools facing the oven. Chef Marco cooks a seven-course tasting menu in front of you.",
    features: ["Tasting menu", "Wine pairing +$85", "Dinner only, Wed–Sat"],
    image: u("photo-1577219491135-ce391730fb2c"),
  },
  {
    id: "cellar",
    name: "The Cellar",
    seated: 12,
    minSpend: 1200,
    description: "A candlelit table among 900 bottles. Our sommelier hosts the evening and opens something special.",
    features: ["Sommelier hosted", "Vertical tastings", "Very quiet"],
    image: u("photo-1578911373434-0cb395d2cbfb"),
  },
  {
    id: "terrace",
    name: "The Terrace",
    seated: 40,
    standing: 70,
    minSpend: 2500,
    description: "A heated, covered terrace above the harbour. Strung lights, olive trees and a pizza station on request.",
    features: ["Heated & covered", "Pizza station", "Year-round"],
    image: u("photo-1679394900352-05fd1ed3ed48"),
  },
  {
    id: "buyout",
    name: "Whole restaurant",
    seated: 90,
    standing: 160,
    minSpend: 9000,
    description: "The whole of Fiamma for weddings, launches and big birthdays. We'll plan it with you from the first menu tasting.",
    features: ["Dedicated planner", "Custom menus", "Live music welcome"],
    image: u("photo-1650338031221-ba71d1178d43"),
  },
];

/* ------------------------------------------------------------------ ticketed events */

/** Every week on that day, or only the weeks of the month listed in `nth` (1 = first). */
export type Recurrence = { weekday: number | string; nth?: (number | string)[] };

export type FiammaEvent = {
  id: string;
  name: string;
  kicker: string;
  description: string;
  includes: string[];
  price: number;
  capacity: number;
  start: string;
  durationMins: number;
  recurrence: Recurrence;
  image: string;
};

export const events: FiammaEvent[] = [
  {
    id: "pasta-class",
    name: "Hand-rolled pasta class",
    kicker: "Every Saturday",
    description: "Learn to make egg pasta and filled shapes with our pasta team, then sit down to eat what you made.",
    includes: ["2.5-hour class", "Lunch & a glass of wine", "Recipe cards to take home"],
    price: 95,
    capacity: 12,
    start: "11:00",
    durationMins: 150,
    recurrence: { weekday: 6 },
    image: u("photo-1642354571956-d77dfd9596bb"),
  },
  {
    id: "wine-supper",
    name: "Natural wine supper",
    kicker: "First Thursday of the month",
    description: "Five courses at one long table, each poured with a wine from a grower we visited this year.",
    includes: ["5 courses", "5 wine pairings", "Grower in conversation"],
    price: 120,
    capacity: 28,
    start: "19:00",
    durationMins: 180,
    recurrence: { weekday: 4, nth: [1] },
    image: u("photo-1601118964938-228a89955311"),
  },
  {
    id: "pizza-masterclass",
    name: "Pizza masterclass",
    kicker: "2nd & 4th Sundays",
    description: "Stretch, top and launch your own pizzas into the 900°F oven. Dough science explained without the jargon.",
    includes: ["Two pizzas each", "A dough ball to take home", "Spritz on arrival"],
    price: 85,
    capacity: 10,
    start: "15:00",
    durationMins: 120,
    recurrence: { weekday: 0, nth: [2, 4] },
    image: u("photo-1716237388463-14fdbfc0ca5e"),
  },
  {
    id: "long-table",
    name: "Sunday long table",
    kicker: "Every Sunday",
    description: "A family-style feast passed down one long table. Antipasti, two pastas, a roast and dessert. Come hungry.",
    includes: ["Family-style feast", "Bottomless focaccia", "Kids under 10 eat free"],
    price: 65,
    capacity: 24,
    start: "17:00",
    durationMins: 150,
    recurrence: { weekday: 0 },
    image: u("photo-1562050344-f7ad946cee35"),
  },
];

export function getEvent(id: string) {
  return events.find((e) => e.id === id);
}

function matches(date: Date, rule: Recurrence) {
  if (date.getDay() !== Number(rule.weekday)) return false;
  if (!rule.nth?.length) return true;
  return rule.nth.map(Number).includes(Math.floor((date.getDate() - 1) / 7) + 1);
}

/** Next `count` dates for an event, starting tomorrow. */
export function upcomingDates(event: FiammaEvent, from: Date, count = 3) {
  const out: Date[] = [];
  let d = startOfDay(addDays(from, 1));
  for (let i = 0; i < 120 && out.length < count; i++) {
    if (matches(d, event.recurrence) && !site.closedDates.includes(toISODate(d))) out.push(d);
    d = addDays(d, 1);
  }
  return out;
}

export const eventKey = (iso: string, id: string) => `event:${iso}:${id}`;

export const seatsLeft = (event: FiammaEvent, date: Date) => Math.max(0, event.capacity - (taken[eventKey(toISODate(date), event.id)] ?? 0));

export const eventTypes = ["Birthday", "Wedding or engagement", "Corporate dinner", "Product launch", "Rehearsal dinner", "Something else"];

export const budgets = ["Under $2,000", "$2,000 – $5,000", "$5,000 – $10,000", "$10,000+"];

/* ------------------------------------------------------------------ gift cards */

export const giftDesigns = [
  { id: "pomodoro", name: "Pomodoro" },
  { id: "basilico", name: "Basilico" },
  { id: "lino", name: "Lino" },
  { id: "notte", name: "Notte" },
] as const;

export type GiftDesign = (typeof giftDesigns)[number]["id"];

export const giftAmounts = [50, 100, 150, 250];

export type GiftExperience = { id: string; name: string; value: number; blurb: string };

export const giftExperiences: GiftExperience[] = [
  { id: "counter-for-two", name: "Chef's Counter for two", value: 270, blurb: "Seven courses at the counter, facing the oven." },
  { id: "pasta-class", name: "Pasta class", value: 95, blurb: "A Saturday morning with the pasta team, and lunch after." },
  { id: "wine-supper-two", name: "Wine supper for two", value: 240, blurb: "Five courses and five natural wines at the long table." },
];
