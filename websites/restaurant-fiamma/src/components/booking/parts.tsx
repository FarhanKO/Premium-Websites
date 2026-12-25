"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { PayAgain, type PaymentMethod } from "@/components/shared/payment-methods";
import { buttonClasses } from "@/components/ui/button-classes";
import { Field, Input, Textarea } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import type { AnyView } from "@/lib/bookings";
import { useBag, useRefs, useUI } from "@/lib/store";
import { cn } from "@/lib/utils";

export type PayInfo = { methods: PaymentMethod[]; bdtRate: number };

const good = (r: AnyView) => !r.canPay && !["cancelled", "expired"].includes(r.status);

/** Keeps the private key in this browser, and empties the bag once its order is paid. */
export function useRemember(r: AnyView) {
  const hydrated = useUI((s) => s.hydrated);
  React.useEffect(() => {
    if (!hydrated) return;
    const { paying, setPaying, remember } = useRefs.getState();
    remember({ code: r.code, key: r.key });
    if (paying?.code === r.code && !r.canPay) {
      setPaying(null);
      if (r.kind === "order" && good(r)) useBag.getState().clear();
    }
  }, [hydrated, r]);
}

/** What to say when a booking or order isn't simply confirmed; null when it is. */
export function problemWith(r: AnyView): { title: string; body: string } | null {
  if (r.status === "cancelled") return { title: "Cancelled", body: r.paymentStatus === "paid" ? "We'll refund your payment to the method you used." : r.paymentStatus === "refunded" ? "Your payment has been refunded." : "Nothing was charged." };
  if (r.status === "expired") return { title: "This one expired", body: "It wasn't paid in time, so we've let it go. Nothing was charged, and you're welcome to start again." };
  if (r.status === "needs review") return { title: "We're checking this one", body: "Your payment arrived, but we need to look at it by hand. We'll contact you shortly." };
  if (!r.canPay) return null;
  return r.paymentStatus === "failed"
    ? { title: "The payment didn't go through", body: `Nothing was charged. We're holding this for up to ${r.holdMinutes} minutes, so you can try again.` }
    : { title: "Waiting for your payment", body: `If you've just paid, reload this page in a moment. Otherwise you can pay below. We hold things for up to ${r.holdMinutes} minutes.` };
}

export const confirmationNote = (r: AnyView) =>
  r.emailed ? `We've sent the details to ${r.email}.` : "Keep the reference: with your email address, it opens this page again from My bookings.";

export function PayPanel({ record: r, methods, bdtRate }: { record: AnyView } & PayInfo) {
  return (
    <div className="mt-8 rounded-[26px] border border-line bg-card p-5 sm:p-7">
      <PayAgain code={r.code} orderKey={r.key} methods={methods} amount={r.due} bdtRate={bdtRate} buttonClass={buttonClasses({ size: "lg", className: "mt-5 w-full sm:w-auto" })} />
    </div>
  );
}

export const paidLine = (r: AnyView) => (r.payment ? `${r.paymentStatus === "refunded" ? "Refunded" : "Paid"} · ${r.payment.label} · ${r.payment.charged}${r.payment.simulated ? " · test payment" : ""}` : null);

export function CancelButton({ record: r, label, onDone }: { record: AnyView; label: string; onDone: (r: AnyView) => void }) {
  const [state, setState] = React.useState<"idle" | "sure" | "busy">("idle");
  const [problem, setProblem] = React.useState("");
  const cancel = async () => {
    setState("busy");
    setProblem("");
    try {
      onDone((await post<{ record: AnyView }>("cancel", { code: r.code, key: r.key })).record);
      setState("idle");
    } catch (e) {
      setProblem(messageOf(e));
      setState("idle");
    }
  };
  return (
    <>
      {state === "idle" ? (
        <button type="button" onClick={() => setState("sure")} className={buttonClasses({ variant: "ghost", size: "sm", className: "text-tomato" })}>
          {label}
        </button>
      ) : (
        <>
          <button type="button" onClick={cancel} disabled={state === "busy"} className={buttonClasses({ size: "sm" })}>
            {state === "busy" ? "Cancelling…" : "Yes, cancel it"}
          </button>
          <button type="button" onClick={() => setState("idle")} className={buttonClasses({ variant: "ghost", size: "sm" })}>
            Keep it
          </button>
        </>
      )}
      {problem && (
        <p role="alert" className="w-full text-sm text-tomato">
          {problem}
        </p>
      )}
    </>
  );
}

/** Goes to the owner first; it's shown on the site once they publish it. */
export function ReviewForm({ code, name }: { code: string; name: string }) {
  const [form, setForm] = React.useState({ author: name.split(" ")[0], title: "", body: "" });
  const [rating, setRating] = React.useState(5);
  const [state, setState] = React.useState<"idle" | "busy" | "sent">("idle");
  const [problem, setProblem] = React.useState("");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    setProblem("");
    try {
      await post("reviews", { ...form, rating, order: code });
      setState("sent");
    } catch (err) {
      setProblem(messageOf(err));
      setState("idle");
    }
  };
  if (state === "sent") return <p className="rounded-2xl bg-basil-3 px-5 py-4 text-basil">Thank you. We read every review before it goes on the site.</p>;
  return (
    <form onSubmit={send} noValidate className="space-y-4 rounded-[26px] border border-line bg-card p-5 sm:p-7">
      <h2 className="font-serif text-3xl italic">How was it?</h2>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} ${n === 1 ? "star" : "stars"}`} onClick={() => setRating(n)} className="p-1">
            <Star size={26} className={cn("text-saffron", n <= rating && "fill-current")} />
          </button>
        ))}
      </div>
      <Field label="Your name" htmlFor="rv-name">
        <Input id="rv-name" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} maxLength={60} />
      </Field>
      <Field label="In a few words" htmlFor="rv-title">
        <Input id="rv-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={100} />
      </Field>
      <Field label="Tell us more" htmlFor="rv-body" hint="At least 20 characters">
        <Textarea id="rv-body" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={1500} />
      </Field>
      {problem && (
        <p role="alert" className="text-sm text-tomato">
          {problem}
        </p>
      )}
      <button type="submit" disabled={state === "busy"} className={buttonClasses()}>
        {state === "busy" ? "Sending…" : "Send review"}
      </button>
    </form>
  );
}
