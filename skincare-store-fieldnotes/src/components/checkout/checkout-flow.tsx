"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, ChevronDown, LoaderCircle, Lock } from "lucide-react";

import { OrderSummary } from "@/components/cart/order-summary";
import { PaymentPicker, taka, type PaymentMethod } from "@/components/shared/payment-methods";
import { buttonClasses } from "@/components/ui/primitives";
import { ApiError, messageOf, post } from "@/lib/api";
import { shippingMethods, type ShippingMethod } from "@/lib/site";
import { cartTotals, useCart, useOrders, useUI } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

const steps = ["Information", "Delivery", "Payment"] as const;

type Form = {
  email: string;
  news: boolean;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  region: string;
  postal: string;
  country: string;
  phone: string;
  method: ShippingMethod["id"];
  provider: string;
};

type Errors = Partial<Record<keyof Form, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!EMAIL_RE.test(f.email)) e.email = "Enter a valid email address";
    if (!f.firstName.trim()) e.firstName = "Required";
    if (!f.lastName.trim()) e.lastName = "Required";
    if (f.address1.trim().length < 4) e.address1 = "Enter your street address";
    if (!f.city.trim()) e.city = "Required";
    if (f.postal.trim().length < 3) e.postal = "Enter a postal code";
    if (f.phone && !/^[+\d][\d\s()-]{6,}$/.test(f.phone)) e.phone = "Enter a valid phone number";
  }
  return e;
}

