"use client";

import * as React from "react";
import { Gift, X } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";
import { Input } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

export type Redeemed = { code: string; balance: number };

/** Checks a gift card and hands back its balance. The server works out the real credit when the order is placed. */
export function GiftRedeem({ value, onChange, credit }: { value: Redeemed | null; onChange: (g: Redeemed | null) => void; credit: number }) {
  const [code, setCode] = React.useState("");
  const [problem, setProblem] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const id = React.useId();

  const apply = async () => {
    if (!code.trim()) return;
    setBusy(true);
    setProblem("");
    try {
      const { balance } = await post<{ balance: number }>("gift-balance", { code });
      if (balance > 0) {
        onChange({ code: code.trim().toUpperCase(), balance });
        setCode("");
      } else setProblem("That card has nothing left on it.");
    } catch (e) {
      setProblem(messageOf(e));
    }
    setBusy(false);
  };

  if (value)
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-basil-3 px-4 py-2.5 text-sm text-basil">
        <span className="flex items-center gap-2 font-semibold">
          <Gift size={14} /> {value.code} · {formatPrice(credit, { cents: true })} used
        </span>
        <button type="button" onClick={() => onChange(null)} aria-label="Remove gift card">
          <X size={15} />
        </button>
      </div>
    );
  return (
    <div>
      <div className="flex gap-2">
        <label htmlFor={id} className="sr-only">
          Gift card code
        </label>
        <Input
          id={id}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            apply();
          }}
          placeholder="Gift card code"
          className="h-11 uppercase placeholder:normal-case"
        />
        <button type="button" onClick={apply} disabled={busy} className={buttonClasses({ variant: "outline", className: "h-11 shrink-0" })}>
          Use card
        </button>
      </div>
      {problem && (
        <p role="alert" className="mt-2 text-xs text-tomato">
          {problem}
        </p>
      )}
    </div>
  );
}
