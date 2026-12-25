import { seasons, type Season } from "./availability";
import { tastingMenus, venues, type TastingMenu, type Venue } from "./dining";
import { experiences, offers, type Experience, type Offer } from "./experiences";
import { extras, ratePlans, rooms, totalKeys, type Extra, type RatePlan, type Room } from "./rooms";
import { arrivals, nav, site, taken, type Arrival } from "./site";
import { treatments, type Treatment } from "./spa";
import { facts, faqs, history, journal, sections, type Fact, type Faq, type HistoryEntry, type JournalEntry, type Section } from "./story";

export type LiveData = {
  rooms: Room[];
  ratePlans: RatePlan[];
  extras: Extra[];
  seasons: Season[];
  venues: Venue[];
  menus: TastingMenu[];
  treatments: Treatment[];
  experiences: Experience[];
  offers: Offer[];
  sections: Section[];
  facts: Fact[];
  history: HistoryEntry[];
  journal: JournalEntry[];
  faqs: Faq[];
  arrivals: Arrival[];
  taken: Record<string, number>;
  site: Partial<typeof site>;
};

const replace = <T,>(target: T[], next: T[]) => target.splice(0, target.length, ...next);

/** Swaps the data the site shipped with for what's in the database. */
export function applyLive(d: LiveData) {
  replace(rooms, d.rooms);
  replace(ratePlans, d.ratePlans);
  replace(extras, d.extras);
  replace(seasons, d.seasons);
  replace(venues, d.venues);
  replace(tastingMenus, d.menus);
  replace(treatments, d.treatments);
  replace(experiences, d.experiences);
  replace(offers, d.offers);
  replace(sections, d.sections);
  replace(facts, d.facts);
  replace(history, d.history);
  replace(journal, d.journal);
  replace(faqs, d.faqs);
  replace(arrivals, d.arrivals);
  for (const k of Object.keys(taken)) delete taken[k];
  Object.assign(taken, d.taken);
  Object.assign(site, d.site);
  const notes: Record<string, string> = { "/rooms": `${totalKeys()} rooms`, "/dining": venues.slice(0, 3).map((v) => v.name).join(" · "), "/spa": "Treatments", "/experiences": "Arranged by the concierge", "/the-house": `Since ${site.established}` };
  for (const n of nav) n.note = notes[n.href] ?? n.note;
}
