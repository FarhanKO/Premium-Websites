"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Accessibility, Bus, Car, Check, Copy, Loader2, Mail, MapPin, Phone } from "lucide-react";

import { OpenStatus } from "@/components/site/open-status";
import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Field, Input, Select, SectionTitle, Textarea } from "@/components/ui/primitives";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { HarbourMap } from "@/components/visit/harbour-map";
import { messageOf, post } from "@/lib/api";
import { faqs, travel } from "@/lib/live";
import { fullAddress, hoursTable, phoneHref, site } from "@/lib/site";
import { useUI } from "@/lib/store";
import { cn, EMAIL_RE, formatTime } from "@/lib/utils";

const travelIcons: Record<string, typeof Bus> = { bus: Bus, car: Car, access: Accessibility };

export function VisitView() {
  const now = useNow(60_000);
  const toast = useUI((s) => s.toast);
  const today = now?.getDay();

  return (
    <>
      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:px-12">
        <div>
          <OpenStatus />
          <h2 className="mt-6 font-condensed text-5xl font-extrabold uppercase leading-[0.88] text-tomato">Opening hours</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {hoursTable.map((row) => {
              const isToday = row.day === today;
              return (
                <div key={row.day} className={cn("flex justify-between gap-4 px-3 py-3.5 text-[15px]", isToday && "rounded-xl bg-card")}>
                  <dt className={cn("font-medium", isToday && "text-tomato")}>
                    {row.name}
                    {isToday && <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-3">Today</span>}
                  </dt>
                  <dd className="text-right text-ink-2">
                    {row.sessions.length
                      ? row.sessions.map((s) => (
                          <span key={s.label} className="block sm:inline sm:before:mx-2 sm:before:content-['·'] sm:first:before:hidden">
                            {s.label} {formatTime(s.open)}–{formatTime(s.close)}
                          </span>
                        ))
                      : "Closed"}
                  </dd>
                </div>
              );
            })}
          </dl>
          <p className="mt-4 text-sm text-ink-3">The kitchen takes last orders 30 minutes before close.</p>

          <div className="mt-10 space-y-3">
            <p className="text-lg">{fullAddress()}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(fullAddress());
                  toast({ title: "Address copied" });
                }}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <Copy size={14} /> Copy address
              </button>
              <a href={phoneHref()} className={buttonClasses({ variant: "outline", size: "sm" })}>
                <Phone size={14} /> {site.phone}
              </a>
              <a href={`mailto:${site.email}`} className={buttonClasses({ variant: "outline", size: "sm" })}>
                <Mail size={14} /> Email us
              </a>
            </div>
          </div>
        </div>

        <div>
          <HarbourMap className="aspect-[600/420]" />
          {site.maps && (
            <a href={site.maps} target="_blank" rel="noreferrer" className={buttonClasses({ variant: "outline", size: "sm", className: "mt-4" })}>
              <MapPin size={14} /> Open in Google Maps
            </a>
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {travel.map((g) => {
              const Icon = travelIcons[g.id] ?? MapPin;
              return (
              <div key={g.id} className="rounded-2xl border border-line bg-card p-4">
                <Icon size={20} className="text-tomato" />
                <p className="mt-3 font-semibold">{g.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-3">{g.body}</p>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-paper-2/60 py-20">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12">
          <SectionTitle eyebrow="Good to know" title="Questions," accent="answered" intro={<>Anything else? Call us or use the form below. Booking a table is quickest <Link href="/reserve/" className="text-tomato underline underline-offset-4">online</Link>.</>} />
          <MotionAccordion items={faqs} />
        </div>
      </section>

      <ContactForm />
    </>
  );
}

const topics = ["General question", "Feedback on a visit", "Press", "Jobs", "Suppliers"];

function ContactForm() {
  const [form, setForm] = React.useState({ name: "", email: "", topic: topics[0], message: "" });
  const [attempted, setAttempted] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = React.useState("");

  const validate = () => {
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Your name, please.";
    if (!EMAIL_RE.test(form.email)) errs.email = "So we can reply.";
    if (form.message.trim().length < 10) errs.message = "A little more detail, please (10+ characters).";
    return errs;
  };
  const errors = attempted ? validate() : {};

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setAttempted(true);
    if (Object.keys(errs).length) return;
    setState("sending");
    setProblem("");
    try {
      await post("messages", form);
      setState("sent");
    } catch (err) {
      setProblem(messageOf(err));
      setState("idle");
    }
  };

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionTitle eyebrow="Write to us" title="Say" accent="ciao" intro="A person reads every message." />
        <div className="rounded-[28px] border border-line bg-card p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {state === "sent" ? (
              <motion.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-10 text-center">
                <div className="mx-auto grid size-16 place-items-center rounded-full bg-basil-3 text-basil">
                  <Check size={28} />
                </div>
                <p className="mt-5 font-serif text-4xl italic">Message received.</p>
                <p className="mt-2 text-ink-2">We&apos;ll reply to {form.email} soon.</p>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ name: "", email: "", topic: topics[0], message: "" });
                    setAttempted(false);
                    setState("idle");
                  }}
                  className={buttonClasses({ variant: "outline", className: "mt-6" })}
                >
                  Write another
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" htmlFor="m-name" error={errors.name}>
                  <Input id="m-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} />
                </Field>
                <Field label="Email" htmlFor="m-email" error={errors.email}>
                  <Input id="m-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} />
                </Field>
                <Field label="Topic" htmlFor="m-topic" className="sm:col-span-2">
                  <Select id="m-topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                    {topics.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Message" htmlFor="m-msg" error={errors.message} className="sm:col-span-2">
                  <Textarea id="m-msg" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} maxLength={1500} aria-invalid={!!errors.message} />
                </Field>
                {problem && (
                  <p role="alert" className="text-sm text-tomato sm:col-span-2">
                    {problem}
                  </p>
                )}
                <button type="submit" disabled={state === "sending"} className={buttonClasses({ size: "lg", className: "sm:col-span-2" })}>
                  {state === "sending" ? <Loader2 size={18} className="animate-spin" /> : "Send message"}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
