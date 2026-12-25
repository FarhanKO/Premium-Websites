import "server-only";

import { toMajor } from "../money";
import { call, env, has, type Provider } from "./types";

const BASE = "https://api-m.sandbox.paypal.com";

async function headers() {
  const { access_token } = await call<{ access_token: string }>(`${BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${env("PAYPAL_CLIENT_ID")}:${env("PAYPAL_CLIENT_SECRET")}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  return { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" };
}

type Order = {
  id: string;
  status: string;
  links?: { rel: string; href: string }[];
  purchase_units?: { payments?: { captures?: { id: string; status: string; amount: { value: string; currency_code: string } }[] } }[];
};

export const paypal: Provider = {
  id: "paypal",
  label: "PayPal",
  hint: "Pay with a PayPal account",
  configured: () => has("PAYPAL_CLIENT_ID", "PAYPAL_CLIENT_SECRET"),
  async start(p, r, returnUrl) {
    const order = await call<Order>(`${BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: { ...(await headers()), "PayPal-Request-Id": p.id },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{ reference_id: r.code, custom_id: p.id, amount: { currency_code: p.charge_currency, value: toMajor(p.charge_amount) } }],
        payment_source: { paypal: { experience_context: { return_url: returnUrl, cancel_url: `${returnUrl}cancel/`, user_action: "PAY_NOW", shipping_preference: "NO_SHIPPING" } } },
      }),
    });
    const url = order.links?.find((l) => l.rel === "payer-action" || l.rel === "approve")?.href;
    if (!url) throw new Error("PayPal didn't return an approval link");
    return { url, ref: order.id };
  },
  async confirm(p) {
    const h = await headers();
    const path = `${BASE}/v2/checkout/orders/${encodeURIComponent(p.provider_ref!)}`;
    let order = await call<Order>(path, { headers: h });
    if (order.status === "APPROVED") order = await call<Order>(`${path}/capture`, { method: "POST", headers: { ...h, "PayPal-Request-Id": `${p.id}-capture` }, body: "{}" });
    if (order.status !== "COMPLETED") return { status: "cancelled" };
    const c = order.purchase_units?.[0]?.payments?.captures?.[0];
    if (!c || c.status !== "COMPLETED") return { status: "pending" };
    if (c.amount.value !== toMajor(p.charge_amount) || c.amount.currency_code !== p.charge_currency) return { status: "failed", error: "PayPal reported a different amount" };
    return { status: "paid", receipt: c.id };
  },
};
