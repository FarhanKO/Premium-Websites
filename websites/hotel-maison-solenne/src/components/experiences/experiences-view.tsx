"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";

import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, Container, SectionMark, Stepper, TextField } from "@/components/ui/primitives";
import { DayStrip } from "@/components/ui/day-strip";
import { messageOf, post } from "@/lib/api";
import { isClosed } from "@/lib/availability";
import { experiences, type Experience } from "@/lib/experiences";
import { useUI } from "@/lib/store";
import { cn, EMAIL_RE, formatLongDate, formatPrice, parseISODate, startOfDay } from "@/lib/utils";

export function ExperiencesView() {
  const [open, setOpen] = React.useState<string | null>(null);
  return (
    <section className="bg-ivory py-24 lg:py-32">
      <Container>
        <SectionMark index="I" label="Beyond the gates" />
        <div className="mt-16 space-y-24 lg:space-y-36">
          {experiences.map((e, i) => (
            <article key={e.id} id={e.id} className="grid scroll-mt-28 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className={cn("relative aspect-[5/4] overflow-hidden lg:col-span-7", i % 2 === 1 && "lg:order-2 lg:col-start-6")}>
                <Image src={e.image} alt={e.imageAlt ?? ""} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
              </div>
              <div className={cn("flex min-w-0 flex-col justify-end lg:col-span-5", i % 2 === 1 && "lg:col-start-1 lg:row-start-1")}>
                <p className="eyebrow text-ink-3">
                  <span className="font-display mr-3 text-[14px] normal-case italic tracking-normal">0{i + 1}</span>
                  {e.place}
                </p>
                <h2 className="font-display mt-5 text-[clamp(2.2rem,4vw,3.8rem)] leading-[1]">{e.name}</h2>
                <p className="mt-6 text-[16px] leading-relaxed text-ink-2">{e.detail}</p>
                <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-line py-5 text-[13.5px]">
                  <div>
                    <dt className="eyebrow text-[9.5px] text-ink-3">Duration</dt>
                    <dd className="mt-1.5">{e.duration}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-[9.5px] text-ink-3">Season</dt>
                    <dd className="mt-1.5">{e.season}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-[9.5px] text-ink-3">{e.per === "guest" ? "Per guest" : "For the party"}</dt>
                    <dd className="mt-1.5 tabular">{formatPrice(e.price)}</dd>
                  </div>
                </dl>
                <AnimatePresence initial={false} mode="wait">
                  {open === e.id ? (
                    <RequestPanel key="panel" experience={e} onClose={() => setOpen(null)} />
                  ) : (
                    <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <button type="button" onClick={() => setOpen(e.id)} className={buttonClasses({ variant: "outline", className: "mt-8" })}>
                        Ask the concierge <Arrow />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

function RequestPanel({ experience: e, onClose }: { experience: Experience; onClose: () => void }) {
  const now = useNow();
  const toast = useUI((s) => s.toast);
  const [date, setDate] = React.useState<string | null>(null);
  const [guests, setGuests] = React.useState(2);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState("");

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const errs: Record<string, string> = {};
    if (!date) errs.date = "Choose a preferred day.";
    if (!name.trim()) errs.name = "Your name, please.";
    if (!EMAIL_RE.test(email.trim())) errs.email = "A valid email, so we can reply.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setProblem("");
    try {
      await post("messages", { name, email, topic: `Experience: ${e.name}`.slice(0, 80), message: `I'd like to arrange ${e.name}.`, details: { "Preferred day": formatLongDate(parseISODate(date!)), Guests: guests } });
      toast({ title: "The concierge has your request", description: `We'll reply to ${email}.` });
      onClose();
    } catch (err) {
      setProblem(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <motion.form
      onSubmit={submit}
      noValidate
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden"
    >
      <div className="mt-8 border border-line bg-card p-5 sm:p-6">
        <p className="eyebrow mb-3 text-ink-3">Preferred day</p>
        {now && <DayStrip today={startOfDay(now)} value={date} onChange={setDate} days={30} closed={isClosed} label="Preferred day" />}
        {errors.date && <p className="mt-2 text-[13px] text-danger">{errors.date}</p>}
        <div className="mt-4 border-y border-line">
          <Stepper label="Guests" value={guests} min={1} max={6} onChange={setGuests} />
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <TextField id={`${e.id}-name`} label="Name" autoComplete="name" value={name} onChange={(x) => setName(x.target.value)} error={errors.name} />
          <TextField id={`${e.id}-email`} type="email" label="Email" autoComplete="email" value={email} onChange={(x) => setEmail(x.target.value)} error={errors.email} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {problem && (
            <p role="alert" className="w-full text-[14px] text-danger">
              {problem}
            </p>
          )}
          <button type="submit" disabled={busy} className={buttonClasses({ size: "sm" })}>
            {busy ? "Sending…" : "Send request"}
          </button>
          <button type="button" onClick={onClose} className={buttonClasses({ variant: "ghost", size: "sm" })}>
            Cancel
          </button>
        </div>
      </div>
    </motion.form>
  );
}
