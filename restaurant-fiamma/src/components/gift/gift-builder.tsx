"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2, Search } from "lucide-react";

import type { PayInfo } from "@/components/booking/parts";
import { GiftCardArt } from "@/components/gift/gift-card-art";
import { PaymentPicker, taka } from "@/components/shared/payment-methods";
import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Field, Input, SectionTitle, Textarea } from "@/components/ui/primitives";
import { Tilt } from "@/components/unlumen-ui/primitives/tilt";
import { messageOf, post } from "@/lib/api";
import { book } from "@/lib/book";
import { giftAmounts, giftDesigns, giftExperiences, type GiftDesign } from "@/lib/events";
import { cn, EMAIL_RE, formatPrice, toISODate } from "@/lib/utils";

const swatch: Record<GiftDesign, string> = {
  pomodoro: "bg-tomato",
  basilico: "bg-basil",
  lino: "linen ring-1 ring-inset ring-line",
  notte: "bg-ink",
};

export function GiftBuilder({ methods, bdtRate }: PayInfo) {
  const now = useNow();
  const [kind, setKind] = React.useState<"amount" | "experience">("amount");
  const [amount, setAmount] = React.useState(() => (giftAmounts.includes(100) ? 100 : (giftAmounts[0] ?? 100)));
  const [custom, setCustom] = React.useState("");
  const [experience, setExperience] = React.useState(giftExperiences[0]?.id ?? "");
  const [design, setDesign] = React.useState<GiftDesign>("pomodoro");
  const [to, setTo] = React.useState("");
  const [toEmail, setToEmail] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [sendLater, setSendLater] = React.useState(false);
  const [deliverOn, setDeliverOn] = React.useState("");
  const [provider, setProvider] = React.useState(methods[0]?.id ?? "");
  const [problem, setProblem] = React.useState("");
  const [attempted, setAttempted] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const exp = giftExperiences.find((e) => e.id === experience);
  const customValue = Number(custom);
  const value = kind === "experience" ? (exp?.value ?? 0) : custom ? customValue : amount;
  const label = kind === "experience" ? exp?.name : undefined;
  const minDate = now ? toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)) : undefined;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (kind === "amount" && custom && (!Number.isInteger(customValue) || customValue < 25 || customValue > 1000)) errs.custom = "Whole dollars, $25 to $1,000.";
    if (to.trim().length < 2) errs.to = "Who is it for?";
    if (!EMAIL_RE.test(toEmail)) errs.toEmail = "We'll email the card here.";
    if (from.trim().length < 2) errs.from = "So they know who to thank.";
    if (sendLater && (!deliverOn || (minDate && deliverOn < minDate))) errs.deliverOn = "Pick a day from tomorrow.";
    if (!EMAIL_RE.test(email)) errs.email = "For your own confirmation.";
    return errs;
  };
  const errors = attempted ? validate() : {};

  const buy = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setAttempted(true);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setSaving(true);
    setProblem("");
    try {
      await book("gift", { experience: kind === "experience" ? experience : null, amount: value, total: value, design, to, toEmail, from, email, message, deliverOn: sendLater ? deliverOn : null, provider });
    } catch (err) {
      setSaving(false);
      setProblem(messageOf(err));
    }
  };

  return (
    <>
      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:px-12 lg:py-24">
        {/* live preview */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Tilt rotationFactor={12} className="mx-auto w-full max-w-lg">
            <GiftCardArt design={design} amount={value} label={label} to={to || undefined} from={from || undefined} />
          </Tilt>
          <AnimatePresence>
            {message && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto mt-8 max-w-md rounded-2xl bg-card px-5 py-4 text-center font-serif text-xl italic leading-snug text-ink-2 shadow-sm"
              >
                “{message}”
              </motion.p>
            )}
          </AnimatePresence>
          <p className="mt-6 text-center text-sm text-ink-3">Valid for three years · use it in the restaurant, for online orders or for events</p>
        </div>

        <form onSubmit={buy} noValidate className="space-y-8">
              <fieldset>
                <legend className="mb-3 text-lg font-semibold">What would you like to give?</legend>
                <div className="inline-flex rounded-full border border-line bg-card p-1" role="radiogroup">
                  {(giftExperiences.length ? (["amount", "experience"] as const) : (["amount"] as const)).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={kind === k}
                      onClick={() => setKind(k)}
                      className={cn("h-10 rounded-full px-5 text-sm font-semibold transition-colors", kind === k ? "bg-ink text-paper" : "text-ink-2")}
                    >
                      {k === "amount" ? "An amount" : "An experience"}
                    </button>
                  ))}
                </div>

                {kind === "amount" ? (
                  <div className="mt-5 flex flex-wrap items-start gap-2">
                    {giftAmounts.map((a) => (
                      <button
                        key={a}
                        type="button"
                        aria-pressed={!custom && amount === a}
                        onClick={() => {
                          setAmount(a);
                          setCustom("");
                        }}
                        className={cn(
                          "h-14 min-w-[88px] rounded-2xl border-[1.5px] px-4 font-condensed text-2xl font-extrabold transition-colors",
                          !custom && amount === a ? "border-tomato bg-tomato text-card" : "border-line bg-card hover:border-ink/30",
                        )}
                      >
                        ${a}
                      </button>
                    ))}
                    <Field label="Other amount" htmlFor="g-custom" error={errors.custom} className="w-36 [&>label]:sr-only">
                      <Input id="g-custom" inputMode="numeric" placeholder="Other $" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, "").slice(0, 4))} aria-invalid={!!errors.custom} className="h-14" />
                    </Field>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-2">
                    {giftExperiences.map((x) => (
                      <button
                        key={x.id}
                        type="button"
                        aria-pressed={experience === x.id}
                        onClick={() => setExperience(x.id)}
                        className={cn(
                          "flex items-center justify-between gap-4 rounded-2xl border-[1.5px] px-5 py-4 text-left transition-colors",
                          experience === x.id ? "border-ink bg-card" : "border-line hover:border-ink/30",
                        )}
                      >
                        <span>
                          <span className="block font-semibold">{x.name}</span>
                          <span className="block text-sm text-ink-3">{x.blurb}</span>
                        </span>
                        <span className="font-serif text-2xl italic">${x.value}</span>
                      </button>
                    ))}
                  </div>
                )}
              </fieldset>

              <fieldset>
                <legend className="mb-3 text-lg font-semibold">Pick a design</legend>
                <div className="flex flex-wrap gap-3">
                  {giftDesigns.map((d) => (
                    <button key={d.id} type="button" aria-pressed={design === d.id} onClick={() => setDesign(d.id)} className="group flex flex-col items-center gap-1.5">
                      <span className={cn("block h-12 w-20 rounded-xl transition-transform group-hover:-translate-y-0.5", swatch[d.id], design === d.id && "ring-2 ring-ink ring-offset-2 ring-offset-paper")} />
                      <span className={cn("text-xs", design === d.id ? "font-semibold" : "text-ink-3")}>{d.name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-lg font-semibold">Who&apos;s it for?</legend>
                <Field label="Their name" htmlFor="g-to" error={errors.to}>
                  <Input id="g-to" value={to} onChange={(e) => setTo(e.target.value)} maxLength={30} aria-invalid={!!errors.to} />
                </Field>
                <Field label="Their email" htmlFor="g-to-email" error={errors.toEmail}>
                  <Input id="g-to-email" type="email" value={toEmail} onChange={(e) => setToEmail(e.target.value)} aria-invalid={!!errors.toEmail} />
                </Field>
                <Field label="From" htmlFor="g-from" error={errors.from}>
                  <Input id="g-from" value={from} onChange={(e) => setFrom(e.target.value)} maxLength={30} aria-invalid={!!errors.from} />
                </Field>
                <Field label="Your email" htmlFor="g-email" error={errors.email}>
                  <Input id="g-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
                </Field>
                <Field label="Send on" htmlFor="g-when" error={errors.deliverOn} className="sm:col-span-2">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setSendLater(false)} aria-pressed={!sendLater} className={cn("h-12 shrink-0 rounded-2xl border-[1.5px] px-4 text-sm font-semibold", !sendLater ? "border-ink bg-ink text-paper" : "border-line bg-card")}>
                      Now
                    </button>
                    <Input
                      id="g-when"
                      type="date"
                      min={minDate}
                      value={deliverOn}
                      onFocus={() => setSendLater(true)}
                      onChange={(e) => {
                        setSendLater(true);
                        setDeliverOn(e.target.value);
                      }}
                      aria-invalid={!!errors.deliverOn}
                      className={cn(!sendLater && "text-ink-3")}
                    />
                  </div>
                </Field>
                <Field label="A short note" htmlFor="g-msg" hint={`${200 - message.length} characters left`} className="sm:col-span-2">
                  <Textarea id="g-msg" value={message} onChange={(e) => setMessage(e.target.value.slice(0, 200))} placeholder="Happy birthday! Dinner's on me." className="min-h-24" />
                </Field>
              </fieldset>

              <fieldset>
                <legend className="mb-3 text-lg font-semibold">Payment</legend>
                <PaymentPicker methods={methods} value={provider} onChange={setProvider} takaTotal={taka(value || 0, bdtRate)} />
              </fieldset>

              {problem && (
                <p role="alert" className="text-sm text-tomato">
                  {problem}
                </p>
              )}
              <button type="submit" disabled={saving} className={buttonClasses({ size: "lg", className: "w-full" })}>
                {saving ? <Loader2 size={18} className="animate-spin" /> : `Buy gift card · ${formatPrice(value || 0)}`}
              </button>
              <p className="text-center text-xs text-ink-3">
                By buying you agree to our <Link href="/terms/" className="underline underline-offset-4">gift card terms</Link>.
              </p>
        </form>
      </section>

      <BalanceChecker />
    </>
  );
}

function BalanceChecker() {
  const [code, setCode] = React.useState("");
  const [result, setResult] = React.useState<{ balance: number; label: string } | null>(null);
  const [problem, setProblem] = React.useState("");

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    setProblem("");
    try {
      setResult(await post("gift-balance", { code }));
    } catch (err) {
      setProblem(messageOf(err));
    }
  };

  return (
    <section className="border-t border-line bg-paper-2/60">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-12">
        <SectionTitle eyebrow="Already have one?" title="Check your" accent="balance" intro="Enter the code from the email." />
        <div className="self-center">
          <form onSubmit={check} className="flex gap-2">
            <label htmlFor="balance-code" className="sr-only">
              Gift card code
            </label>
            <Input id="balance-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="GIFT-XXXX-XXXX" className="h-14 font-mono uppercase tracking-[0.1em] placeholder:tracking-normal" />
            <button type="submit" className={buttonClasses({ variant: "ink", size: "lg", className: "shrink-0" })}>
              <Search size={17} /> Check
            </button>
          </form>
          <div className="mt-4 min-h-16" aria-live="polite">
            {result && (
              <p className="flex items-center gap-3 rounded-2xl bg-card px-5 py-4">
                <span className="grid size-8 place-items-center rounded-full bg-basil-3 text-basil">
                  <Check size={16} />
                </span>
                <span>
                  <span className="font-semibold">{formatPrice(result.balance, { cents: result.balance % 1 !== 0 })} left</span> ({result.label}).
                </span>
              </p>
            )}
            {problem && <p className="rounded-2xl bg-tomato-3/60 px-5 py-4 text-ink-2">{problem}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
