import "server-only";

import { cache } from "react";

import type { Season } from "@/lib/availability";
import type { TastingMenu, Venue } from "@/lib/dining";
import type { Experience, Offer } from "@/lib/experiences";
import { applyLive, type LiveData } from "@/lib/live";
import type { Extra, RatePlan, Room } from "@/lib/rooms";
import type { Arrival } from "@/lib/site";
import type { Treatment } from "@/lib/spa";
import type { Fact, Faq, HistoryEntry, JournalEntry, Section } from "@/lib/story";
import { toISODate, wallClock } from "@/lib/utils";

import { photoAlts } from "./app";
import { listCatalog } from "./catalog";
import { all } from "./db";
import { expireStale } from "./records";
import { getSettings } from "./settings";

/** Rooms, tables and treatment rooms booked from today on. */
async function takenFrom(today: string) {
  await expireStale();
  const rows = await all<{ resource: string; n: number }>("select resource, sum(units) as n from holds group by resource");
  // Names look like "room:2026-05-01:…", so the date is always the second part.
  return Object.fromEntries(rows.filter((r) => r.resource.split(":")[1] >= today).map((r) => [r.resource, Number(r.n)]));
}

const withAlt = <T extends { image: string }>(x: T) => ({ ...x, imageAlt: photoAlts[x.image] ?? "" });

/** Reads the current rooms, rates, bookings and words. Every page awaits this before it renders. */
export const loadLive = cache(async (): Promise<LiveData> => {
  const [rows, s] = await Promise.all([listCatalog(), getSettings()]);
  const of = <T,>(kind: string) => rows.filter((r) => r.kind === kind).map((r) => r.data as T);
  const data: LiveData = {
    rooms: of<Omit<Room, "images"> & { photos: string[] }>("room").map(({ photos, ...r }) => ({ ...r, images: photos.map((src) => ({ src, alt: photoAlts[src] ?? r.name })) })),
    ratePlans: of<RatePlan>("rate"),
    extras: of<Extra>("extra"),
    seasons: of<Season>("season"),
    venues: of<Venue>("venue").map(withAlt),
    menus: of<TastingMenu>("menu"),
    treatments: of<Treatment>("treatment"),
    experiences: of<Experience>("experience").map(withAlt),
    offers: of<Offer>("offer").map(withAlt),
    sections: of<Section>("section"),
    facts: of<Fact>("fact"),
    history: of<HistoryEntry>("history"),
    journal: of<JournalEntry>("journal").map(withAlt),
    faqs: of<Faq>("faq"),
    arrivals: of<Arrival>("arrival"),
    taken: await takenFrom(toISODate(wallClock(s.timezone))),
    site: {
      name: s.name,
      short: s.short,
      tagline: s.tagline,
      description: s.description,
      established: s.established,
      place: s.place,
      stars: Number(s.stars),
      phone: s.phone,
      phoneHours: s.phone_hours,
      email: s.email,
      concierge: s.concierge,
      address: s.address.split("\n").map((x) => x.trim()).filter(Boolean),
      instagram: s.instagram,
      pinterest: s.pinterest,
      maps: s.maps,
      timezone: s.timezone,
      checkIn: s.check_in,
      checkOut: s.check_out,
      closed: { from: s.closed_from, to: s.closed_to },
      closedDates: s.closed_dates.split(/\s+/).filter(Boolean),
      weekendPercent: Number(s.weekend_percent),
      cityTax: Number(s.city_tax),
      spa: { rooms: Number(s.spa_rooms), first: s.spa_first, last: s.spa_last, cancelHours: Number(s.spa_cancel_hours) },
      tableCancelHours: Number(s.table_cancel_hours),
    },
  };
  applyLive(data);
  return data;
});
