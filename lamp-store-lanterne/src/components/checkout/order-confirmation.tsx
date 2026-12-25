"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check, Clock } from "lucide-react";

import { PayAgain, type PaymentMethod } from "@/components/shared/payment-methods";
import { buttonClasses } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { useCart, useOrders, useUI } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import type { RecordView } from "@/server/views";

export type OrderData = {
  address: string;
  method: string;
  eta: string;
  lines: { slug: string; name: string; finish: string; qty: number; price: number; image: string }[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
};
export type OrderView = RecordView<OrderData>;

function headline(o: OrderView) {
  const first = o.name.split(" ")[0];
  if (o.status === "cancelled") return { title: "Order cancelled.", body: o.paymentStatus === "paid" ? "We'll refund your payment to the method you used." : "Nothing was charged." };
  if (o.status === "expired") return { title: "This order expired.", body: "It wasn't paid in time, so the pieces went back on sale. Your bag is still here if you'd like to try again." };
  if (o.status === "needs review") return { title: `Thank you, ${first}.`, body: "Your payment arrived, but we need to check your order by hand. We'll contact you shortly." };
  if (o.canPay)
    return o.paymentStatus === "failed"
      ? { title: "The payment didn't go through.", body: `Nothing was charged. We're holding your order for up to ${o.holdMinutes} minutes, so you can try again.` }
      : { title: "Waiting for your payment.", body: `If you've just paid, reload this page in a moment. Otherwise you can pay below. We hold orders for up to ${o.holdMinutes} minutes.` };
  return { title: `Thank you, ${first}.`, body: o.emailed ? `Your order is confirmed. We've sent the details to ${o.email}.` : "Your order is confirmed. Keep the order number: with your email address, it opens this page again from Order history." };
}

export function OrderConfirmation({ order, methods, bdtRate }: { order: OrderView; methods: PaymentMethod[]; bdtRate: number }) {
  const hydrated = useUI((s) => s.hydrated);
  const good = !order.canPay && !["cancelled", "expired"].includes(order.status);
  const { title, body } = headline(order);

  // Once this browser's own checkout is paid, empty the bag it came from.
  React.useEffect(() => {
    if (!hydrated) return;
    const { paying, setPaying, remember } = useOrders.getState();
    remember({ code: order.code, key: order.key });
    if (paying?.code === order.code && !order.canPay) {
      setPaying(null);
      if (good) useCart.getState().clear();
    }
  }, [hydrated, order, good]);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-14 sm:px-8 sm:pt-20">
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
        className={good ? "grid size-16 place-items-center rounded-full bg-ember text-night shadow-[0_0_60px_-6px_rgba(243,180,110,0.9)]" : "grid size-16 place-items-center rounded-full bg-paper-3 text-ink"}
      >
        {good ? <Check size={28} strokeWidth={2.5} /> : <Clock size={26} />}
      </motion.div>
      <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-ink-3">Order {order.code}</p>
      <h1 className="mt-2 font-display text-[clamp(2.8rem,6vw,4.8rem)] leading-[0.95] tracking-[-0.04em]">{title}</h1>
      <p className="mt-4 max-w-lg text-lg text-ink-2">{body}</p>

      {order.canPay && (
        <div className="mt-8 rounded-[28px] bg-surface p-6 sm:p-8">
          <PayAgain code={order.code} orderKey={order.key} methods={methods} amount={order.due} bdtRate={bdtRate} buttonClass={buttonClasses({ size: "lg", className: "mt-5 w-full sm:w-auto" })} />
        </div>
      )}

      <OrderCard order={order} className="mt-12" />

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/shop/" className={buttonClasses({ size: "lg" })}>
          Continue shopping <ArrowRight size={18} />
        </Link>
        <Link href="/account/" className={buttonClasses({ variant: "outline", size: "lg" })}>
          Order history
        </Link>
      </div>
    </div>
  );
}

