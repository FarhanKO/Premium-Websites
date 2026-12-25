import type { Metadata } from "next";
import Link from "next/link";

import { OrderConfirmation, type OrderData } from "@/components/checkout/order-confirmation";
import { buttonClasses } from "@/components/ui/button-classes";
import { paymentMethods } from "@/server/payments";
import { expireStale, getRecordForVisitor } from "@/server/records";
import { getSettings } from "@/server/settings";
import { viewOf } from "@/server/views";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function OrderPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { order, key } = await searchParams;
  await expireStale();
  const record = await getRecordForVisitor(String(order ?? ""), String(key ?? ""));
  if (!record || record.kind !== "order")
    return (
      <div className="mx-auto max-w-lg px-4 py-32 text-center">
        <h1 className="font-display text-5xl tracking-tight">Order not found</h1>
        <p className="mt-3 text-ink-2">That link doesn&apos;t match an order. You can look it up with your order number and email.</p>
        <Link href="/account/" className={buttonClasses({ size: "lg", className: "mt-8" })}>
          Find an order
        </Link>
      </div>
    );
  return <OrderConfirmation order={await viewOf<OrderData>(record)} methods={paymentMethods()} bdtRate={Number((await getSettings()).bdt_rate)} />;
}
