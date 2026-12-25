import "server-only";

import { app } from "./app";
import { paymentsFor, providerLabel } from "./payments";
import { HOLD_MINUTES } from "./records";
import type { Item, PaymentStatus, SiteRecord } from "./types";

/** What the customer's own browser gets to see of their order or booking. */
export type RecordView<D = Item> = {
  code: string;
  key: string;
  kind: string;
  status: string;
  paymentStatus: PaymentStatus;
  name: string;
  email: string;
  phone: string;
  total: number;
  due: number;
  createdAt: string;
  payment: { label: string; receipt: string; charged: string; simulated: boolean } | null;
  /** true only if a confirmation email really went out */
  emailed: boolean;
  canPay: boolean;
  canCancel: boolean;
  holdMinutes: number;
  url: string;
  data: D;
};

export async function viewOf<D = Item>(r: SiteRecord): Promise<RecordView<D>> {
  const paid = (await paymentsFor(r.id)).find((p) => p.status === "paid");
  return {
    code: r.code,
    key: r.token,
    kind: r.kind,
    status: r.status,
    paymentStatus: r.payment_status,
    name: r.name,
    email: r.email,
    phone: r.phone,
    total: r.total / 100,
    due: r.due / 100,
    createdAt: new Date(r.created_at).toISOString(),
    payment: paid
      ? {
          label: providerLabel(paid.provider),
          receipt: paid.receipt ?? "",
          charged: new Intl.NumberFormat(app.locale, { style: "currency", currency: paid.charge_currency, currencyDisplay: "code" }).format(paid.charge_amount / 100),
          simulated: paid.mode === "simulator",
        }
      : null,
    emailed: Boolean(r.data._emailed),
    canPay: r.due > 0 && !r.released && (r.payment_status === "pending" || r.payment_status === "failed"),
    canCancel: !r.released && (await app.canCancel(r)),
    holdMinutes: HOLD_MINUTES,
    url: app.resultPath(r),
    // Names starting with "_" are for the server only.
    data: Object.fromEntries(Object.entries(r.data).filter(([k]) => !k.startsWith("_"))) as D,
  };
}
