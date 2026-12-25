import "server-only";

import { app } from "./app";
import { all, one, run } from "./db";
import { newId } from "./ids";

export type ReviewRow = {
  id: string;
  item_id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  data: string;
  verified: number;
  status: "pending" | "published" | "rejected";
  created_at: number;
};

/** What visitors see. */
export type PublicReview = { id: string; itemId: string; author: string; rating: number; title: string; body: string; detail: string; date: string; verified: boolean };

const toPublic = (r: ReviewRow): PublicReview => ({
  id: r.id,
  itemId: r.item_id,
  author: r.author,
  rating: r.rating,
  title: r.title,
  body: r.body,
  detail: (JSON.parse(r.data) as { detail?: string }).detail ?? "",
  date: new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
  verified: Boolean(r.verified),
});

export async function publishedReviews(itemId?: string, max = 50) {
  const rows = await all<ReviewRow>(`select * from reviews where status = 'published' ${itemId ? "and item_id = ?" : ""} order by created_at desc limit ?`, itemId ? [itemId, max] : [max]);
  return rows.map(toPublic);
}

/** Average and count per item, from published reviews only. */
export async function ratings() {
  const rows = await all<{ item_id: string; rating: number; count: number }>("select item_id, avg(rating) as rating, count(*) as count from reviews where status = 'published' group by item_id");
  return new Map(rows.map((r) => [r.item_id, { rating: Math.round(r.rating * 10) / 10, count: r.count }]));
}

export async function addReview(r: { itemId: string; author: string; rating: number; title: string; body: string; detail: string; orderCode: string }) {
  // "Verified" means the reference they gave is real: a paid order containing this item, or any confirmed booking when the whole business is reviewed.
  const site = app.reviews === "site";
  const order = r.orderCode
    ? await one<{ data: string }>(`select data from records where code = ? and ${site ? "status not in ('awaiting payment', 'expired', 'cancelled')" : "payment_status = 'paid'"}`, [r.orderCode.toUpperCase()])
    : null;
  const verified = site ? Boolean(order) : order ? ((JSON.parse(order.data) as { lines?: { slug: string }[] }).lines ?? []).some((l) => l.slug === r.itemId) : false;
  await run("insert into reviews (id, item_id, author, rating, title, body, data, verified, status, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)", [
    newId(), r.itemId, r.author, r.rating, r.title, r.body, JSON.stringify({ detail: r.detail }), verified ? 1 : 0, Date.now(),
  ]);
}

/** Four stars and up, one per product, for the home page. */
export async function publicReviewsForHome() {
  if (app.reviews === "site") return publishedReviews("site", 12);
  const seen = new Set<string>();
  return (await publishedReviews(undefined, 60)).filter((r) => r.rating >= 4 && !seen.has(r.itemId) && seen.add(r.itemId)).slice(0, 9);
}
