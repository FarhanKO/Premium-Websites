"use client";

import * as React from "react";

import { PayAgain, type PaymentMethod } from "@/components/shared/payment-methods";
import { buttonClasses } from "@/components/ui/button-classes";
import { TextArea, TextField } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import type { AnyView } from "@/lib/bookings";
import { useRefs, useUI } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export type PayInfo = { methods: PaymentMethod[]; bdtRate: number };

export const euros = (n: number) => formatPrice(n, { cents: n % 1 !== 0 });

/** Keeps the private key in this browser, so the booking is listed under My stay. */
export function useRemember(r: AnyView) {
  const hydrated = useUI((s) => s.hydrated);
  React.useEffect(() => {
    if (!hydrated) return;
    const { paying, setPaying, remember } = useRefs.getState();
    remember({ code: r.code, key: r.key });
    if (paying?.code === r.code && !r.canPay) setPaying(null);
  }, [hydrated, r]);
}

/** What to say when a booking isn't simply confirmed; null when it is. */
export function problemWith(r: AnyView): { title: string; body: string } | null {
  if (r.status === "cancelled") {
    const fee = r.kind === "stay" ? (r.data.cancelFee ?? 0) : 0;
    const paid = r.paymentStatus === "paid" ? r.due : 0;
    const back = Math.max(0, paid - fee);
    const body = [
      fee > 0 && `The cancellation fee is ${euros(fee)}.`,
      r.paymentStatus === "refunded" ? "Your refund has been made." : back > 0 ? `We'll refund ${euros(back)} to the method you used.` : !fee && "Nothing was charged.",
    ].filter(Boolean).join(" ");
    return { title: "This booking is cancelled", body };
  }
  if (r.status === "expired") return { title: "This booking expired", body: "It wasn't paid in time, so we've released the room. Nothing was charged, and you're welcome to start again." };
  if (r.status === "needs review") return { title: "We're checking this one", body: "Your payment arrived, but we need to look at the booking by hand. We'll contact you shortly." };
  if (!r.canPay) return null;
  return r.paymentStatus === "failed"
    ? { title: "The payment didn't go through", body: `Nothing was charged. We're holding the room for up to ${r.holdMinutes} minutes, so you can try again.` }
    : { title: "Waiting for your payment", body: `If you've just paid, reload this page in a moment. Otherwise you can pay below. We hold the room for up to ${r.holdMinutes} minutes.` };
}

export const confirmationNote = (r: AnyView) =>
  r.emailed ? `We've sent the details to ${r.email}.` : "Keep the reference: with your email address, it opens this page again.";

export const paidLine = (r: AnyView) => (r.payment ? `${r.paymentStatus === "refunded" ? "Refunded" : "Paid"} · ${r.payment.label} · ${r.payment.charged}${r.payment.simulated ? " · test payment" : ""}` : null);

export function PayPanel({ record: r, methods, bdtRate }: { record: AnyView } & PayInfo) {
  return (
    <div className="mt-10 border border-line bg-card p-6 sm:p-8">
      <PayAgain code={r.code} orderKey={r.key} methods={methods} amount={r.due} bdtRate={bdtRate} buttonClass={buttonClasses({ size: "lg", className: "mt-6 w-full sm:w-auto" })} />
    </div>
  );
}

export function CancelPanel({ record: r, note, onDone }: { record: AnyView; note: string; onDone: (r: AnyView) => void }) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  const cancel = async () => {
    setBusy(true);
    setProblem("");
    try {
      onDone((await post<{ record: AnyView }>("cancel", { code: r.code, key: r.key })).record);
    } catch (e) {
      setProblem(messageOf(e));
      setBusy(false);
    }
  };
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonClasses({ variant: "ghost", className: "text-danger hover:text-danger" })}>
        Cancel {r.kind === "stay" ? "this stay" : "this booking"}
      </button>
    );
  return (
    <div role="group" aria-labelledby="cancel-title" className="mt-4 w-full border border-danger/40 bg-card p-6">
      <p id="cancel-title" className="font-display text-2xl">
        Cancel {r.kind === "stay" ? "this stay" : "this booking"}?
      </p>
      <p className="mt-3 text-[14.5px] text-ink-2">{note}</p>
      {problem && (
        <p role="alert" className="mt-3 text-[14px] text-danger">
          {problem}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={cancel} disabled={busy} className={buttonClasses({ className: "bg-danger before:bg-ink" })}>
          {busy ? "Cancelling…" : "Yes, cancel"}
        </button>
        <button type="button" onClick={() => setOpen(false)} disabled={busy} className={buttonClasses({ variant: "outline" })}>
          Keep it
        </button>
      </div>
    </div>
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
  if (state === "sent") return <p className="mt-14 border-l border-brass pl-5 text-[15px] text-ink-2">Thank you. We read every review before it goes on the site.</p>;
  return (
    <form onSubmit={send} noValidate className="no-print mt-14 border border-line bg-card p-6 sm:p-10">
      <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)]">How was your visit?</h2>
      <fieldset className="mt-6">
        <legend className="eyebrow text-ink-3">Your rating</legend>
        <div className="mt-3 flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} aria-label={`${n} out of 5`} className="peer sr-only" />
              <span aria-hidden className="grid size-11 place-items-center border border-line-2 font-display text-lg peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:outline peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brass">
                {n}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <TextField id="rv-name" label="Your name" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} maxLength={60} />
        <TextField id="rv-title" label="In a few words" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={100} />
      </div>
      <TextArea id="rv-body" label="Tell us more" className="mt-8" placeholder="At least 20 characters" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={1500} />
      {problem && (
        <p role="alert" className="mt-4 text-[14px] text-danger">
          {problem}
        </p>
      )}
      <button type="submit" disabled={state === "busy"} className={buttonClasses({ className: "mt-8" })}>
        {state === "busy" ? "Sending…" : "Send review"}
      </button>
    </form>
  );
}
