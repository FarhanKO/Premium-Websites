import "server-only";

import type { InValue, Transaction } from "@libsql/client";

import { app } from "./app";
import { all, one, run, transaction } from "./db";
import { newCode, newId, newToken, safeEqual } from "./ids";
import { notifyBusiness, recordLines, sendMail } from "./mail";
import { UserError, type Draft, type SiteRecord } from "./types";

/** How long an unpaid order keeps its stock, table or room. */
export const HOLD_MINUTES = 30;

const parse = (r: SiteRecord | null): SiteRecord | null => (r ? { ...r, data: JSON.parse(r.data as unknown as string) } : null);

export const recordKind = (kind: string) => app.records.find((k) => k.kind === kind) ?? null;

export async function getRecord(id: string) {
  return parse(await one<SiteRecord>("select * from records where id = ?", [id]));
}

export async function getRecordByCode(code: string) {
  return parse(await one<SiteRecord>("select * from records where code = ?", [code.trim().toUpperCase()]));
}

/** For customers: the code alone is never enough, they also need the private key from their link. */
export async function getRecordForVisitor(code: string, key: string) {
  const r = await getRecordByCode(code);
  return r && key && safeEqual(r.token, key) ? r : null;
}

export async function listRecords(kind: string, opts: { status?: string; q?: string; limit?: number; offset?: number } = {}) {
  await expireStale();
  const where = ["kind = ?"];
  const args: InValue[] = [kind];
  if (opts.status) {
    where.push("status = ?");
    args.push(opts.status);
  }
  if (opts.q) {
    where.push("(code like ? or name like ? or email like ?)");
    const like = `%${opts.q}%`;
    args.push(like, like, like);
  }
  const rows = await all<SiteRecord>(`select * from records where ${where.join(" and ")} order by created_at desc limit ? offset ?`, [...args, opts.limit ?? 50, opts.offset ?? 0]);
  return rows.map((r) => parse(r)!);
}

/* ------------------------------------------------- stock and availability */

async function take(tx: Transaction, recordId: string, draft: Pick<Draft, "holds" | "stock">) {
  for (const s of draft.stock ?? []) {
    const r = await tx.execute({
      sql: `update catalog set data = json_set(data, '$.stock', json_extract(data, '$.stock') - ?)
            where kind = ? and id = ? and active = 1 and json_extract(data, '$.stock') >= ?`,
      args: [s.qty, s.kind, s.id, s.qty],
    });
    if (r.rowsAffected !== 1) throw new UserError(`Sorry, there aren't enough of ${s.name} left. Please update your order.`);
  }
  for (const h of draft.holds ?? []) {
    const used = await tx.execute({ sql: "select coalesce(sum(units), 0) as n from holds where resource = ?", args: [h.resource] });
    if (Number(used.rows[0].n) + h.units > h.capacity) throw new UserError(h.soldOut);
    await tx.execute({ sql: "insert into holds (record_id, resource, units) values (?, ?, ?)", args: [recordId, h.resource, h.units] });
  }
}

/** Gives back what a record was holding. Safe to call twice: only the first call counts. */
async function release(tx: Transaction, r: SiteRecord, status: string) {
  const changed = await tx.execute({
    sql: "update records set status = ?, released = 1, expires_at = null, updated_at = ? where id = ? and released = 0",
    args: [status, Date.now(), r.id],
  });
  if (changed.rowsAffected !== 1) return false;
  await tx.execute({ sql: "delete from holds where record_id = ?", args: [r.id] });
  for (const s of (r.data._stock as Draft["stock"]) ?? []) {
    await tx.execute({
      sql: "update catalog set data = json_set(data, '$.stock', json_extract(data, '$.stock') + ?) where kind = ? and id = ?",
      args: [s.qty, s.kind, s.id],
    });
  }
  return true;
}

export async function expireStale() {
  const stale = await all<SiteRecord>("select * from records where expires_at is not null and expires_at < ? and released = 0", [Date.now()]);
  for (const row of stale) {
    const r = parse(row)!;
    await transaction(async (tx) => {
      // It may have been paid since we looked.
      const still = await tx.execute({ sql: "select 1 from records where id = ? and payment_status in ('pending', 'failed') and expires_at < ?", args: [r.id, Date.now()] });
      if (still.rows.length) await release(tx, r, "expired");
    });
  }
}

/** Units already taken, by resource. */
export async function unitsTaken(prefix: string) {
  await expireStale();
  const rows = await all<{ resource: string; n: number }>("select resource, sum(units) as n from holds where substr(resource, 1, ?) = ? group by resource", [prefix.length, prefix]);
  return new Map(rows.map((r) => [r.resource, Number(r.n)]));
}

/* --------------------------------------------------------------- lifecycle */

