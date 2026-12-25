"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Check, Tag, X } from "lucide-react";

import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { cartTotals, useCart } from "@/lib/store";
import { promoCodes, shippingMethods, site, type ShippingMethod } from "@/lib/site";
import { cn, formatPrice } from "@/lib/utils";

export function PromoField() {
  const promo = useCart((s) => s.promo);
  const applyPromo = useCart((s) => s.applyPromo);
  const removePromo = useCart((s) => s.removePromo);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  if (promo)
    return (
      <div className="flex items-center justify-between rounded-xl bg-moss/10 px-4 py-3 text-sm">
        <span className="inline-flex items-center gap-2">
          <Check size={15} className="text-moss" /> <span className="font-mono">{promo}</span> applied
        </span>
        <button type="button" onClick={removePromo} className="text-ink-3 hover:text-ink" aria-label="Remove discount code">
          <X size={15} />
        </button>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!code.trim()) return;
        const ok = applyPromo(code);
        const known = promoCodes.find((p) => p.code === code.trim().toUpperCase());
        setError(ok ? null : known?.minSubtotal ? `${known.code} needs a subtotal of ${formatPrice(known.minSubtotal)} or more.` : "That code isn't valid.");
        if (ok) setCode("");
      }}
    >
      <label htmlFor="promo" className="sr-only">Discount code</label>
      <div className="flex gap-2">
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-ink/15 bg-surface px-3.5 focus-within:border-ink">
          <Tag size={15} className="text-ink-3" />
          <input id="promo" value={code} onChange={(e) => { setCode(e.target.value); setError(null); }} placeholder="Discount code" className="min-w-0 flex-1 bg-transparent text-sm uppercase outline-none placeholder:normal-case placeholder:text-ink-3" aria-invalid={!!error} aria-describedby={error ? "promo-error" : undefined} />
        </div>
        <button type="submit" className="h-11 rounded-xl bg-ink px-4 text-sm font-medium text-paper hover:bg-night-3 disabled:opacity-40" disabled={!code.trim()}>
          Apply
        </button>
      </div>
      {error && <p id="promo-error" className="mt-1.5 text-xs text-danger">{error}</p>}
    </form>
  );
}

export function OrderSummary({ method, showItems = true, className }: { method?: ShippingMethod; showItems?: boolean; className?: string }) {
  const lines = useCart((s) => s.lines);
  const promoCode = useCart((s) => s.promo);
  const t = cartTotals(lines, promoCode, method);

  return (
    <div className={cn("rounded-[28px] bg-paper-2 p-6", className)}>
      {showItems && (
        <ul className="mb-6 space-y-4 border-b border-ink/10 pb-6">
          <AnimatePresence initial={false}>
            {t.items.map((l) => (
              <motion.li key={l.key} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-paper-3">
                  <Image src={l.product.images[0]} alt="" fill sizes="64px" className="object-cover" />
                  <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-ink text-[10px] text-paper">{l.qty}</span>
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium">{l.product.name}</p>
                  <p className="text-ink-3">{l.finish.name}</p>
                </div>
                <p className="text-sm tabular-nums">{formatPrice(l.lineTotal)}</p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <PromoField />

      <dl className="mt-6 space-y-2.5 text-sm">
        <Row label="Subtotal" value={formatPrice(t.subtotal, { cents: true })} />
        {t.savings > 0 && <Row label="Sale savings" value={`−${formatPrice(t.savings, { cents: true })}`} className="text-moss" />}
        {t.discount > 0 && <Row label={`Discount (${t.promo?.code})`} value={`−${formatPrice(t.discount, { cents: true })}`} className="text-moss" />}
        <Row
          label={method ? `Shipping · ${method.name}` : "Shipping"}
          value={t.shipping === 0 ? (method || t.freeShipping ? "Free" : `From ${formatPrice(shippingMethods[0]?.price ?? 0)}`) : formatPrice(t.shipping, { cents: true })}
        />
        <Row label={`Estimated tax (${Math.round(site.taxRate * 10000) / 100}%)`} value={formatPrice(t.tax, { cents: true })} />
      </dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-ink/10 pt-5">
        <span className="font-medium">Total</span>
        <span className="flex items-baseline gap-2">
          <span className="text-xs text-ink-3">USD</span>
          <AnimateDigits value={formatPrice(t.total, { cents: true })} className="font-display text-3xl" enterBlur={10} enterY={18} />
        </span>
      </div>
    </div>
  );
}

function Row({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn("flex justify-between", className)}>
      <dt className={cn(!className && "text-ink-2")}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
