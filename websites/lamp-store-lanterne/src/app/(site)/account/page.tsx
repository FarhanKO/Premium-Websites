"use client";

import * as React from "react";
import Link from "next/link";
import { Package } from "lucide-react";

import { OrderCard, type OrderView } from "@/components/checkout/order-confirmation";
import { buttonClasses } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { useOrders, useUI } from "@/lib/store";

export default function AccountPage() {
  const hydrated = useUI((s) => s.hydrated);
  const [orders, setOrders] = React.useState<OrderView[] | null>(null);
  const [problem, setProblem] = React.useState("");

  React.useEffect(() => {
    if (!hydrated) return;
    const { refs } = useOrders.getState();
    (refs.length ? post<{ records: OrderView[] }>("orders", { refs }) : Promise.resolve({ records: [] as OrderView[] }))
      .then((r) => setOrders(r.records))
      .catch((e) => {
        setProblem(messageOf(e));
        setOrders([]);
      });
  }, [hydrated]);

  const add = (o: OrderView) => {
    useOrders.getState().remember({ code: o.code, key: o.key });
    setOrders((list) => [o, ...(list ?? []).filter((x) => x.code !== o.code)]);
  };

  if (!hydrated || !orders) return <div className="min-h-[70vh]" aria-busy="true" />;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-12 sm:px-8 sm:pt-16">
      <h1 className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.9] tracking-[-0.04em]">Order history</h1>
      <p className="mt-4 text-ink-2">Orders placed in this browser. Ordered on another device? Find it with your order number.</p>
      <FindOrder onFound={add} />
      {problem && <p role="alert" className="mt-6 text-danger">{problem}</p>}

      {orders.length === 0 ? (
        <div className="mt-12 rounded-[28px] bg-paper-2 px-6 py-20 text-center">
          <Package size={28} className="mx-auto text-ink-3" />
          <p className="mt-5 font-display text-3xl">No orders yet</p>
          <p className="mt-2 text-ink-2">Orders you place will show up here.</p>
          <Link href="/shop/" className={buttonClasses({ size: "lg", className: "mt-8" })}>
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-12 space-y-10">
          {orders.map((o) => (
            <li key={o.code}>
              <p className="mb-3 flex flex-wrap justify-between gap-2 font-mono text-xs uppercase tracking-[0.2em] text-ink-2">
                <span>Order {o.code}</span>
                {o.canPay && <Link href={o.url} className="underline underline-offset-4">Pay now</Link>}
              </p>
              <OrderCard order={o} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FindOrder({ onFound }: { onFound: (o: OrderView) => void }) {
  const [code, setCode] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [problem, setProblem] = React.useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProblem("");
    try {
      onFound((await post<{ record: OrderView }>("lookup", { code, email })).record);
      setCode("");
    } catch (err) {
      setProblem(messageOf(err));
    }
  };
  const field = "mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-surface px-4 outline-none focus:border-ink";
  return (
    <form onSubmit={submit} noValidate className="mt-6 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <label className="text-sm">Order number<input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className={field} placeholder="LN-7KQ2MX" /></label>
      <label className="text-sm">Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
      <button type="submit" className={buttonClasses({ variant: "outline" })}>Find order</button>
      {problem && <p role="alert" className="text-sm text-danger sm:col-span-3">{problem}</p>}
    </form>
  );
}