export async function createRecord(kind: string, draft: Draft) {
  const k = recordKind(kind);
  if (!k) throw new UserError("That can't be booked here.");
  await expireStale();
  const now = Date.now();
  const needsPayment = draft.due > 0;
  const rec: SiteRecord = {
    id: newId(),
    code: newCode(k.prefix),
    kind,
    status: needsPayment ? "awaiting payment" : k.statuses[0],
    payment_status: needsPayment ? "pending" : "none",
    name: draft.customer.name,
    email: draft.customer.email,
    phone: draft.customer.phone ?? "",
    total: draft.total,
    due: draft.due,
    currency: app.currency,
    data: { ...draft.data, _stock: draft.stock ?? [], _holds: draft.holds ?? [] },
    token: newToken(),
    released: 0,
    created_at: now,
    updated_at: now,
    expires_at: needsPayment ? now + HOLD_MINUTES * 60_000 : null,
  };
  await transaction(async (tx) => {
    await tx.execute({
      sql: `insert into records (id, code, kind, status, payment_status, name, email, phone, total, due, currency, data, token, released, created_at, updated_at, expires_at)
            values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      args: [rec.id, rec.code, rec.kind, rec.status, rec.payment_status, rec.name, rec.email, rec.phone, rec.total, rec.due, rec.currency, JSON.stringify(rec.data), rec.token, now, now, rec.expires_at],
    });
    await take(tx, rec.id, draft);
  });
  return rec;
}

/**
 * Called once a payment is verified. If the hold ran out while the customer was
 * paying, we try to take the items again; if they're gone, a person decides.
 */
export async function markPaid(recordId: string) {
  const r = await getRecord(recordId);
  if (!r) return null;
  const confirmed = recordKind(r.kind)!.statuses[0];
  let status = confirmed;
  if (r.payment_status === "paid") return null;
  try {
    await transaction(async (tx) => {
      const fresh = await tx.execute({ sql: "select released from records where id = ?", args: [recordId] });
      if (Number(fresh.rows[0].released)) await take(tx, recordId, { stock: r.data._stock as Draft["stock"], holds: r.data._holds as Draft["holds"] });
      await tx.execute({ sql: "update records set status = ?, payment_status = 'paid', released = 0, expires_at = null, updated_at = ? where id = ?", args: [confirmed, Date.now(), recordId] });
    });
  } catch (e) {
    if (!(e instanceof UserError)) throw e;
    status = "needs review";
    await run("update records set status = 'needs review', payment_status = 'paid', expires_at = null, updated_at = ? where id = ?", [Date.now(), recordId]);
  }
  const paid = { ...r, status, payment_status: "paid" as const };
  if (status === confirmed) await app.onConfirmed?.(paid);
  return paid;
}

/** Gives back an unpaid record's stock straight away, when the customer starts again. */
export async function dropUnpaid(r: SiteRecord) {
  if (r.payment_status === "pending" || r.payment_status === "failed") await transaction((tx) => release(tx, r, "expired"));
}

export async function cancelRecord(r: SiteRecord) {
  let done = await transaction((tx) => release(tx, r, "cancelled"));
  // Paid for after its hold ran out: nothing to give back, but it can still be cancelled.
  if (!done && r.status === "needs review") done = (await run("update records set status = 'cancelled', updated_at = ? where id = ? and status = 'needs review'", [Date.now(), r.id])) === 1;
  if (done) {
    await app.onCancelled?.(r);
    // Read again, because onCancelled may have added something like a cancellation fee.
    await sendStatusMail((await getRecord(r.id))!);
  }
  return done;
}

export async function setStatus(r: SiteRecord, status: string) {
  if (status === "cancelled") return cancelRecord(r);
  if (!recordKind(r.kind)!.statuses.includes(status)) throw new UserError("That status doesn't exist.");
  if (r.status === "cancelled" || r.status === "expired") throw new UserError("This one was cancelled or expired, so its stock or booking has been given back. Create a new one instead.");
  if (r.payment_status === "pending" || r.payment_status === "failed") throw new UserError("This hasn't been paid yet.");
  await run("update records set status = ?, updated_at = ? where id = ?", [status, Date.now(), r.id]);
  await sendStatusMail({ ...r, status });
  return true;
}

export async function markRefunded(r: SiteRecord) {
  await run("update records set payment_status = 'refunded', updated_at = ? where id = ? and payment_status = 'paid'", [Date.now(), r.id]);
}

/* ------------------------------------------------------------------ emails */

const label = (r: SiteRecord) => recordKind(r.kind)!.singular.toLowerCase();

const link = (r: SiteRecord) => {
  const base = process.env.SITE_URL?.replace(/\/+$/, "");
  return base ? { label: `View your ${label(r)}`, url: `${base}${app.resultPath(r)}` } : undefined;
};

/** Returns true if the customer's email was really delivered to a mail server. */
export async function sendConfirmation(r: SiteRecord) {
  const test = r.due ? "\n\nThis is a sandbox payment: no real money was taken." : "";
  const review = r.status === "needs review" ? "\n\nWe're checking availability and will be in touch shortly." : "";
  const sent = await sendMail({
    to: r.email,
    subject: `Your ${label(r)} ${r.code}`,
    intro: `Hello ${r.name.split(" ")[0]},\n\nThank you. We've received your ${label(r)}.${review}${test}`,
    lines: [{ label: "Reference", value: r.code }, ...recordLines(r)],
    button: link(r),
  });
  await notifyBusiness(`New ${label(r)} ${r.code}`, `${r.name} (${r.email}${r.phone ? `, ${r.phone}` : ""})`, [{ label: "Status", value: r.status }, ...recordLines(r)], r.email);
  await run("update records set data = json_set(data, '$._emailed', ?) where id = ?", [sent ? 1 : 0, r.id]);
  return sent;
}

async function sendStatusMail(r: SiteRecord) {
  await sendMail({
    to: r.email,
    subject: `Your ${label(r)} ${r.code}: ${r.status}`,
    intro: `Hello ${r.name.split(" ")[0]},\n\nYour ${label(r)} ${r.code} is now: ${r.status}.`,
    lines: recordLines(r),
    button: link(r),
  });
}

/** Confirmed records per kind over the last 30 days. */
export const recentCounts = () =>
  all<{ kind: string; n: number }>("select kind, count(*) as n from records where status not in ('expired', 'cancelled', 'awaiting payment') and created_at > ? group by kind", [Date.now() - 30 * 86400_000]);
