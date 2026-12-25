import "server-only";

import { constants, createSign, privateDecrypt, publicEncrypt, randomBytes } from "node:crypto";

import { toMajor } from "../money";
import { call, env, has, type Provider } from "./types";

const BASE = "http://sandbox.mynagad.com:10080/remote-payment-gateway-1.0/api/dfs";

const pem = (key: string, type: "PUBLIC" | "PRIVATE") => {
  const v = env(key).replace(/\\n/g, "\n");
  return v.includes("BEGIN") ? v : `-----BEGIN ${type} KEY-----\n${v.match(/.{1,64}/g)?.join("\n")}\n-----END ${type} KEY-----`;
};

const seal = (data: object) => {
  const plain = JSON.stringify(data);
  return {
    sensitiveData: publicEncrypt({ key: pem("NAGAD_PG_PUBLIC_KEY", "PUBLIC"), padding: constants.RSA_PKCS1_PADDING }, Buffer.from(plain)).toString("base64"),
    signature: createSign("SHA256").update(plain).sign(pem("NAGAD_MERCHANT_PRIVATE_KEY", "PRIVATE"), "base64"),
  };
};

const unseal = <T>(data: string) => JSON.parse(privateDecrypt({ key: pem("NAGAD_MERCHANT_PRIVATE_KEY", "PRIVATE"), padding: constants.RSA_PKCS1_PADDING }, Buffer.from(data, "base64")).toString()) as T;

/** Nagad wants Bangladesh time as YYYYMMDDHHmmss. */
const stamp = () => new Date(Date.now() + 6 * 3600_000).toISOString().replace(/\D/g, "").slice(0, 14);

const orderId = (paymentId: string) => paymentId.replace(/-/g, "").slice(0, 20);

export const nagad: Provider = {
  id: "nagad",
  label: "Nagad",
  hint: "Pay from a Nagad account",
  bdt: true,
  configured: () => has("NAGAD_MERCHANT_ID", "NAGAD_PG_PUBLIC_KEY", "NAGAD_MERCHANT_PRIVATE_KEY"),
  async start(p, _r, returnUrl, ip) {
    const merchantId = env("NAGAD_MERCHANT_ID");
    const headers = { "Content-Type": "application/json", "X-KM-Api-Version": "v-0.2.0", "X-KM-IP-V4": ip, "X-KM-Client-Type": "PC_WEB" };
    const datetime = stamp();
    const id = orderId(p.id);
    const init = await call<{ sensitiveData?: string; message?: string }>(`${BASE}/check-out/initialize/${merchantId}/${id}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ dateTime: datetime, ...seal({ merchantId, datetime, orderId: id, challenge: randomBytes(20).toString("hex") }) }),
    });
    if (!init.sensitiveData) throw new Error(`Nagad: ${init.message ?? "could not start"}`);
    const { paymentReferenceId, challenge } = unseal<{ paymentReferenceId: string; challenge: string }>(init.sensitiveData);
    const done = await call<{ callBackUrl?: string; message?: string }>(`${BASE}/check-out/complete/${paymentReferenceId}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ ...seal({ merchantId, orderId: id, currencyCode: "050", amount: toMajor(p.charge_amount), challenge }), merchantCallbackURL: returnUrl }),
    });
    if (!done.callBackUrl) throw new Error(`Nagad: ${done.message ?? "no payment page returned"}`);
    return { url: done.callBackUrl, ref: paymentReferenceId };
  },
  async confirm(p) {
    const v = await call<{ status?: string; statusCode?: string; amount?: string; orderId?: string; issuerPaymentRefNo?: string }>(`${BASE}/verify/payment/${encodeURIComponent(p.provider_ref!)}`, {});
    if (v.status !== "Success") return { status: /abort|cancel/i.test(v.status ?? "") ? "cancelled" : "failed", error: `Nagad: ${v.status ?? "not completed"}` };
    if (v.orderId !== orderId(p.id) || Math.round(Number(v.amount) * 100) !== p.charge_amount) return { status: "failed", error: "Nagad reported a different payment" };
    return { status: "paid", receipt: v.issuerPaymentRefNo };
  },
};
