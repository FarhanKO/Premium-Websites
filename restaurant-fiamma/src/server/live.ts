import "server-only";

import { after } from "next/server";
import { cache } from "react";

import type { FiammaEvent, GiftExperience, Space } from "@/lib/events";
import { applyLive, type Faq, type LiveData, type Press, type Travel } from "@/lib/live";
import type { Category, Dish, OptionGroup, Special } from "@/lib/menu";
import type { Area } from "@/lib/reservations";
import type { DeliveryZone, PromoCode, Session } from "@/lib/site";
import { toISODate, wallClock } from "@/lib/utils";

import { listCatalog, slugify } from "./catalog";
import { all } from "./db";
import { expireStale } from "./records";
import { getSettings } from "./settings";

type Stored = Dish & { optionSets?: string[] };
type StoredSet = Omit<OptionGroup, "options"> & { options: { label: string; price?: number }[] };

/** Seats and order slots taken from today on. */
async function takenFrom(today: string) {
  await expireStale();
  const rows = await all<{ resource: string; n: number }>("select resource, sum(units) as n from holds group by resource");
  // Names look like "table:2026-05-01:…", so the date is always the second part.
  return Object.fromEntries(rows.filter((r) => r.resource.split(":")[1] >= today).map((r) => [r.resource, Number(r.n)]));
}

let lastTick = 0;

/** Without an always-on server, gift cards due to go out are sent as visitors arrive, at most once a minute. */
function tickOnVercel() {
  if (!process.env.VERCEL || Date.now() - lastTick < 60_000) return;
  lastTick = Date.now();
  after(async () => (await import("./tick")).tick());
}

/** Reads the current menu, hours, seats and details. Every page awaits this before it renders. */
export const loadLive = cache(async (): Promise<LiveData> => {
  tickOnVercel();
  const [rows, s] = await Promise.all([listCatalog(), getSettings()]);
  // Gift cards live in the catalogue too, so only the kinds named here ever reach the browser.
  const of = <T,>(kind: string) => rows.filter((r) => r.kind === kind).map((r) => r.data as T);
  const sets = new Map(of<StoredSet>("options").map((g) => [g.id, { ...g, options: g.options.map((o) => ({ id: slugify(o.label), label: o.label, price: o.price ?? 0 })) }]));
  const [street = "", area = "", city = ""] = s.address.split("\n").map((x) => x.trim());
  const data: LiveData = {
    categories: of<Category>("category"),
    dishes: of<Stored>("dish").map(({ optionSets, ...d }) => {
      const options = (optionSets ?? []).flatMap((id) => sets.get(id) ?? []);
      return options.length ? { ...d, options } : d;
    }),
    specials: of<Special>("special"),
    events: of<FiammaEvent>("event"),
    spaces: of<Space>("space"),
    experiences: of<GiftExperience>("experience"),
    zones: of<DeliveryZone>("zone"),
    promos: of<PromoCode>("promo"),
    areas: of<Area>("area"),
    hours: of<{ id: string; sessions: { service: string; open: string; close: string }[] }>("hours").map((h) => ({
      id: h.id,
      sessions: h.sessions.map((x) => ({ ...x, label: x.service[0].toUpperCase() + x.service.slice(1) }) as Session),
    })),
    faqs: of<Faq>("faq"),
    travel: of<Travel>("travel"),
    press: of<Press>("press"),
    giftAmounts: s.gift_amounts.split(",").map(Number).filter((n) => n > 0),
    taken: await takenFrom(toISODate(wallClock(s.timezone))),
    ordering: { taxRate: Number(s.tax_rate) / 100, minDelivery: Number(s.min_delivery), leadTime: Number(s.lead_time), perSlot: Number(s.per_slot) },
    site: {
      name: s.name,
      tagline: s.tagline,
      established: s.established,
      chef: s.chef,
      chefQuote: s.chef_quote,
      chefStory: s.chef_story,
      address: { street, area, city },
      phone: s.phone,
      email: s.email,
      instagram: s.instagram,
      tiktok: s.tiktok,
      maps: s.maps,
      timezone: s.timezone,
      closedDates: s.closed_dates.split(/\s+/).filter(Boolean),
      maxOnlineParty: Number(s.max_party),
    },
  };
  applyLive(data);
  return data;
});
