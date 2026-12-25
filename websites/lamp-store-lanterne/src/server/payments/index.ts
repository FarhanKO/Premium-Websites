import "server-only";

import { app } from "../app";
import { all, one, run } from "../db";
import { newId } from "../ids";
import { getRecord, HOLD_MINUTES, markPaid, sendConfirmation } from "../records";
import { getSettings } from "../settings";
import { UserError, type SiteRecord } from "../types";
import { bkash } from "./bkash";
import { nagad } from "./nagad";
import { paypal } from "./paypal";
import { card, sslcommerz } from "./sslcommerz";
import type { Outcome, Payment, Provider } from "./types";

/**
 * Sandbox only. The gateway addresses in this folder are the test ones, so live
 * keys won't work here. A method without keys uses the built-in simulator.
 */
export const providers: Provider[] = [card, paypal, sslcommerz, bkash, nagad];

const byId = (id: string) => providers.find((p) => p.id === id) ?? null;

export const providerLabel = (id: string) => byId(id)?.label ?? id;

export const simulatorAllowed = () => process.env.PAYMENT_SIMULATOR !== "off";

export function paymentMethods() {
  return providers
    .filter((p) => p.configured() || simulatorAllowed())
    .map((p) => ({ id: p.id, label: p.label, hint: p.hint, bdt: Boolean(p.bdt), simulated: !p.configured() }));
}

export const getPayment = (id: string) => one<Payment>("select * from payments where id = ?", [id]);
export const paymentsFor = (recordId: string) => all<Payment>("select * from payments where record_id = ? order by created_at desc", [recordId]);

export async function startPayment(r: SiteRecord, providerId: unknown, origin: string, ip: string) {
  const provider = typeof providerId === "string" ? byId(providerId) : null;
  if (!provider || !(provider.configured() || simulatorAllowed())) throw new UserError("Choose how you'd like to pay.", "provider");
  if (r.payment_status === "paid") throw new UserError("This has already been paid.");
  if (r.released || !r.due) throw new UserError("This order has expired. Please start again.");

  const rate = Number((await getSettings()).bdt_rate);
  if (provider.bdt && app.currency !== "BDT" && !(rate > 0)) throw new Error("Set the BDT exchange rate in Settings.");
  const convert = provider.bdt && app.currency !== "BDT";
  const now = Date.now();
  const p: Payment = {
    id: newId(),
    record_id: r.id,
    provider: provider.id,
    mode: provider.configured() ? "sandbox" : "simulator",
    status: "pending",
    amount: r.due,
    currency: r.currency,
    charge_amount: convert ? Math.round(r.due * rate) : r.due,
    charge_currency: convert ? "BDT" : r.currency,
    provider_ref: null,
    receipt: null,
    error: null,
    created_at: now,
    updated_at: now,
  };
  await run(
    `insert into payments (id, record_id, provider, mode, status, amount, currency, charge_amount, charge_currency, created_at, updated_at) values (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
    [p.id, p.record_id, p.provider, p.mode, p.amount, p.currency, p.charge_amount, p.charge_currency, now, now],
  );
  await run("update records set payment_status = 'pending', status = 'awaiting payment', expires_at = ? where id = ? and released = 0", [now + HOLD_MINUTES * 60_000, r.id]);
  if (p.mode === "simulator") return `${origin}/pay/${p.id}/`;

  try {
    const { url, ref } = await provider.start(p, r, `${origin}/api/payments/callback/${p.id}/`, ip);
    await run("update payments set provider_ref = ? where id = ?", [ref, p.id]);
    return url;
  } catch (e) {
    console.error(`${provider.label} could not start:`, e instanceof Error ? e.message : e);
    await settle(p, { status: "failed", error: e instanceof Error ? e.message.slice(0, 300) : "Could not start" });
    throw new UserError(`${provider.label} isn't responding right now. Please choose another way to pay.`, "provider");
  }
}

/** Records the outcome once. Repeat callbacks for the same payment change nothing. */
async function settle(p: Payment, o: Outcome) {
  if (o.status === "pending") return;
  const from = o.status === "paid" ? "status in ('pending', 'failed', 'cancelled')" : "status = 'pending'";
  const changed = await run(`update payments set status = ?, receipt = ?, error = ?, updated_at = ? where id = ? and ${from}`, [o.status, o.receipt ?? null, o.error ?? null, Date.now(), p.id]);
  if (changed !== 1) return;
  if (o.status === "paid") {
    const others = await all<Payment>("select id from payments where record_id = ? and status = 'paid' and id <> ?", [p.record_id, p.id]);
    if (others.length) {
      // Paid twice, for example from two tabs: a person needs to refund one.
      await run("update records set status = 'needs review', updated_at = ? where id = ?", [Date.now(), p.record_id]);
      return;
    }
    const r = await markPaid(p.record_id);
    if (r) await sendConfirmation(r);
  } else {
    await run("update records set payment_status = 'failed', updated_at = ? where id = ? and payment_status = 'pending'", [Date.now(), p.record_id]);
  }
}

export async function finishPayment(paymentId: string, params: Record<string, string>) {
  const p = await getPayment(paymentId);
  if (!p) return null;
  if (p.mode === "sandbox" && p.status !== "paid") {
    try {
      await settle(p, await byId(p.provider)!.confirm(p, params));
    } catch (e) {
      // Unknown outcome: leave it pending so a retry or the gateway's own notice can settle it.
      console.error(`${p.provider} could not be verified:`, e instanceof Error ? e.message : e);
    }
  }
  const r = await getRecord(p.record_id);
  // The payment was saved but the server stopped before the order was updated.
  if (r && r.payment_status === "pending" && (await getPayment(p.id))?.status === "paid") {
    const paid = await markPaid(r.id);
    if (paid) await sendConfirmation(paid);
    return paid ?? r;
  }
  return r;
}

export async function finishSimulated(paymentId: string, result: string) {
  const p = await getPayment(paymentId);
  if (!p || p.mode !== "simulator" || !simulatorAllowed()) throw new UserError("That test payment doesn't exist.");
  if (p.status === "pending") {
    await settle(p, result === "approve" ? { status: "paid", receipt: `TEST-${p.id.slice(0, 8).toUpperCase()}` } : { status: result === "cancel" ? "cancelled" : "failed", error: result === "cancel" ? undefined : "Declined in the simulator" });
  }
  return getRecord(p.record_id);
}
