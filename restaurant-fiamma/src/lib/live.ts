import { events, giftAmounts, giftExperiences, spaces, type FiammaEvent, type GiftExperience, type Space } from "./events";
import { categories, dishes, specials, type Category, type Dish, type Special } from "./menu";
import { areas, type Area } from "./reservations";
import { deliveryZones, openingHours, ordering, promoCodes, site, taken, type DeliveryZone, type PromoCode, type Session } from "./site";

export type Faq = { id: string; question: string; answer: string };
export type Travel = { id: string; title: string; body: string };
export type Press = { id: string; outlet: string; quote: string };

export type LiveData = {
  categories: Category[];
  dishes: Dish[];
  specials: Special[];
  events: FiammaEvent[];
  spaces: Space[];
  experiences: GiftExperience[];
  zones: DeliveryZone[];
  promos: PromoCode[];
  areas: Area[];
  hours: { id: string; sessions: Session[] }[];
  faqs: Faq[];
  travel: Travel[];
  press: Press[];
  giftAmounts: number[];
  taken: Record<string, number>;
  ordering: Partial<typeof ordering>;
  site: Partial<typeof site>;
};

export const faqs: Faq[] = [];
export const travel: Travel[] = [];
export const press: Press[] = [];

const replace = <T,>(target: T[], next: T[]) => target.splice(0, target.length, ...next);

/** Swaps the data the site shipped with for what's in the database. */
export function applyLive(d: LiveData) {
  replace(categories, d.categories);
  replace(dishes, d.dishes);
  replace(specials, d.specials);
  replace(events, d.events);
  replace(spaces, d.spaces);
  replace(giftExperiences, d.experiences);
  replace(giftAmounts, d.giftAmounts);
  replace(deliveryZones, d.zones);
  replace(promoCodes, d.promos);
  replace(areas, d.areas);
  replace(faqs, d.faqs);
  replace(travel, d.travel);
  replace(press, d.press);
  for (const day of Object.keys(openingHours)) replace(openingHours[Number(day)], d.hours.find((h) => h.id === day)?.sessions ?? []);
  for (const k of Object.keys(taken)) delete taken[k];
  Object.assign(taken, d.taken);
  Object.assign(ordering, d.ordering);
  Object.assign(site, d.site);
}
