import "server-only";

import { toMajor } from "../money";
import { call, env, has, type Provider } from "./types";

const BASE = "https://tokenized.sandbox.bka.sh/v1.2.0-beta/tokenized/checkout";

let token: { value: string; until: number } | null = null;

async function headers() {
  if (!token || token.until < Date.now()) {
    const t = await call<{ id_token?: string; expires_in?: number; statusMessage?: string }>(`${BASE}/token/grant`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", username: env("BKASH_USERNAME"), password: env("BKASH_PASSWORD") },
      body: JSON.stringify({ app_key: env("BKASH_APP_KEY"), app_secret: env("BKASH_APP_SECRET") }),
    });
    if (!t.id_token) throw new Error(`bKash: ${t.statusMessage ?? "no token"}`);
    token = { value: t.id_token, until: Date.now() + (Number(t.expires_in ?? 3600) - 120) * 1000 };
  }
  return { "Content-Type": "application/json", Accept: "application/json", Authorization: token.value, "X-App-Key": env("BKASH_APP_KEY") };
}

type Result = { statusCode?: string; statusMessage?: string; paymentID?: string; bkashURL?: string; transactionStatus?: string; trxID?: string; amount?: string; currency?: string; merchantInvoiceNumber?: string };

export const bkash: Provider = {
  id: "bkash",
  label: "bKash",
  hint: "Pay from a bKash account",
  bdt: true,
  configured: () => has("BKASH_APP_KEY", "BKASH_APP_SECRET", "BKASH_USERNAME", "BKASH_PASSWORD"),
  async start(p, r, returnUrl) {
    const res = await call<Result>(`${BASE}/create`, {
      method: "POST",
      headers: await headers(),
      body: JSON.stringify({ mode: "0011", payerReference: r.code, callbackURL: returnUrl, amount: toMajor(p.charge_amount), currency: "BDT", intent: "sale", merchantInvoiceNumber: p.id.replace(/-/g, "") }),
    });
    if (!res.bkashURL || !res.paymentID) throw new Error(`bKash: ${res.statusMessage ?? "no payment page returned"}`);
    return { url: res.bkashURL, ref: res.paymentID };
  },
  async confirm(p, params) {
    if (params.status === "cancel") return { status: "cancelled" };
    if (params.status && params.status !== "success") return { status: "failed", error: "bKash declined the payment" };
    const h = await headers();
    const body = JSON.stringify({ paymentID: p.provider_ref });
    let res = await call<Result>(`${BASE}/execute`, { method: "POST", headers: h, body });
    // Already executed, or the answer got lost: ask for the current state instead.
    if (res.transactionStatus !== "Completed") res = await call<Result>(`${BASE}/payment/status`, { method: "POST", headers: h, body });
    if (res.transactionStatus !== "Completed") return { status: "failed", error: `bKash: ${res.statusMessage ?? "not completed"}` };
    if (Math.round(Number(res.amount) * 100) !== p.charge_amount || res.currency !== "BDT") return { status: "failed", error: "bKash reported a different amount" };
    return { status: "paid", receipt: res.trxID };
  },
};
