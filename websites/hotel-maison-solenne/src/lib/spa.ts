import { isClosed } from "./availability";
import { DAYS_AHEAD } from "./dining";
import { site, taken } from "./site";
import { addDays, fromMinutes, startOfDay, toISODate, toMinutes } from "./utils";

export const categories = ["Rituals", "Massage", "Face", "For two"] as const;

export type Treatment = {
  id: string;
  name: string;
  category: (typeof categories)[number];
  minutes: number;
  price: number;
  detail: string;
  signature?: boolean;
};

export const treatments: Treatment[] = [
  { id: "falaise", name: "Rituel de la Falaise", category: "Rituals", minutes: 120, price: 420, signature: true, detail: "Sea-salt and immortelle scrub, a warm seaweed wrap and a full massage with oil of the cape's wild rosemary." },
  { id: "neroli", name: "Néroli of Vallauris", category: "Rituals", minutes: 90, price: 330, detail: "Orange blossom steam, a slow lymphatic massage and a scalp treatment with warmed camellia oil." },
  { id: "deep", name: "Deep tissue", category: "Massage", minutes: 60, price: 220, detail: "Firm, focused work through the back, shoulders and legs; recommended after the cliff path." },
  { id: "provence", name: "Provençal lavender massage", category: "Massage", minutes: 75, price: 260, detail: "Long, flowing strokes with lavender from the Valensole plateau to slow the breath." },
  { id: "stones", name: "Warm basalt stones", category: "Massage", minutes: 90, price: 310, detail: "Smooth stones gathered from the house's own beach, warmed and worked along the spine." },
  { id: "lift", name: "Sculpting facial", category: "Face", minutes: 75, price: 290, signature: true, detail: "Buccal massage, cold jade and a peptide mask; visible lift with no needles." },
  { id: "glow", name: "Riviera glow", category: "Face", minutes: 50, price: 190, detail: "A gentle enzyme peel and hydrating mask for skin that has seen the sun." },
  { id: "duo", name: "Duo by the sea", category: "For two", minutes: 90, price: 620, detail: "Side-by-side massage in the double suite whose window opens over the water, followed by champagne in the hammam." },
  { id: "hammam", name: "Private hammam hour", category: "For two", minutes: 60, price: 280, detail: "The marble hammam reserved for you, with black soap, kessa gloves and mint tea." },
];

export function getTreatment(id: string) {
  return treatments.find((t) => t.id === id);
}

/** A treatment holds one treatment room for every half-hour it touches. */
export const spaKeys = (iso: string, time: string, minutes: number) =>
  Array.from({ length: Math.ceil(minutes / 30) }, (_, i) => `spa:${iso}:${fromMinutes(toMinutes(time) + i * 30)}`);

/** Start times on the half-hour, and whether a room is free for the whole treatment. */
export function spaSlots(t: Treatment, d: Date, now: Date) {
  const today = startOfDay(now);
  if (d < today || d > addDays(today, DAYS_AHEAD) || isClosed(d)) return [];
  const iso = toISODate(d);
  const earliest = iso === toISODate(now) ? now.getHours() * 60 + now.getMinutes() + 60 : 0;
  const first = toMinutes(site.spa.first);
  return Array.from({ length: Math.max(0, Math.floor((toMinutes(site.spa.last) - first) / 30) + 1) }, (_, i) => fromMinutes(first + i * 30)).map((time) => ({
    time,
    free: toMinutes(time) >= earliest && spaKeys(iso, time, t.minutes).every((k) => (taken[k] ?? 0) < site.spa.rooms),
  }));
}
