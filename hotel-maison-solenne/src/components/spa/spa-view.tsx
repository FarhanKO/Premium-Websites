"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useInView } from "motion/react";

import { getLenis, useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { DayStrip, SlotPicker } from "@/components/ui/day-strip";
import { Arrow, Container, SectionMark, SelectField, TextField } from "@/components/ui/primitives";
import { CountUp } from "@/components/unlumen-ui/count-up";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { messageOf } from "@/lib/api";
import { isClosed } from "@/lib/availability";
import { book } from "@/lib/book";
import { therapists } from "@/lib/bookings";
import { DAYS_AHEAD } from "@/lib/dining";
import { img } from "@/lib/media";
import { categories, getTreatment, spaSlots, treatments, type Treatment } from "@/lib/spa";
import { facts, faqs, words } from "@/lib/story";
import { cn, digitsOnly, EMAIL_RE, formatPrice, parseISODate, startOfDay } from "@/lib/utils";

export function SpaView() {
  const offered = categories.filter((c) => treatments.some((t) => t.category === c));
  const [cat, setCat] = React.useState<Treatment["category"]>(offered[0] ?? "Rituals");
  const [chosen, setChosen] = React.useState(treatments[0]?.id ?? "");
  const factList = React.useRef<HTMLDListElement>(null);
  const intro = words("spa-intro");
  const questions = faqs.filter((q) => q.page === "spa");
  const inView = useInView(factList, { once: true, margin: "0px 0px -10% 0px" });

  const choose = (id: string) => {
    setChosen(id);
    const el = document.getElementById("book");
    if (!el) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: -80, duration: 1.2 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <SectionMark index="I" label="The spa" />
          <div className="mt-14 grid gap-14 lg:grid-cols-2">
            <p className="font-display text-[clamp(1.9rem,3.4vw,3.2rem)] leading-[1.12]">
              {intro.title} {intro.accent && <em>{intro.accent}</em>}
            </p>
            <p className="max-w-lg self-end text-[16px] leading-relaxed text-ink-2">
              {intro.body}
            </p>
          </div>
          <dl ref={factList} className="mt-20 grid grid-cols-2 border-y border-line lg:grid-cols-4">
            {facts.filter((f) => f.page === "spa").map((f, i) => (
              <div key={f.id} className={cn("py-8", i > 0 && "border-l border-line pl-6 lg:pl-8", i === 2 && "border-l-0 pl-0 lg:border-l lg:pl-8")}>
                <dd className="font-display flex items-baseline text-[clamp(2.8rem,5vw,4.6rem)] leading-none tabular">
                  {inView ? <CountUp to={f.value} duration={1.8} /> : <span className="opacity-0">{f.value}</span>}
                  <span className="text-[0.45em]">{f.suffix}</span>
                </dd>
                <dt className="mt-4 text-[14px] text-ink-2">{f.label}</dt>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="bg-ivory-2 py-24 lg:py-32">
        <Container>
          <SectionMark index="II" label="Treatments" />
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-b border-line" role="tablist" aria-label="Treatment categories">
            {offered.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={cat === c}
                aria-controls="treatments"
                onClick={() => setCat(c)}
                className={cn("font-display relative pb-4 text-[clamp(1.4rem,2.4vw,2rem)] transition-colors", cat === c ? "text-ink" : "text-ink-3 hover:text-ink")}
              >
                {c}
                {cat === c && <motion.span layoutId="spa-tab" className="absolute inset-x-0 -bottom-px h-px bg-ink" />}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={cat} id="treatments" role="tabpanel" aria-label={cat} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <ul className="divide-y divide-line">
              {treatments
                .filter((t) => t.category === cat)
                .map((t) => (
                  <li key={t.id} className="grid gap-4 py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] md:items-center md:gap-10">
                    <div>
                      <p className="font-display text-[clamp(1.6rem,2.4vw,2.2rem)] leading-tight">
                        {t.name} {t.signature && <span className="eyebrow ml-2 align-middle text-[9.5px] text-brass">Signature</span>}
                      </p>
                      <p className="mt-1 text-[13.5px] text-ink-3">
                        {t.minutes} minutes · {formatPrice(t.price)}
                      </p>
                    </div>
                    <p className="text-[15px] leading-relaxed text-ink-2">{t.detail}</p>
                    <button type="button" onClick={() => choose(t.id)} className={buttonClasses({ variant: "outline", size: "sm" })}>
                      Book
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </Container>
      </section>

      <section className="grid grid-cols-3 gap-1 bg-ivory">
        {[img.massage, img.waterFeature, img.robes].map((src, i) => (
          <div key={src} className="relative aspect-[3/4] overflow-hidden md:aspect-[4/5]">
            <Image src={src} alt={["A massage with warm oil", "Water falling into the spa pool", "Two white robes on brass hooks"][i]} fill sizes="33vw" className="object-cover" />
          </div>
        ))}
      </section>

      {getTreatment(chosen) && <SpaBookingForm chosen={chosen} setChosen={setChosen} />}

      {questions.length > 0 && <section className="bg-ivory-2 py-24 lg:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <SectionMark index="IV" label="Good to know" />
            <MotionAccordion items={questions} gap={0} />
          </div>
        </Container>
      </section>}
    </>
  );
}

function SpaBookingForm({ chosen, setChosen }: { chosen: string; setChosen: (id: string) => void }) {
  const now = useNow();
  const today = now ? startOfDay(now) : null;
  const router = useRouter();
  const [date, setDate] = React.useState<string | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  const [therapist, setTherapist] = React.useState(therapists[0]);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState("");
  const t = getTreatment(chosen)!;
  const guests = t.category === "For two" ? 2 : 1;
  const slots = date && now ? spaSlots(t, parseISODate(date), now) : [];
  const full = slots.filter((s) => !s.free).map((s) => s.time);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!date) errs.date = "Choose a day.";
    if (!time || full.includes(time)) errs.time = "Choose a time.";
    if (!name.trim()) errs.name = "Your name, please.";
    if (!EMAIL_RE.test(email.trim())) errs.email = "A valid email for the confirmation.";
    if (digitsOnly(phone).length < 7) errs.phone = "A number we can reach you on.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setProblem("");
    try {
      await book("spa", { treatment: chosen, date, time, therapist, name, email, phone });
    } catch (err) {
      setProblem(messageOf(err));
      setBusy(false);
      // Someone may have just taken that time.
      router.refresh();
    }
  };

  return (
    <section id="book" className="scroll-mt-20 bg-ivory py-24 lg:py-32">
      <Container>
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <SectionMark index="III" label="Book a treatment" />
            <p className="font-display mt-10 text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02]">{t.name}</p>
            <p className="mt-4 text-[15px] text-ink-3">
              {t.minutes} minutes · {formatPrice(t.price)}
              {guests === 2 ? " for two" : ""}
            </p>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink-2">{t.detail}</p>
          </div>
          <form onSubmit={submit} noValidate className="min-w-0 border border-line bg-card p-6 sm:p-10">
                <SelectField
                  id="s-treat"
                  label="Treatment"
                  value={chosen}
                  onChange={(e) => {
                    setChosen(e.target.value);
                    setTime(null);
                  }}
                  options={treatments.map((x) => ({ value: x.id, label: `${x.name} — ${x.minutes} min, ${formatPrice(x.price)}` }))}
                />
                <div className="mt-8">
                  <p className="eyebrow mb-3 text-ink-3">Day</p>
                  {today && (
                    <DayStrip
                      today={today}
                      value={date}
                      onChange={(d) => {
                        setDate(d);
                        setTime(null);
                      }}
                      label="Day"
                      days={DAYS_AHEAD}
                      closed={isClosed}
                    />
                  )}
                  {errors.date && <p className="mt-2 text-[13px] text-danger">{errors.date}</p>}
                </div>
                <div className="mt-8">
                  <p className="eyebrow mb-3 text-ink-3">Time</p>
                  {date ? <SlotPicker slots={slots.map((s) => s.time)} taken={full} value={time} onChange={setTime} label="Time" /> : <p className="text-[14px] text-ink-3">Choose a day to see the free times.</p>}
                  {errors.time && <p className="mt-2 text-[13px] text-danger">{errors.time}</p>}
                </div>
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <SelectField id="s-ther" label="Therapist" value={therapist} onChange={(e) => setTherapist(e.target.value)} options={therapists} />
                  <TextField id="s-name" label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
                  <TextField id="s-email" type="email" label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
                  <TextField id="s-phone" type="tel" label="Phone" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} />
                </div>
                <p className="mt-6 text-[13px] text-ink-3">You pay at the spa.</p>
                {problem && (
                  <p role="alert" className="mt-4 text-[14px] text-danger">
                    {problem}
                  </p>
                )}
                <button type="submit" disabled={busy} className={buttonClasses({ size: "lg", className: "mt-8 w-full sm:w-auto" })}>
                  {busy ? "Booking…" : guests === 2 ? "Book for two" : "Book the treatment"} <Arrow />
                </button>
          </form>
        </div>
      </Container>
    </section>
  );
}
