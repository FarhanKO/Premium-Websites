import { sessionsOn, taken, type ServiceId } from "./site";
import { addDays, fromMinutes, startOfDay, toISODate, toMinutes } from "./utils";

export const bookingWindowDays = 60;

export type AreaId = string;
/** `seats` is how many can be booked online at the same time. */
export type Area = { id: AreaId; name: string; blurb: string; maxParty: number; seats: number; services: ServiceId[] };

export const areas: Area[] = [
  { id: "dining", name: "Dining room", blurb: "Under the skylight", maxParty: 8, seats: 40, services: ["brunch", "lunch", "dinner"] },
  { id: "counter", name: "Chef's counter", blurb: "Facing the oven", maxParty: 4, seats: 8, services: ["dinner"] },
  { id: "terrace", name: "Heated terrace", blurb: "Above the harbour", maxParty: 8, seats: 28, services: ["brunch", "lunch", "dinner"] },
  { id: "bar", name: "Wine bar", blurb: "High stools, low lights", maxParty: 2, seats: 10, services: ["lunch", "dinner"] },
];

export const occasions = ["Birthday", "Anniversary", "Date night", "Business", "Celebration"] as const;

export const dietaryNeeds = ["Vegetarian", "Vegan", "Gluten-free", "Nut allergy", "Shellfish allergy", "Dairy-free"] as const;

export type DayStatus = "past" | "closed" | "full" | "limited" | "open" | "beyond";

/** A table is yours for two hours, counted in quarter hours. */
export const TABLE_MINUTES = 120;
export const tableKeys = (iso: string, area: AreaId, time: string) =>
  Array.from({ length: TABLE_MINUTES / 15 }, (_, i) => `table:${iso}:${area}:${fromMinutes(toMinutes(time) + i * 15)}`);

const seatsFree = (area: Area, iso: string, time: string) => Math.max(0, Math.min(...tableKeys(iso, area.id, time).map((k) => area.seats - (taken[k] ?? 0))));

export type Slot = { time: string; service: ServiceId; seatsLeft: number };

/** Bookable times for a date and area, with the seats still free at each. */
export function getSlots(date: Date, area: AreaId, now: Date): Slot[] {
  const info = areas.find((a) => a.id === area);
  const iso = toISODate(date);
  const today = toISODate(now);
  if (!info || iso < today || iso > toISODate(addDays(startOfDay(now), bookingWindowDays))) return [];
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return sessionsOn(date)
    .filter((s) => info.services.includes(s.service))
    .flatMap((s) => {
      const out: Slot[] = [];
      for (let m = toMinutes(s.open); m <= toMinutes(s.close) - 90; m += 15) {
        if (iso === today && m < nowMins + 30) continue;
        out.push({ time: fromMinutes(m), service: s.service, seatsLeft: seatsFree(info, iso, fromMinutes(m)) });
      }
      return out;
    });
}

export function getDayStatus(date: Date, today: Date, party = 2): DayStatus {
  const d = startOfDay(date);
  const t = startOfDay(today);
  if (d < t) return "past";
  if (d > addDays(t, bookingWindowDays)) return "beyond";
  if (sessionsOn(d).length === 0) return "closed";
  const slots = areas.filter((a) => a.maxParty >= party).flatMap((a) => getSlots(d, a.id, today));
  const free = slots.filter((s) => s.seatsLeft >= party).length;
  if (!free) return "full";
  return free < slots.length * 0.6 ? "limited" : "open";
}

export function areaName(id: AreaId) {
  return areas.find((a) => a.id === id)?.name ?? id;
}

/** Guests can cancel online until 2 pm on the day, or until a table before that starts. */
export function canStillCancel(iso: string, time: string, now: Date) {
  const today = toISODate(now);
  return iso > today || (iso === today && now.getHours() * 60 + now.getMinutes() < Math.min(14 * 60, toMinutes(time)));
}
