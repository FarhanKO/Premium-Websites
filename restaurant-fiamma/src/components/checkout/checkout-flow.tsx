"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bike, Loader2, ShoppingBag, Tag as TagIcon, X } from "lucide-react";

import { GiftRedeem, type Redeemed } from "@/components/gift/gift-redeem";
import { PaymentPicker, taka, type PaymentMethod } from "@/components/shared/payment-methods";
import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Field, Input, Select } from "@/components/ui/primitives";
import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { ApiError, messageOf } from "@/lib/api";
import { book } from "@/lib/book";
import { madeDuring } from "@/lib/menu";
import { bagTotals, type Fulfilment } from "@/lib/pricing";
import { deliveryZones, getOpenState, getOrderSlots, ordering, site, tipOptions } from "@/lib/site";
import { useBag, useUI } from "@/lib/store";
import { cn, digitsOnly, EMAIL_RE, formatPrice, formatTime, toISODate } from "@/lib/utils";

type Errors = Record<string, string>;

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[26px] border border-line bg-card p-5 sm:p-7">
      <h2 className="flex items-center gap-3 text-xl font-semibold">
        <span className="grid size-8 place-items-center rounded-full bg-tomato font-condensed text-lg font-extrabold text-card">{n}</span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function CheckoutFlow({ methods, bdtRate }: { methods: PaymentMethod[]; bdtRate: number }) {
  const router = useRouter();
  const now = useNow();
  const hydrated = useUI((s) => s.hydrated);
  const toast = useUI((s) => s.toast);
  const lines = useBag((s) => s.lines);
  const promoCode = useBag((s) => s.promo);
  const applyPromo = useBag((s) => s.applyPromo);
  const removePromo = useBag((s) => s.removePromo);

  const [fulfilment, setFulfilment] = React.useState<Fulfilment>("pickup");
  const [when, setWhen] = React.useState<"asap" | string>("asap");
  const [zoneId, setZoneId] = React.useState<string>(deliveryZones[0]?.id ?? "");
  const [street, setStreet] = React.useState("");
  const [instructions, setInstructions] = React.useState("");
  const [contact, setContact] = React.useState({ name: "", email: "", phone: "" });
  const [payment, setPayment] = React.useState<"online" | "counter">("online");
  const [provider, setProvider] = React.useState(methods[0]?.id ?? "");
  const [gift, setGift] = React.useState<Redeemed | null>(null);
  const [problem, setProblem] = React.useState("");
  const [tip, setTip] = React.useState<number>(0);
  const [promoInput, setPromoInput] = React.useState("");
  const [promoMsg, setPromoMsg] = React.useState<string | null>(null);
  const [attempted, setAttempted] = React.useState(false);
  const [placing, setPlacing] = React.useState(false);

  const totals = bagTotals(lines, promoCode, { fulfilment, zoneId, tipPercent: tip });
  // Brunch dishes are only made at brunch, so only offer times that work for everything in the bag.
  const fits = (service: Parameters<typeof madeDuring>[1]) => totals.resolved.every((l) => madeDuring(l.dish, service));
  const allSlots = React.useMemo(() => (now ? getOrderSlots(now, 400) : []), [now]);
  const slots = allSlots.filter((s) => fits(s.service)).slice(0, 40);
  const state = now ? getOpenState(now) : null;
  const canAsap = Boolean(state?.open && fits(state.session.service) && allSlots[0]?.dayLabel === "Today");
  const whenValue = when === "asap" && !canAsap ? (slots[0] ? `${toISODate(slots[0].date)}|${slots[0].time}` : "") : when;
  const zone = deliveryZones.find((z) => z.id === zoneId);
  const credit = gift ? Math.min(gift.balance, totals.total) : 0;
  const toPay = totals.total - credit;
  const belowMin = fulfilment === "delivery" && totals.subtotal < ordering.minDelivery;

  const submitPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromo(promoInput, totals.subtotal);
    if (res === null) setPromoMsg("We don't recognise that code.");
    else if (res === "min") setPromoMsg("Your order is too small for that code.");
    else {
      setPromoMsg(null);
      setPromoInput("");
      toast({ title: `${res.code} applied`, description: res.label });
    }
  };

  const validate = () => {
    const e: Errors = {};
    if (!contact.name.trim()) e.name = "Who's the order for?";
    if (!EMAIL_RE.test(contact.email)) e.email = "We'll send the receipt here.";
    if (digitsOnly(contact.phone).length < 7) e.phone = "So we can call if something's wrong.";
    if (fulfilment === "delivery" && street.trim().length < 5) e.street = "Street and number, please.";
    if (!whenValue) e.when = "Pick a time.";
    if (belowMin) e.min = `Delivery starts at ${formatPrice(ordering.minDelivery)}.`;
    return e;
  };
  // Once they've tried to submit, errors follow the fields live.
  const errors: Errors = attempted ? validate() : {};

  const placeOrder = async () => {
    const e = validate();
    setAttempted(true);
    if (Object.keys(e).length) {
      toast({ title: "A few details are missing", description: "Check the highlighted fields." });
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setPlacing(true);
    setProblem("");
    try {
      await book("order", {
        ...contact,
        lines: totals.resolved.map((l) => ({ dishId: l.dishId, optionIds: l.optionIds, qty: l.qty, note: l.note })),
        fulfilment,
        zone: zoneId,
        street,
        instructions,
        slot: whenValue === "asap" ? null : whenValue,
        tip,
        promo: totals.promo?.code ?? null,
        gift: gift?.code ?? "",
        pay: payment,
        provider,
        total: totals.total,
      });
    } catch (err) {
      setPlacing(false);
      setProblem(messageOf(err));
      if (err instanceof ApiError && err.field === "gift") setGift(null);
      // Fetch the latest prices and times, in case they're what changed.
      router.refresh();
    }
  };

  if (!hydrated) {
    return <div className="mx-auto h-[60vh] max-w-[1440px] animate-pulse px-5 pt-10 sm:px-8 lg:px-12" aria-busy="true" />;
  }

  if (totals.resolved.length === 0 && !placing) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-paper-2 text-tomato">
          <ShoppingBag size={30} strokeWidth={1.6} />
        </div>
        <h2 className="mt-6 font-serif text-4xl italic">Your order is empty</h2>
        <p className="mt-2 text-ink-3">Add a pizza or two and come back. We&apos;ll keep the oven hot.</p>
        <Link href="/order/" className={buttonClasses({ className: "mt-6" })}>
          Browse the menu
        </Link>
      </div>
    );
  }

  const slotDays = Array.from(new Set(slots.map((s) => s.dayLabel)));

  return (
    <div className="mx-auto grid max-w-[1440px] gap-8 px-5 pb-28 pt-10 sm:px-8 lg:grid-cols-[1fr_420px] lg:px-12">
      <div className="space-y-5">
        <Section n={1} title="Pickup or delivery?">
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Fulfilment">
            {(
              [
                { id: "pickup", icon: ShoppingBag, title: "Pickup", body: `${site.address.street}. Free.` },
                { id: "delivery", icon: Bike, title: "Delivery", body: `From ${formatPrice(Math.min(...deliveryZones.map((z) => z.fee)), { cents: true })}.` },
              ] as const
            )
              .filter((opt) => opt.id === "pickup" || deliveryZones.length)
              .map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={fulfilment === opt.id}
                onClick={() => {
                  setFulfilment(opt.id);
                  if (opt.id === "delivery") setPayment("online");
                }}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border-[1.5px] p-4 text-left transition-colors",
                  fulfilment === opt.id ? "border-ink bg-paper" : "border-line hover:border-ink/30",
                )}
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", fulfilment === opt.id ? "bg-tomato text-card" : "bg-paper-2 text-ink-2")}>
                  <opt.icon size={18} />
                </span>
                <span>
                  <span className="block font-semibold">{opt.title}</span>
                  <span className="block text-sm text-ink-3">{opt.body}</span>
                </span>
              </button>
            ))}
          </div>

          <AnimatePresence initial={false}>
            {fulfilment === "delivery" && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="grid gap-4 pt-5 sm:grid-cols-2">
                  <Field label="Street address" htmlFor="street" error={errors.street} className="sm:col-span-2">
                    <Input id="street" autoComplete="street-address" value={street} onChange={(e) => setStreet(e.target.value)} aria-invalid={!!errors.street} placeholder="12 Wharf Lane, Apt 3" />
                  </Field>
                  <Field label="Neighbourhood" htmlFor="zone" hint={zone && `Delivery ${formatPrice(zone.fee, { cents: true })} · ${zone.eta}`}>
                    <Select id="zone" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
                      {deliveryZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Instructions for the rider" htmlFor="instr" hint="Optional">
                    <Input id="instr" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Buzzer 3B, leave with the doorman" />
                  </Field>
                </div>
                {belowMin && (
                  <p className="mt-4 rounded-xl bg-saffron-3/70 px-4 py-3 text-sm" role="alert">
                    Delivery starts at {formatPrice(ordering.minDelivery)}. Add {formatPrice(ordering.minDelivery - totals.subtotal, { cents: true })} more, or switch to pickup.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Section>

        <Section n={2} title="When?">
          {!now ? (
            <div className="h-24 animate-pulse rounded-2xl bg-paper-2" />
          ) : (
            <>
              {!canAsap && <p className="mb-4 rounded-xl bg-paper-2 px-4 py-3 text-sm text-ink-2">{slots.length ? "Pick a time and we'll have it ready." : "No times work for everything in your order. Brunch dishes are only made at brunch, so try removing those."}</p>}
              <div className="flex flex-wrap gap-2">
                {canAsap && (
                  <button
                    type="button"
                    onClick={() => setWhen("asap")}
                    aria-pressed={whenValue === "asap"}
                    className={cn("rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold", whenValue === "asap" ? "border-ink bg-ink text-paper" : "border-line")}
                  >
                    As soon as possible · ~{fulfilment === "delivery" ? zone?.eta : `${ordering.leadTime} min`}
                  </button>
                )}
              </div>
              <div className="mt-4 space-y-4">
                {slotDays.slice(0, 3).map((day) => (
                  <div key={day}>
                    <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">{day}</p>
                    <div className="flex flex-wrap gap-2">
                      {slots
                        .filter((s) => s.dayLabel === day)
                        .slice(0, 12)
                        .map((s) => {
                          const v = `${toISODate(s.date)}|${s.time}`;
                          return (
                            <button
                              key={v}
                              type="button"
                              onClick={() => setWhen(v)}
                              aria-pressed={whenValue === v}
                              className={cn(
                                "h-10 rounded-full border-[1.5px] px-3.5 text-sm font-medium tabular-nums transition-colors",
                                whenValue === v ? "border-tomato bg-tomato text-card" : "border-line hover:border-ink/30",
                              )}
                            >
                              {formatTime(s.time)}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>
              {errors.when && <p className="mt-3 text-xs font-medium text-tomato">{errors.when}</p>}
            </>
          )}
        </Section>

        <Section n={3} title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="c-name" error={errors.name} className="sm:col-span-2">
              <Input id="c-name" autoComplete="name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} aria-invalid={!!errors.name} />
            </Field>
            <Field label="Email" htmlFor="c-email" error={errors.email}>
              <Input id="c-email" type="email" autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} aria-invalid={!!errors.email} />
            </Field>
            <Field label="Phone" htmlFor="c-phone" error={errors.phone}>
              <Input id="c-phone" type="tel" autoComplete="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} aria-invalid={!!errors.phone} />
            </Field>
          </div>
        </Section>

        <Section n={4} title="Payment">
          <div className="mb-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Payment method">
            {(
              [
                { id: "online", label: "Pay now" },
                { id: "counter", label: "Pay at pickup", disabled: fulfilment === "delivery" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={payment === p.id}
                disabled={"disabled" in p && p.disabled}
                onClick={() => setPayment(p.id)}
                className={cn(
                  "h-10 rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors disabled:opacity-40",
                  payment === p.id ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/30",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          {payment === "counter" ? (
            <p className="text-ink-2">Pay by card or cash when you collect.</p>
          ) : toPay <= 0 ? (
            <p className="text-ink-2">Your gift card covers everything.</p>
          ) : (
            <PaymentPicker methods={methods} value={provider} onChange={setProvider} takaTotal={taka(toPay, bdtRate)} />
          )}
        </Section>
      </div>

      {/* summary */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-[26px] border border-line bg-card p-5 sm:p-7">
          <h2 className="font-condensed text-3xl font-extrabold uppercase leading-none text-tomato">Summary</h2>
          <ul className="mt-5 space-y-3">
            {totals.resolved.map((l) => (
              <li key={l.key} className="flex gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-paper-2">
                  {l.dish.image && <Image src={l.dish.image} alt="" fill sizes="48px" className="object-cover" />}
                  <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-semibold text-paper">{l.qty}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{l.dish.name}</p>
                  {l.optionText.length > 0 && <p className="truncate text-xs text-ink-3">{l.optionText.join(", ")}</p>}
                </div>
                <p className="text-sm tabular-nums">{formatPrice(l.lineTotal, { cents: true })}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-line pt-5">
            <p className="mb-2 text-sm font-semibold">Tip for the {fulfilment === "delivery" ? "rider" : "kitchen"}</p>
            <div className="grid grid-cols-4 gap-2">
              {tipOptions.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tip === t}
                  onClick={() => setTip(t)}
                  className={cn("h-10 rounded-xl border-[1.5px] text-sm font-semibold", tip === t ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/30")}
                >
                  {t === 0 ? "None" : `${t}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            {totals.promo ? (
              <div className="flex items-center justify-between rounded-xl bg-basil-3 px-4 py-2.5 text-sm">
                <span className="flex items-center gap-2 font-semibold text-basil">
                  <TagIcon size={14} /> {totals.promo.code} · {totals.promo.label}
                </span>
                <button type="button" onClick={removePromo} aria-label="Remove code" className="text-basil">
                  <X size={15} />
                </button>
              </div>
            ) : (
              <form onSubmit={submitPromo} className="flex gap-2">
                <label htmlFor="promo" className="sr-only">
                  Promo code
                </label>
                <Input id="promo" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Promo code" className="h-11 uppercase placeholder:normal-case" />
                <button type="submit" className={buttonClasses({ variant: "outline", className: "h-11 shrink-0" })}>
                  Apply
                </button>
              </form>
            )}
            {promoMsg && <p className="mt-2 text-xs text-tomato">{promoMsg}</p>}
          </div>
          <div className="mt-3">
            <GiftRedeem value={gift} onChange={setGift} credit={credit} />
          </div>

          <dl className="mt-5 space-y-2 border-t border-line pt-5 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-ink-2">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(totals.subtotal, { cents: true })}</dd>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-basil">
                <dt>Discount</dt>
                <dd className="tabular-nums">−{formatPrice(totals.discount, { cents: true })}</dd>
              </div>
            )}
            {fulfilment === "delivery" && (
              <div className="flex justify-between">
                <dt className="text-ink-2">Delivery</dt>
                <dd className="tabular-nums">{totals.delivery === 0 ? "Free" : formatPrice(totals.delivery, { cents: true })}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-2">Tax</dt>
              <dd className="tabular-nums">{formatPrice(totals.tax, { cents: true })}</dd>
            </div>
            {totals.tip > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-2">Tip</dt>
                <dd className="tabular-nums">{formatPrice(totals.tip, { cents: true })}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-line pt-3 text-lg font-semibold">
              <dt>Total</dt>
              <dd className="text-2xl tabular-nums">
                <AnimateDigits value={formatPrice(totals.total, { cents: true })} enterBlur={10} enterY={14} />
              </dd>
            </div>
            {credit > 0 && (
              <div className="flex justify-between text-basil">
                <dt>Gift card</dt>
                <dd className="tabular-nums">−{formatPrice(credit, { cents: true })}</dd>
              </div>
            )}
          </dl>

          {errors.min && <p className="mt-3 text-sm font-medium text-tomato">{errors.min}</p>}
          {problem && (
            <p role="alert" className="mt-4 rounded-xl bg-tomato-3/60 px-4 py-3 text-sm">
              {problem}
            </p>
          )}
          <button type="button" onClick={placeOrder} disabled={placing} className={buttonClasses({ size: "lg", className: "mt-5 w-full" })}>
            {placing ? (
              <>
                <Loader2 size={18} className="animate-spin" /> One moment…
              </>
            ) : (
              <>{payment === "counter" || toPay <= 0 ? "Place order" : "Continue to payment"} · {formatPrice(toPay, { cents: true })}</>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-ink-3">By ordering you agree to our <Link href="/terms/" className="underline underline-offset-4">terms</Link>. See also <Link href="/refunds/" className="underline underline-offset-4">refunds</Link>.</p>
        </div>
      </aside>
    </div>
  );
}
