import type { SiteRecord } from "../types";

export type Payment = {
  id: string;
  record_id: string;
  provider: string;
  mode: "sandbox" | "simulator";
  status: "pending" | "paid" | "failed" | "cancelled";
  amount: number;
  currency: string;
  charge_amount: number;
  charge_currency: string;
  provider_ref: string | null;
  receipt: string | null;
  error: string | null;
  created_at: number;
  updated_at: number;
};

export type Outcome = { status: "paid" | "failed" | "cancelled" | "pending"; receipt?: string; error?: string };

export type Provider = {
  id: string;
  label: string;
  hint: string;
  /** wallets and gateways in Bangladesh settle in taka */
  bdt?: boolean;
  configured: () => boolean;
  /** Opens the payment at the gateway; returns where to send the customer. */
  start: (p: Payment, r: SiteRecord, returnUrl: string, ip: string) => Promise<{ url: string; ref: string }>;
  /** Asks the gateway itself what happened. Never trusts the browser's word for it. */
  confirm: (p: Payment, params: Record<string, string>) => Promise<Outcome>;
};

export async function call<T = Record<string, unknown>>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(25_000) });
  const text = await res.text();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(`Gateway answered ${res.status} without JSON`);
  }
  if (!res.ok) throw new Error(`Gateway answered ${res.status}: ${text.slice(0, 200)}`);
  return body as T;
}

export const env = (key: string) => process.env[key]?.trim() ?? "";
export const has = (...keys: string[]) => keys.every((k) => env(k));
