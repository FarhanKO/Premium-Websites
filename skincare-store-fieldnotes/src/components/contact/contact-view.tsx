"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Clock, LoaderCircle, Mail, MapPin, Phone, Send } from "lucide-react";

import { storeFaqs } from "@/components/home/sections";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { buttonClasses, Eyebrow, Reveal, SectionHeader, SplitHeading } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const topics = [
  { id: "order", label: "An order" },
  { id: "advice", label: "Skin advice" },
  { id: "stockists", label: "Stockists" },
  { id: "press", label: "Press" },
  { id: "other", label: "Something else" },
] as const;

type Topic = (typeof topics)[number]["id"];
type Form = { name: string; email: string; topic: Topic; order: string; message: string; copy: boolean };
type Errors = Partial<Record<keyof Form, string>>;

const MAX = 600;

function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Tell us your name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = "Enter a valid email address";
  if (f.topic === "order" && !/^FN-[A-Z0-9]{6}$/i.test(f.order.trim())) e.order = "Order numbers look like FN-7KQ2MX";
  if (f.message.trim().length < 20) e.message = "A little more detail helps (20+ characters)";
  return e;
}

export function ContactView() {
  const address = site.address.split("\n").filter(Boolean);
  const hours = site.hours.split("\n").filter(Boolean).map((l) => l.split("|").map((p) => p.trim()));
  return (
    <>
      <section className="bg-paper-2">
        <div className="relative mx-auto max-w-[1600px] px-5 pb-20 pt-16 sm:px-10 lg:px-[5vw] sm:pt-24">
          <Eyebrow className="mb-6 animate-fade-up">Say hello</Eyebrow>
          <SplitHeading as="h1" play text={"Write to us,\n*we write back.*"} className="font-display text-[clamp(3rem,7.6vw,7.6rem)] leading-[0.95] tracking-[-0.06em]" />
          <p className="animate-fade-up mt-8 max-w-xl text-lg leading-relaxed text-ink-2" style={{ animationDelay: "0.45s", animationDuration: "0.8s" }}>
            Questions about an order, help choosing something for your skin, or just a hello. A person reads every note and replies by email.
          </p>
        </div>
      </section>

      <section className="bg-paper py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 sm:px-10 lg:px-[5vw] lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <aside className="space-y-4 lg:col-span-5">
            {[
              { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}`, note: "Best for orders and returns" },
              { icon: Phone, label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/[^+\d]/g, "")}`, note: "During opening hours" },
            ].filter((c) => c.value).map((c, i) => (
              <Reveal key={c.label} delay={i * 0.06}>
                <a href={c.href} className="group flex items-center gap-5 rounded-none bg-surface p-5 shadow-[0_10px_30px_-22px_rgba(26,23,20,0.35)] transition hover:-translate-y-0.5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-forest text-clay-2 transition-colors group-hover:bg-moss group-hover:text-paper">
                    <c.icon size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] uppercase tracking-[0.2em] text-ink-3">{c.label}</span>
                    <span className="block truncate font-display text-xl tracking-tight">{c.value}</span>
                    <span className="block text-sm text-ink-3">{c.note}</span>
                  </span>
                  <ArrowUpRight size={18} className="text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </Reveal>
            ))}

            <Reveal delay={0.12}>
              <div id="studio" className="scroll-mt-24 overflow-hidden rounded-none bg-forest text-paper">
                <div className="relative aspect-[16/9]">
                  <Image src="https://images.unsplash.com/photo-1612630711966-6cf62079234e" alt="Amber jars with wooden lids on a pale shelf" fill sizes="(min-width:1024px) 38vw, 100vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/20 to-transparent" />
                  <p className="absolute bottom-4 left-5 font-display text-3xl tracking-tight">Visit the studio</p>
                </div>
                <div className="grid gap-6 p-5 sm:grid-cols-2">
                  <div className="flex gap-3">
                    <MapPin size={18} className="mt-0.5 shrink-0 text-clay-2" />
                    <p className="text-sm leading-relaxed text-paper/75">
                      {address.map((l) => (
                        <span key={l} className="block">
                          {l}
                        </span>
                      ))}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Clock size={18} className="mt-0.5 shrink-0 text-clay-2" />
                    <dl className="w-full space-y-1 text-sm">
                      {hours.map(([d, h]) => (
                        <div key={d} className="flex justify-between gap-3">
                          <dt className="text-paper/55">{d}</dt>
                          <dd className="tabular-nums text-paper/85">{h}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-paper-2 py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 sm:px-10 lg:px-[5vw] lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader eyebrow="Before you write" title={"Quick\n*answers.*"} />
            <Reveal delay={0.1}>
              <Link href="/shop/" className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
                Or browse the shop <ArrowUpRight size={15} />
              </Link>
            </Reveal>
          </div>
          <Reveal className="lg:col-span-8">
            <MotionAccordion items={storeFaqs()} className="[&>div]:p-0" />
          </Reveal>
        </div>
      </section>
    </>
  );
}

function ContactForm() {
  const [f, setF] = React.useState<Form>({ name: "", email: "", topic: "advice", order: "", message: "", copy: true });
  const [errors, setErrors] = React.useState<Errors>({});
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setF((p) => ({ ...p, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(f);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    setProblem("");
    try {
      const topic = topics.find((t) => t.id === f.topic)!.label;
      const res = await post<{ copied: boolean }>("messages", { ...f, topic, details: f.topic === "order" ? { "Order number": f.order } : {} });
      setCopied(res.copied);
      setState("sent");
    } catch (err) {
      setProblem(messageOf(err));
      setState("idle");
    }
  };

  const field = (error?: string) =>
    cn("w-full rounded-2xl border bg-surface px-4 outline-none transition-colors focus:border-ink", error ? "border-danger" : "border-ink/15");

  return (
    <div className="relative overflow-hidden rounded-none bg-surface p-6 shadow-[0_20px_60px_-36px_rgba(26,23,20,0.45)] sm:p-10">
      <AnimatePresence mode="wait" initial={false}>
        {state === "sent" ? (
          <motion.div key="sent" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-[520px] flex-col items-start justify-center">
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="grid size-16 place-items-center rounded-full bg-forest text-paper"
            >
              <Check size={28} strokeWidth={2.5} />
            </motion.span>
            <p className="mt-8 font-display text-5xl leading-none tracking-[-0.03em]">Message received.</p>
            <p className="mt-4 max-w-md text-lg text-ink-2">
              Thanks, {f.name.split(" ")[0]}. We&apos;ll reply to <strong className="font-medium text-ink">{f.email}</strong>.{copied && " A copy is on its way to you."}
            </p>
            <button
              type="button"
              onClick={() => {
                setF({ name: "", email: "", topic: "advice", order: "", message: "", copy: true });
                setState("idle");
              }}
              className={buttonClasses({ variant: "outline", className: "mt-8" })}
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" ref={formRef} onSubmit={submit} noValidate exit={{ opacity: 0, y: -12 }} className="space-y-6">
            <div>
              <p className="font-display text-3xl tracking-tight">Send us a message</p>
              <p className="mt-1 text-sm text-ink-3">All fields are required unless marked optional.</p>
            </div>

            <fieldset>
              <legend className="mb-3 text-sm text-ink-2">What is it about?</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {topics.map((t) => {
                  const on = f.topic === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => set("topic", t.id)}
                      className={cn("relative rounded-none border px-4 py-2 text-sm transition-colors", on ? "border-forest text-paper" : "border-ink/15 hover:border-ink/40")}
                    >
                      {on && <motion.span layoutId="topic-pill" className="absolute inset-0 bg-forest" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                      <span className="relative">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" error={errors.name}>
                <input name="name" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} className={cn(field(errors.name), "h-12")} />
              </Field>
              <Field label="Email" error={errors.email}>
                <input name="email" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} className={cn(field(errors.email), "h-12")} />
              </Field>
            </div>

            <AnimatePresence initial={false}>
              {f.topic === "order" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <Field label="Order number" hint="Find it in your confirmation email or Order history." error={errors.order}>
                    <input
                      name="order"
                      value={f.order}
                      onChange={(e) => set("order", e.target.value.toUpperCase())}
                      placeholder="FN-7KQ2MX"
                      aria-invalid={!!errors.order}
                      className={cn(field(errors.order), "h-12 uppercase placeholder:normal-case")}
                    />
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>

            <Field label="Message" error={errors.message} counter={`${f.message.length}/${MAX}`}>
              <textarea
                name="message"
                rows={6}
                maxLength={MAX}
                value={f.message}
                onChange={(e) => set("message", e.target.value)}
                aria-invalid={!!errors.message}
                placeholder={f.topic === "advice" ? "Tell us about your skin: dry, oily, easily upset, and what you use now." : "How can we help?"}
                className={cn(field(errors.message), "resize-none py-3")}
              />
            </Field>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-2.5 text-sm text-ink-2">
                <input type="checkbox" checked={f.copy} onChange={(e) => set("copy", e.target.checked)} className="size-4 accent-ink" />
                Email me a copy
              </label>
              <button type="submit" disabled={state === "sending"} className={buttonClasses({ size: "lg" })}>
                {state === "sending" ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send message <Send size={16} className="transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                  </>
                )}
              </button>
            </div>
            {problem && <p role="alert" className="text-sm text-danger">{problem}</p>}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, hint, error, counter, children }: { label: string; hint?: string; error?: string; counter?: string; children: React.ReactElement<{ id?: string }> }) {
  const id = React.useId();
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm text-ink-2">
          {label}
        </label>
        {counter && <span className="text-xs tabular-nums text-ink-3">{counter}</span>}
      </div>
      {React.cloneElement(children, { id })}
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : hint ? <p className="mt-1.5 text-xs text-ink-3">{hint}</p> : null}
    </div>
  );
}