function CancelOrder({ order }: { order: OrderView }) {
  const [state, setState] = React.useState<"idle" | "sure" | "busy">("idle");
  const [problem, setProblem] = React.useState("");
  const cancel = async () => {
    setState("busy");
    try {
      await post("cancel", { code: order.code, key: order.key });
      window.location.reload();
    } catch (e) {
      setProblem(messageOf(e));
      setState("idle");
    }
  };
  return (
    <div className="mt-6 border-t border-ink/10 pt-5 text-sm">
      {state === "idle" ? (
        <button type="button" onClick={() => setState("sure")} className="text-ink-2 underline underline-offset-4 hover:text-danger">
          Cancel this order
        </button>
      ) : (
        <p className="flex flex-wrap items-center gap-3">
          Cancel order {order.code}?
          <button type="button" onClick={cancel} disabled={state === "busy"} className={buttonClasses({ size: "sm" })}>{state === "busy" ? "Cancelling…" : "Cancel order"}</button>
          <button type="button" onClick={() => setState("idle")} className="underline underline-offset-4">Keep it</button>
        </p>
      )}
      {problem && <p role="alert" className="mt-2 text-danger">{problem}</p>}
    </div>
  );
}

export function OrderCard({ order, className }: { order: OrderView; className?: string }) {
  const d = order.data;
  return (
    <div className={`rounded-[28px] bg-paper-2 p-6 sm:p-8 ${className ?? ""}`}>
      <div className="grid gap-6 border-b border-ink/10 pb-6 text-sm sm:grid-cols-3">
        <div>
          <p className="text-ink-2">Estimated arrival</p>
          <p className="mt-1 font-medium">{d.eta}</p>
          <p className="text-ink-2">{d.method}, {order.status}</p>
        </div>
        <div>
          <p className="text-ink-2">Ship to</p>
          <p className="mt-1 whitespace-pre-line">{d.address}</p>
        </div>
        <div>
          <p className="text-ink-2">Payment</p>
          {order.payment ? (
            <>
              <p className="mt-1">{order.payment.label}{order.paymentStatus === "refunded" ? ", refunded" : ""}</p>
              <p className="text-ink-2">{order.payment.charged}, {order.payment.simulated ? "test payment" : "sandbox"}</p>
            </>
          ) : (
            <p className="mt-1">Not paid</p>
          )}
          <p className="text-ink-2">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</p>
        </div>
      </div>
      <ul className="space-y-4 py-6">
        {d.lines.map((l) => (
          <li key={`${l.slug}-${l.finish}`} className="flex items-center gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-paper-3">
              <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <Link href={`/shop/${l.slug}/`} className="font-medium hover:underline">
                {l.name}
              </Link>
              <p className="text-ink-2">
                {l.finish} · Qty {l.qty}
              </p>
            </div>
            <p className="text-sm tabular-nums">{formatPrice(l.price * l.qty)}</p>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 border-t border-ink/10 pt-5 text-sm">
        <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="tabular-nums">{formatPrice(d.subtotal, { cents: true })}</dd></div>
        {d.discount > 0 && <div className="flex justify-between text-moss"><dt>Discount</dt><dd className="tabular-nums">−{formatPrice(d.discount, { cents: true })}</dd></div>}
        <div className="flex justify-between"><dt className="text-ink-2">Shipping</dt><dd className="tabular-nums">{d.shipping === 0 ? "Free" : formatPrice(d.shipping, { cents: true })}</dd></div>
        <div className="flex justify-between"><dt className="text-ink-2">Tax</dt><dd className="tabular-nums">{formatPrice(d.tax, { cents: true })}</dd></div>
        <div className="flex justify-between pt-2 text-base font-medium"><dt>Total</dt><dd className="font-display text-2xl tabular-nums">{formatPrice(order.total, { cents: true })}</dd></div>
      </dl>
      {order.canCancel && <CancelOrder order={order} />}
    </div>
  );
}
