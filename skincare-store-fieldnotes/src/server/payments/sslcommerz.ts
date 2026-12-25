import "server-only";

import { toMajor } from "../money";
import { call, env, has, type Provider } from "./types";

const BASE = "https://sandbox.sslcommerz.com";

type Validation = { status: string; tran_id: string; amount: string; currency_type?: string; currency?: string; currency_amount?: string; bank_tran_id?: string; risk_level?: string };

function gateway(id: string, label: string, hint: string, methods?: string): Provider {
  return {
    id,
    label,
    hint,
    bdt: true,
    configured: () => has("SSLCOMMERZ_STORE_ID", "SSLCOMMERZ_STORE_PASSWORD"),
    async start(p, r, returnUrl) {
      const body = new URLSearchParams({
        store_id: env("SSLCOMMERZ_STORE_ID"),
        store_passwd: env("SSLCOMMERZ_STORE_PASSWORD"),
        total_amount: toMajor(p.charge_amount),
        currency: p.charge_currency,
        tran_id: p.id,
        success_url: returnUrl,
        fail_url: `${returnUrl}fail/`,
        cancel_url: `${returnUrl}cancel/`,
        ipn_url: returnUrl.replace("/callback/", "/ipn/"),
        cus_name: r.name,
        cus_email: r.email,
        cus_phone: r.phone || "00000000000",
        cus_add1: "Not provided",
        cus_city: "Not provided",
        cus_postcode: "0000",
        cus_country: "Bangladesh",
        shipping_method: "NO",
        product_name: r.code,
        product_category: r.kind,
        product_profile: "general",
      });
      if (methods) body.set("multi_card_name", methods);
      const res = await call<{ status: string; GatewayPageURL?: string; failedreason?: string }>(`${BASE}/gwprocess/v4/api.php`, { method: "POST", body });
      if (res.status !== "SUCCESS" || !res.GatewayPageURL) throw new Error(`SSLCommerz: ${res.failedreason || "no payment page returned"}`);
      return { url: res.GatewayPageURL, ref: p.id };
    },
    async confirm(p, params) {
      if (params.result === "cancel") return { status: "cancelled" };
      if (params.result === "fail" || !params.val_id) return { status: "failed", error: "The gateway declined the payment" };
      const q = new URLSearchParams({ val_id: params.val_id, store_id: env("SSLCOMMERZ_STORE_ID"), store_passwd: env("SSLCOMMERZ_STORE_PASSWORD"), format: "json", v: "1" });
      const v = await call<Validation>(`${BASE}/validator/api/validationserverAPI.php?${q}`, {});
      if (!["VALID", "VALIDATED"].includes(v.status)) return { status: "failed", error: `SSLCommerz: ${v.status}` };
      // The id must be ours: a valid receipt from another order proves nothing.
      if (v.tran_id !== p.id || Math.round(Number(v.amount) * 100) !== p.charge_amount) return { status: "failed", error: "SSLCommerz reported a different payment" };
      return { status: "paid", receipt: v.bank_tran_id };
    },
  };
}

export const card = gateway("card", "Card", "Visa, Mastercard or Amex, through SSLCommerz", "visacard,mastercard,amexcard");
export const sslcommerz = gateway("sslcommerz", "SSLCommerz", "Cards, mobile banking and net banking in Bangladesh");
