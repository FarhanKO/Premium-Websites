"use client";

import * as React from "react";

import { messageOf, post } from "@/lib/api";

export type PaymentMethod = { id: string; label: string; hint: string; bdt: boolean; simulated: boolean };

/** Colours follow the text around it, so it sits on any background. */
export function PaymentPicker({ methods, value, onChange, takaTotal }: { methods: PaymentMethod[]; value: string; onChange: (id: string) => void; takaTotal?: string }) {
  if (!methods.length) return <p role="alert">Online payment isn&apos;t available right now. Please contact us.</p>;
  return (
    <div role="radiogroup" aria-label="Payment method" className="space-y-2.5">
      {methods.map((m) => (
        <label
          key={m.id}
          className="flex cursor-pointer items-center gap-4 rounded-xl border border-current/20 px-4 py-3.5 transition-colors hover:border-current/50 has-checked:border-current has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
        >
          <input type="radio" name="provider" value={m.id} checked={value === m.id} onChange={() => onChange(m.id)} className="size-4 shrink-0 accent-current" />
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{m.label}</span>
            <span className="block text-sm opacity-75">{m.hint}</span>
          </span>
          {m.bdt && takaTotal && value === m.id && <span className="shrink-0 text-sm tabular-nums">{takaTotal}</span>}
        </label>
      ))}
    </div>
  );
}

export const taka = (amount: number, rate: number) => `about BDT ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount * rate)}`;

/** Shown on an order or booking that hasn't been paid yet. */
const never = () => () => {};

export function PayAgain({ code, orderKey, methods, amount, bdtRate, buttonClass }: { code: string; orderKey: string; methods: PaymentMethod[]; amount: number; bdtRate: number; buttonClass: string }) {
  const [provider, setProvider] = React.useState(methods[0]?.id ?? "");
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  // Off until the page's scripts run, so an early tap isn't lost and the method shown is the one that's used.
  const ready = React.useSyncExternalStore(never, () => true, () => false);
  const pay = async () => {
    setBusy(true);
    setProblem("");
    try {
      const { url } = await post<{ url: string }>("pay", { code, key: orderKey, provider });
      window.location.assign(url);
    } catch (e) {
      setProblem(messageOf(e));
      setBusy(false);
    }
  };
  return (
    <fieldset disabled={!ready} className="min-w-0">
      <PaymentPicker methods={methods} value={provider} onChange={setProvider} takaTotal={taka(amount, bdtRate)} />
      {problem && <p role="alert" className="mt-3 text-sm">{problem}</p>}
      <button type="button" onClick={pay} disabled={busy || !provider} className={buttonClass}>
        {busy ? "Opening payment…" : "Pay now"}
      </button>
    </fieldset>
  );
}
