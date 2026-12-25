"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Bike, Check, ChefHat, Flame, Package, ReceiptText } from "lucide-react";

import { CancelButton, confirmationNote, paidLine, PayPanel, problemWith, ReviewForm, useRemember, type PayInfo } from "@/components/booking/parts";
import { buttonClasses } from "@/components/ui/button-classes";
import { Eyebrow } from "@/components/ui/primitives";
import { Receipt, ReceiptRow, ReceiptRule } from "@/components/ui/receipt";
import { orderStages, stageOf, type OrderView } from "@/lib/bookings";
import { fullAddress, ordering } from "@/lib/site";
import { cn, formatDate, formatPrice, formatTime, parseISODate } from "@/lib/utils";

/** Follows the statuses the kitchen sets in the admin. */
export function OrderTracker({ order, ...pay }: { order: OrderView } & PayInfo) {
  const router = useRouter();
  const d = order.data;
  const problem = problemWith(order);
  const stages = orderStages[d.fulfilment];
  const stage = stageOf(order);
  const done = stage === stages.length - 1;
  const live = !problem && !done;
  const icons = [ReceiptText, ChefHat, Flame, d.fulfilment === "delivery" ? Bike : Package, Check];
  useRemember(order);

  React.useEffect(() => {
    if (!live) return;
    const t = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, 20_000);
    return () => clearInterval(t);
  }, [live, router]);

  return (
    <div className="mx-auto grid max-w-[1440px] gap-14 px-5 pb-28 pt-32 sm:px-8 lg:grid-cols-[1fr_400px] lg:px-12 lg:pt-40">
      <div>
        <Eyebrow>Order {order.code}</Eyebrow>
        <h1 className="mt-4 font-condensed text-[clamp(3.6rem,9vw,7.5rem)] font-extrabold uppercase leading-[0.84] text-tomato" aria-live="polite">
          {problem ? problem.title : stages[stage]}
          {live && <span className="font-serif text-[0.5em] font-normal normal-case italic text-ink"> grazie, {order.name.split(" ")[0]}</span>}
        </h1>
        {problem && <p className="mt-6 max-w-lg text-lg text-ink-2">{problem.body}</p>}
        {order.canPay && <PayPanel record={order} {...pay} />}

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-ink-2">
          <p>
            {d.slot ? (
              <>
                For <span className="font-semibold text-ink">{formatDate(parseISODate(d.slot.date))}, {formatTime(d.slot.time)}</span>
              </>
            ) : (
              `As soon as possible, usually about ${ordering.leadTime} minutes${d.fulfilment === "delivery" ? " plus the ride" : ""}`
            )}
          </p>
          <p>{d.address ? `To ${d.address.street}, ${d.address.zone}` : `Pickup at ${fullAddress()}`}</p>
        </div>

        {!problem && (
          <>
            <ol className="mt-12 space-y-0">
              {stages.map((label, i) => {
                const Icon = icons[i];
                const state = i < stage ? "done" : i === stage ? "now" : "next";
                return (
                  <li key={label} className="relative flex gap-5 pb-8 last:pb-0">
                    {i < stages.length - 1 && (
                      <span className="absolute left-[23px] top-12 h-[calc(100%-48px)] w-0.5 overflow-hidden bg-line">
                        <motion.span className="block w-full bg-tomato" initial={false} animate={{ height: i < stage ? "100%" : "0%" }} transition={{ duration: 0.8 }} />
                      </span>
                    )}
                    <span
                      className={cn(
                        "relative grid size-12 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-500",
                        state === "done" && "border-tomato bg-tomato text-card",
                        state === "now" && "border-tomato bg-card text-tomato",
                        state === "next" && "border-line bg-card text-ink-3",
                      )}
                    >
                      {state === "now" && !done && <span className="absolute inset-0 animate-ping rounded-full bg-tomato/25" />}
                      <Icon size={20} />
                    </span>
                    <div className="pt-2.5">
                      <p className={cn("text-lg font-semibold", state === "next" && "text-ink-3")}>{label}</p>
                      {state === "now" && !done && <p className="text-sm text-ink-3">{["We've got it.", "Dough stretched, toppings on.", "Almost there.", d.fulfilment === "delivery" ? "Your rider is on the way." : "It's waiting for you at the restaurant.", ""][i]}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="mt-10 rounded-2xl bg-paper-2/70 px-4 py-3 text-sm text-ink-2">
              {live && "This page updates by itself. "}
              {confirmationNote(order)}
            </p>
          </>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/order/" className={buttonClasses()}>
            Order again
          </Link>
          <Link href="/account/#orders" className={buttonClasses({ variant: "outline" })}>
            All my orders
          </Link>
          {order.canCancel && <CancelButton record={order} label="Cancel order" onDone={() => router.refresh()} />}
        </div>
        {done && !problem && (
          <div className="mt-12 max-w-xl">
            <ReviewForm code={order.code} name={order.name} />
          </div>
        )}
      </div>

      <Receipt code={order.code} heading={d.fulfilment === "delivery" ? "Delivery order" : "Pickup order"}>
        <div className="space-y-1">
          {d.lines.map((l, i) => (
            <div key={i}>
              <ReceiptRow label={`${l.qty}× ${l.name}`} value={formatPrice(l.unit * l.qty, { cents: true })} />
              {l.options.length > 0 && <p className="pl-5 text-[11px] text-ink-3">+ {l.options.join(", ")}</p>}
              {l.note && <p className="pl-5 text-[11px] text-ink-3">“{l.note}”</p>}
            </div>
          ))}
        </div>
        <ReceiptRule />
        <div className="space-y-1">
          <ReceiptRow label="Subtotal" value={formatPrice(d.subtotal, { cents: true })} />
          {d.discount > 0 && <ReceiptRow label={`Promo ${d.promo}`} value={`−${formatPrice(d.discount, { cents: true })}`} />}
          {d.fulfilment === "delivery" && <ReceiptRow label="Delivery" value={formatPrice(d.delivery, { cents: true })} />}
          <ReceiptRow label="Tax" value={formatPrice(d.tax, { cents: true })} />
          {d.tip > 0 && <ReceiptRow label="Tip" value={formatPrice(d.tip, { cents: true })} />}
          <ReceiptRow label="TOTAL" value={formatPrice(order.total, { cents: true })} strong />
          {d.giftCredit > 0 && <ReceiptRow label="From gift card" value={`−${formatPrice(d.giftCredit, { cents: true })}`} />}
        </div>
        <ReceiptRule />
        <p className="text-[11px] uppercase tracking-[0.12em] text-ink-3">
          {paidLine(order) ?? (d.pay === "counter" ? `To pay at pickup: ${formatPrice(order.total - d.giftCredit, { cents: true })}` : order.due === 0 ? "Paid with a gift card" : "Not paid")}
          <br />
          {new Date(order.createdAt).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })}
        </p>
      </Receipt>
    </div>
  );
}
