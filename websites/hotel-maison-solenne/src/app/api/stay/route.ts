import { extraQty } from "@/lib/availability";
import { arrivalTimes, type StayData } from "@/lib/bookings";
import { getExtra } from "@/lib/rooms";
import { toISODate } from "@/lib/utils";
import { run } from "@/server/db";
import { hotelNow } from "@/server/drafts";
import { jsonRoute, text } from "@/server/http";
import { limit } from "@/server/limit";
import { notifyBusiness } from "@/server/mail";
import { toMinor } from "@/server/money";
import { getRecord, getRecordForVisitor } from "@/server/records";
import { UserError } from "@/server/types";
import { viewOf } from "@/server/views";

/** Changes a guest makes to a confirmed stay: extras, arrival time and requests. */
export const POST = jsonRoute(async (body) => {
  await limit("stay", 40, 15 * 60_000);
  const now = await hotelNow();
  const r = await getRecordForVisitor(String(body.code ?? ""), String(body.key ?? ""));
  if (!r || r.kind !== "stay") throw new UserError("We couldn't find that stay.");
  const d = r.data as unknown as StayData;
  if (r.status !== "confirmed" || d.checkIn <= toISODate(now)) throw new UserError("This stay can't be changed online any more. Please contact us.");

  const next = { extras: d.extras, arrival: d.arrival, requests: d.requests };
  let change: string;
  if (body.add) {
    const extra = getExtra(String(body.add));
    if (!extra) throw new UserError("That extra isn't offered any more.");
    if (d.extras.some((x) => x.id === extra.id)) throw new UserError("That's already part of your stay.");
    const qty = extraQty(extra, d.nights, d.adults + d.children);
    next.extras = [...d.extras, { id: extra.id, name: extra.name, qty, amount: extra.price * qty, paid: false }];
    change = `added ${extra.name}`;
  } else if (body.remove) {
    const extra = d.extras.find((x) => x.id === body.remove);
    if (!extra) throw new UserError("That isn't part of your stay.");
    if (extra.paid) throw new UserError("You've already paid for that one. Please contact us to change it.");
    next.extras = d.extras.filter((x) => x !== extra);
    change = `removed ${extra.name}`;
  } else {
    next.arrival = arrivalTimes.find((t) => t === body.arrival) ?? "";
    next.requests = text(body, "requests", { label: "Requests", max: 1000 });
    change = "updated the arrival time or requests";
  }

  const sum = (list: StayData["extras"]) => list.reduce((n, x) => n + x.amount, 0);
  const total = r.total + toMinor(sum(next.extras)) - toMinor(sum(d.extras));
  // Only if nothing else changed it since we read it, for example another tab.
  const saved = await run(
    "update records set data = json_set(data, '$.extras', json(?), '$.arrival', ?, '$.requests', ?), total = ?, updated_at = ? where id = ? and updated_at = ? and status = 'confirmed'",
    [JSON.stringify(next.extras), next.arrival, next.requests, total, Math.max(Date.now(), r.updated_at + 1), r.id, r.updated_at],
  );
  if (saved !== 1) throw new UserError("This stay was changed somewhere else. Please reload the page and try again.");
  await notifyBusiness(`${r.code}: guest ${change}`, `${r.name} ${change}.`, [{ label: "Arrival time", value: next.arrival || "Not given" }, { label: "Requests", value: next.requests || "None" }, { label: "Extras", value: next.extras.map((x) => x.name).join(", ") || "None" }], r.email);
  return { record: await viewOf((await getRecord(r.id))!) };
});