export function CheckoutFlow({ methods, bdtRate, countries }: { methods: PaymentMethod[]; bdtRate: number; countries: string[] }) {
  const hydrated = useUI((s) => s.hydrated);
  const lines = useCart((s) => s.lines);
  const promo = useCart((s) => s.promo);
  const [step, setStep] = React.useState(0);
  const [errors, setErrors] = React.useState<Errors>({});
  const [placing, setPlacing] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  const [summaryOpen, setSummaryOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);
  const [f, setF] = React.useState<Form>({
    email: "",
    news: false,
    firstName: "",
    lastName: "",
    address1: "",
    address2: "",
    city: "",
    region: "",
    postal: "",
    country: "United States",
    phone: "",
    method: "standard",
    provider: methods[0]?.id ?? "",
  });

  const method = shippingMethods.find((m) => m.id === f.method) ?? shippingMethods[0];
  const totals = cartTotals(lines, promo, method);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setF((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(step, f);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    placeOrder();
  };

  const placeOrder = async () => {
    setPlacing(true);
    setProblem("");
    const { paying, setPaying, remember } = useOrders.getState();
    try {
      const res = await post<{ code: string; key: string; url: string }>("checkout", {
        ...f,
        method: method.id,
        kind: "order",
        lines: totals.items.map((l) => ({ slug: l.slug, scentId: l.scent.id, qty: l.qty })),
        promo: totals.promo?.code ?? null,
        total: totals.total,
        replaces: paying,
      });
      remember(res);
      setPaying({ code: res.code, key: res.key });
      window.location.assign(res.url);
    } catch (err) {
      setProblem(messageOf(err));
      setPlacing(false);
      const field = err instanceof ApiError ? err.field : undefined;
      if (field && field in f && !["provider", "method"].includes(field)) {
        setErrors({ [field]: messageOf(err) });
        setStep(0);
      }
    }
  };

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;

  if (totals.count === 0 && !placing)
    return (
      <div className="mx-auto max-w-lg px-4 py-32 text-center">
        <h1 className="font-display text-5xl tracking-tight">Nothing to check out</h1>
        <p className="mt-3 text-ink-2">Your bag is empty. Add something lovely first.</p>
        <Link href="/shop/" className={buttonClasses({ size: "lg", className: "mt-8" })}>
          Go to the shop
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-10 sm:px-10 sm:pt-14 lg:px-[5vw]">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h1 className="font-display text-5xl tracking-[-0.03em] sm:text-6xl">Checkout</h1>

          <ol className="mt-8 flex flex-wrap items-center gap-0.5 text-[13px] max-[359px]:text-[11px] sm:gap-2 sm:text-sm" aria-label="Checkout progress">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center sm:gap-2">
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => setStep(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={cn("inline-flex items-center gap-1.5 max-[359px]:gap-1 rounded-none sm:gap-2 py-1 pl-1 pr-1.5 sm:pr-3 transition-colors", i === step ? "bg-ink text-paper" : i < step ? "text-ink hover:bg-ink/5" : "text-ink-3")}
                >
                  <span className={cn("grid size-6 place-items-center rounded-full text-xs", i === step ? "bg-paper text-ink" : i < step ? "bg-moss text-paper" : "bg-ink/10")}>
                    {i < step ? <Check size={13} /> : i + 1}
                  </span>
                  {s}
                </button>
                {i < steps.length - 1 && <span className="hidden h-px w-10 bg-ink/20 sm:block" />}
              </li>
            ))}
          </ol>

          {/* Mobile order summary toggle */}
          <div className="mt-6 lg:hidden">
            <button type="button" onClick={() => setSummaryOpen((o) => !o)} className="flex w-full items-center justify-between rounded-2xl bg-paper-2 px-5 py-4 text-sm" aria-expanded={summaryOpen}>
              <span className="inline-flex items-center gap-2">
                {summaryOpen ? "Hide" : "Show"} order summary <ChevronDown size={15} className={cn("transition-transform", summaryOpen && "rotate-180")} />
              </span>
              <span className="font-display text-lg tabular-nums">{formatPrice(totals.total, { cents: true })}</span>
            </button>
            <AnimatePresence initial={false}>
              {summaryOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <OrderSummary method={step > 0 ? method : undefined} className="mt-3" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <form ref={formRef} onSubmit={next} noValidate className="mt-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                {step === 0 && (
                  <div className="space-y-10">
                    <fieldset className="min-w-0">
                      <legend className="mb-4 font-display text-2xl tracking-tight">Contact</legend>
                      <Field label="Email" name="email" type="email" autoComplete="email" value={f.email} onChange={(v) => set("email", v)} error={errors.email} />
                      <label className="mt-3 flex items-center gap-2.5 text-sm text-ink-2">
                        <input type="checkbox" checked={f.news} onChange={(e) => set("news", e.target.checked)} className="size-4 accent-ink" />
                        Email me about new drops and offers
                      </label>
                    </fieldset>
                    <fieldset className="min-w-0">
                      <legend className="mb-4 font-display text-2xl tracking-tight">Shipping address</legend>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField label="Country" name="country" value={f.country} onChange={(v) => set("country", v)} options={countries} className="sm:col-span-2" />
                        <Field label="First name" name="firstName" autoComplete="given-name" value={f.firstName} onChange={(v) => set("firstName", v)} error={errors.firstName} />
                        <Field label="Last name" name="lastName" autoComplete="family-name" value={f.lastName} onChange={(v) => set("lastName", v)} error={errors.lastName} />
                        <Field label="Address" name="address1" autoComplete="address-line1" value={f.address1} onChange={(v) => set("address1", v)} error={errors.address1} className="sm:col-span-2" />
                        <Field label="Apartment, suite (optional)" name="address2" autoComplete="address-line2" value={f.address2} onChange={(v) => set("address2", v)} className="sm:col-span-2" />
                        <Field label="City" name="city" autoComplete="address-level2" value={f.city} onChange={(v) => set("city", v)} error={errors.city} />
                        <div className="grid grid-cols-2 gap-4">
                          <Field label="State / region" name="region" autoComplete="address-level1" value={f.region} onChange={(v) => set("region", v)} />
                          <Field label="Postal code" name="postal" autoComplete="postal-code" value={f.postal} onChange={(v) => set("postal", v)} error={errors.postal} />
                        </div>
                        <Field label="Phone (optional, for delivery updates)" name="phone" type="tel" autoComplete="tel" value={f.phone} onChange={(v) => set("phone", v)} error={errors.phone} className="sm:col-span-2" />
                      </div>
                    </fieldset>
                  </div>
                )}

                {step === 1 && (
                  <fieldset className="min-w-0">
                    <legend className="mb-4 font-display text-2xl tracking-tight">Delivery method</legend>
                    <Recap f={f} onEdit={() => setStep(0)} />
                    <div className="mt-6 space-y-3" role="radiogroup">
                      {shippingMethods.map((m) => {
                        const price = m.freeEligible && totals.freeShipping ? 0 : m.price;
                        const active = method.id === m.id;
                        return (
                          <label key={m.id} className={cn("flex cursor-pointer items-center gap-4 rounded-2xl border p-5 transition-colors", active ? "border-ink bg-surface" : "border-ink/15 hover:border-ink/40")}>
                            <input type="radio" name="method" value={m.id} checked={active} onChange={() => set("method", m.id)} className="size-4 accent-ink" />
                            <div className="flex-1">
                              <p className="font-medium">{m.name}</p>
                              <p className="text-sm text-ink-3">
                                {m.detail} · {m.minDays === m.maxDays ? m.minDays : `${m.minDays}–${m.maxDays}`} business days
                              </p>
                            </div>
                            <p className="tabular-nums">{price === 0 ? "Free" : formatPrice(price)}</p>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                {step === 2 && (
                  <fieldset className="min-w-0">
                    <legend className="mb-4 font-display text-2xl tracking-tight">Payment</legend>
                    <Recap f={f} method={method} onEdit={() => setStep(0)} />
                    <p className="mb-5 mt-6 text-sm text-ink-2">Test mode: every method uses a sandbox, so no real money is taken. You&apos;ll go to the payment page next and come back here.</p>
                    <PaymentPicker methods={methods} value={f.provider} onChange={(id) => set("provider", id)} takaTotal={taka(totals.total, bdtRate)} />
                  </fieldset>
                )}
              </motion.div>
            </AnimatePresence>

            {problem && <p role="alert" className="mt-6 rounded-2xl border border-danger/40 px-4 py-3 text-sm text-danger">{problem}</p>}
            {step === 2 && (
              <p className="mt-6 text-sm text-ink-2">
                By paying you agree to our <Link href="/terms/" target="_blank" className="underline underline-offset-2">terms of sale</Link>. See also our <Link href="/privacy/" target="_blank" className="underline underline-offset-2">privacy policy</Link>.
              </p>
            )}
            <div className="mt-10 flex flex-col-reverse items-center gap-4 sm:flex-row sm:justify-between">
              {step > 0 ? (
                <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
                  <ArrowLeft size={15} /> Back to {steps[step - 1].toLowerCase()}
                </button>
              ) : (
                <Link href="/cart/" className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
                  <ArrowLeft size={15} /> Return to bag
                </Link>
              )}
              <button type="submit" disabled={placing} className={buttonClasses({ size: "lg", className: "w-full sm:w-auto" })}>
                {placing ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" /> Opening payment…
                  </>
                ) : step < 2 ? (
                  `Continue to ${steps[step + 1].toLowerCase()}`
                ) : (
                  <>
                    <Lock size={16} /> Pay {formatPrice(totals.total, { cents: true })}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <aside className="hidden lg:col-span-5 lg:block" aria-label="Order summary">
          <div className="sticky top-24">
            <OrderSummary method={step > 0 ? method : undefined} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Recap({ f, method, onEdit }: { f: Form; method?: ShippingMethod; onEdit: () => void }) {
  return (
    <div className="divide-y divide-ink/10 rounded-2xl border border-ink/15 px-5 text-sm">
      <div className="flex gap-4 py-3">
        <span className="w-20 shrink-0 text-ink-3">Contact</span>
        <span className="min-w-0 flex-1 break-words">{f.email}</span>
        <button type="button" onClick={onEdit} className="underline underline-offset-2">Change</button>
      </div>
      <div className="flex gap-4 py-3">
        <span className="w-20 shrink-0 text-ink-3">Ship to</span>
        <span className="min-w-0 flex-1 break-words">
          {f.address1}, {f.city} {f.postal}, {f.country}
        </span>
        <button type="button" onClick={onEdit} className="underline underline-offset-2">Change</button>
      </div>
      {method && (
        <div className="flex gap-4 py-3">
          <span className="w-20 shrink-0 text-ink-3">Method</span>
          <span className="flex-1">{method.name}</span>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  className,
  adornment,
  ...rest
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  className?: string;
  adornment?: React.ReactNode;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "name">) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm text-ink-2">
        {label}
      </label>
      <div className={cn("flex h-12 items-center gap-2 rounded-xl border bg-surface px-4 transition-colors focus-within:border-ink", error ? "border-danger" : "border-ink/15")}>
        <input
          id={id}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 bg-transparent outline-none"
          {...rest}
        />
        {adornment}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({ label, name, value, onChange, options, className }: { label: string; name: string; value: string; onChange: (v: string) => void; options: string[]; className?: string }) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm text-ink-2">
        {label}
      </label>
      <div className="relative">
        <select id={id} name={name} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="country-name" className="h-12 w-full appearance-none rounded-xl border border-ink/15 bg-surface px-4 outline-none focus:border-ink">
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-3" />
      </div>
    </div>
  );
}
