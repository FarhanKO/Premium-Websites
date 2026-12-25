import { isClosed } from "./availability";
import { film, img } from "./media";
import { taken } from "./site";
import { addDays, fromMinutes, startOfDay, toISODate, toMinutes } from "./utils";

export type Venue = {
  id: string;
  name: string;
  kind: string;
  hours: string;
  dress: string;
  summary: string;
  story: string;
  image: string;
  imageAlt?: string;
  /** half-hour slots a table can be requested for */
  slots: string[];
  maxParty: number;
  /** guests seated at one time through the website */
  seats: number;
  /** 0 = Sunday */
  closedDays: (number | string)[];
  /** months it's open, 1–12; empty for all year */
  months?: (number | string)[];
  /** a film to show instead of the photo */
  film?: keyof typeof film;
};

const range = (from: string, to: string) => {
  const out: string[] = [];
  const [fh, fm] = from.split(":").map(Number);
  const [th, tm] = to.split(":").map(Number);
  for (let m = fh * 60 + fm; m <= th * 60 + tm; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
};

export const venues: Venue[] = [
  {
    id: "belvedere",
    name: "Le Belvédère",
    kind: "Gastronomic restaurant",
    hours: "Dinner, Wednesday to Sunday, 19:30 – 22:00",
    dress: "Elegant. Jackets are appreciated, never required.",
    summary: "Fourteen tables above the sea and a kitchen led by chef Aurélien Varenne.",
    story:
      "Chef Aurélien Varenne cooks from a radius of eighty kilometres: line-caught fish from the fishermen of Villefranche, vegetables from the house potager, olive oil pressed three valleys inland. Two tasting menus change with the week's catch.",
    image: img.plateFish,
    imageAlt: "Fish with herbs and a pale sauce on a white plate",
    slots: range("19:30", "21:30"),
    maxParty: 8,
    seats: 28,
    closedDays: [1, 2],
    film: "kitchen",
  },
  {
    id: "terrasse",
    name: "La Terrasse",
    kind: "Riviera all-day dining",
    hours: "Breakfast 07:00 – 11:00 · Lunch 12:30 – 15:00 · Dinner 19:00 – 22:30",
    dress: "Relaxed. Swimwear is for the pool deck.",
    summary: "Under the parasol pines: breakfast, long lunches and the coast's best salade niçoise.",
    story:
      "The terrace runs the length of the south façade under umbrella pines. Breakfast is unhurried and served until eleven; lunch is grilled fish, cold rosé and pissaladière from the wood oven; dinner moves indoors only when the mistral insists.",
    image: img.plateSalmon,
    imageAlt: "A light plate of cured fish and flowers beside a glass of white wine",
    slots: range("12:30", "14:30").concat(range("19:00", "22:00")),
    maxParty: 12,
    seats: 60,
    closedDays: [],
  },
  {
    id: "bar",
    name: "Bar 1912",
    kind: "Cocktails & champagne",
    hours: "Daily, 17:00 – 01:00 · Piano from 21:00",
    dress: "Smart.",
    summary: "Green marble, a 1920s Steinway and the Riviera's longest champagne list.",
    story:
      "The bar has barely changed since the twenties: a curved counter of verde Alpi marble, low brass lamps and a Steinway that is played every evening from nine. Ask for the Solenne — gin, verjus, orange blossom and a little salt.",
    image: img.cocktail,
    imageAlt: "An amber cocktail on a polished bar",
    slots: range("18:00", "23:00"),
    maxParty: 6,
    seats: 24,
    closedDays: [],
    film: "champagne",
  },
  {
    id: "plage",
    name: "Le Club de Plage",
    kind: "Seasonal beach club",
    hours: "May to September, 10:00 – 19:00",
    dress: "Barefoot.",
    summary: "Forty steps down the rock: a deck, white loungers and grilled langouste at noon.",
    story:
      "Carved into the rocks below the house, the beach club opens with the first warm week of May. There are loungers on teak decking, a ladder straight into deep water and a small grill that does one thing well: whatever came in on the boats that morning.",
    image: img.seaLedge,
    imageAlt: "The edge of a stone deck above calm blue sea",
    slots: range("12:00", "15:00"),
    maxParty: 10,
    seats: 30,
    closedDays: [],
    months: [5, 6, 7, 8, 9],
  },
];

export type TastingMenu = { id: string; name: string; price: number; pairing?: number; courses: string[] };

export const tastingMenus: TastingMenu[] = [
  {
    id: "falaise",
    name: "Menu Falaise",
    price: 290,
    pairing: 180,
    courses: [
      "Gamberoni from San Remo, almond milk, cold verbena",
      "Courgette flower, brousse du Rove, black olive",
      "Red mullet, saffron bouillon, fennel from the potager",
      "Loup de ligne, beurre blanc with Bellet wine",
      "Pigeon from Mesnil, cherries, socca crisp",
      "Lemon of Menton, in three temperatures",
      "Mignardises and the house nougat",
    ],
  },
  {
    id: "jardin",
    name: "Menu Jardin",
    price: 240,
    pairing: 150,
    courses: [
      "First tomatoes, smoked water, basil oil",
      "Barbajuan of chard and sheep's ricotta",
      "Artichoke barigoule, preserved lemon",
      "Celeriac baked in clay, black truffle",
      "Strawberries from Carros, olive oil ice cream",
      "Mignardises and the house nougat",
    ],
  },
];

export function getVenue(id: string) {
  return venues.find((v) => v.id === id);
}

/* ---------------------------------------------------------------- tables */

/** How far ahead a table or a treatment can be booked. */
export const DAYS_AHEAD = 60;

export const venueOpen = (v: Venue, d: Date) => !isClosed(d) && !v.closedDays.some((x) => Number(x) === d.getDay()) && (!v.months?.length || v.months.some((m) => Number(m) === d.getMonth() + 1));

/** A table is kept for two hours, so it counts against four half-hours. */
export const tableKeys = (iso: string, venueId: string, time: string) => [0, 30, 60, 90].map((m) => `table:${iso}:${venueId}:${fromMinutes(toMinutes(time) + m)}`);

/** The day's sittings with the seats left at each; none when the venue is closed or the day is out of range. */
export function tableSlots(v: Venue, d: Date, now: Date) {
  const today = startOfDay(now);
  if (d < today || d > addDays(today, DAYS_AHEAD) || !venueOpen(v, d)) return [];
  const iso = toISODate(d);
  const earliest = iso === toISODate(now) ? now.getHours() * 60 + now.getMinutes() + 30 : 0;
  return v.slots.map((time) => ({
    time,
    left: toMinutes(time) < earliest ? 0 : Math.max(0, v.seats - Math.max(...tableKeys(iso, v.id, time).map((k) => taken[k] ?? 0))),
  }));
}
