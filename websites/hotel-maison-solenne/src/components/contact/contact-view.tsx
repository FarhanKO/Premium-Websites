"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, Container, SectionMark, SelectField, TextArea, TextField } from "@/components/ui/primitives";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { messageOf, post } from "@/lib/api";
import { arrivals, fullAddress, phoneHref, site } from "@/lib/site";
import { faqs } from "@/lib/story";
import { EMAIL_RE } from "@/lib/utils";

const topics = ["A reservation", "A special occasion", "Weddings & private events", "The spa", "Press & partnerships", "Something else"];

/** The drawn chart only fits the sample address. */
const SAMPLE_PLACE = "Cap Solenne";

export function ContactView() {
  const questions = faqs.filter((q) => q.page === "contact");
  return (
    <>
      <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <div className="grid gap-16 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <SectionMark index="I" label="The concierge" />
              <p className="font-display mt-10 text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02]">
                Write to us; <em>a person</em> will answer.
              </p>
              <dl className="mt-10 space-y-6 text-[15px]">
                <div>
                  <dt className="eyebrow text-[9.5px] text-ink-3">Reservations</dt>
                  <dd className="mt-1.5">
                    <a className="link-line" href={phoneHref()}>
                      {site.phone}
                    </a>{" "}
                    · {site.phoneHours}
                  </dd>
                  <dd>
                    <a className="link-line" href={`mailto:${site.email}`}>
                      {site.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow text-[9.5px] text-ink-3">Concierge</dt>
                  <dd className="mt-1.5">
                    <a className="link-line" href={`mailto:${site.concierge}`}>
                      {site.concierge}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow text-[9.5px] text-ink-3">Address</dt>
                  <dd className="mt-1.5 max-w-xs text-ink-2">{fullAddress()}</dd>
                </div>
              </dl>
            </div>
            <ConciergeForm />
          </div>
        </Container>
      </section>

      <section className="bg-ivory-2 py-24 lg:py-32">
        <Container>
          <SectionMark index="II" label="Getting here" />
          <div className="mt-14 grid gap-14 lg:grid-cols-[1.3fr_1fr]">
            {site.place === SAMPLE_PLACE ? <CapeMap /> : <AddressCard />}
            <ul className="divide-y divide-line border-y border-line">
              {arrivals.map((a) => (
                <li key={a.id} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-6">
                  <p className="font-display text-[24px]">{a.mode}</p>
                  <p className="font-display text-[24px] italic text-ink-3 tabular">{a.time}</p>
                  <p className="col-span-2 text-[14.5px] leading-relaxed text-ink-2">{a.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {questions.length > 0 && <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <SectionMark index="III" label="Questions" />
            <MotionAccordion items={questions} gap={0} />
          </div>
        </Container>
      </section>}
    </>
  );
}

function ConciergeForm() {
  const [topic, setTopic] = React.useState(topics[0]);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [sent, setSent] = React.useState<{ copied: boolean } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Your name, please.";
    if (!EMAIL_RE.test(email.trim())) errs.email = "A valid email, so we can reply.";
    if (message.trim().length < 10) errs.message = "A few words about what you need.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setProblem("");
    try {
      setSent(await post<{ copied: boolean }>("messages", { name, email, topic, message, copy: true }));
    } catch (err) {
      setProblem(messageOf(err));
    }
    setBusy(false);
  };

  return (
    <AnimatePresence mode="wait">
      {sent ? (
        <motion.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="self-start border border-line bg-card p-8 sm:p-10">
          <p className="eyebrow text-ink-3">Message received</p>
          <p className="font-display mt-4 text-[clamp(2rem,3.4vw,3rem)] leading-tight">Thank you, {name.trim().split(" ")[0]}.</p>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-2">The concierge will reply to {email}.{sent.copied && " We've sent you a copy of your message."}</p>
          <button
            type="button"
            onClick={() => {
              setSent(null);
              setMessage("");
            }}
            className={buttonClasses({ variant: "outline", className: "mt-8" })}
          >
            Write another
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0 border border-line bg-card p-6 sm:p-10">
          <SelectField id="c-topic" label="It's about" value={topic} onChange={(e) => setTopic(e.target.value)} options={topics} />
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <TextField id="c-name" label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <TextField id="c-email" type="email" label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
          </div>
          <TextArea id="c-message" label="Message" maxLength={3000} className="mt-8" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} error={errors.message} />
          {problem && (
            <p role="alert" className="mt-6 text-[14px] text-danger">
              {problem}
            </p>
          )}
          <button type="submit" disabled={busy} className={buttonClasses({ size: "lg", className: "mt-10 w-full sm:w-auto" })}>
            {busy ? "Sending…" : "Send to the concierge"} <Arrow />
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

function AddressCard() {
  const href = site.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${fullAddress()}`)}`;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="group flex min-w-0 flex-col justify-center border border-line bg-ivory p-8 sm:p-12">
      <span className="eyebrow text-ink-3">{site.place}</span>
      <span className="font-display mt-5 text-[clamp(1.8rem,3vw,2.8rem)] leading-tight">
        {site.address.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
      <span className="mt-8 flex items-center gap-4 text-[14px] text-ink-2">
        Open in Google Maps <Arrow />
      </span>
    </a>
  );
}

/** A drawn chart of the coast between Nice and Monaco, with the house at the tip of the cape. */
function CapeMap() {
  const places = [
    { x: 92, y: 120, label: "Nice", sub: "20 min" },
    { x: 46, y: 182, label: "Nice Côte d'Azur airport", sub: "35 min" },
    { x: 214, y: 116, label: "Villefranche", sub: "10 min" },
    { x: 382, y: 92, label: "Monaco", sub: "25 min" },
    { x: 318, y: 120, label: "Èze", sub: "15 min" },
  ];
  return (
    <figure className="min-w-0 border border-line bg-ivory p-4 sm:p-6">
      <svg viewBox="0 0 440 300" className="w-full text-ink" role="img" aria-label="Map of the coast from Nice airport to Monaco, with the hotel at the tip of the cape">
        <defs>
          <pattern id="sea-lines" width="10" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3 Q2.5 1 5 3 T10 3" fill="none" stroke="#8aa3ad" strokeWidth="0.5" opacity="0.6" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="440" height="300" fill="url(#sea-lines)" />
        <path
          d="M0 0 H440 V78 C420 84 402 96 384 98 C366 100 352 90 334 102 C320 112 306 126 290 124 C276 122 266 108 250 112 C236 116 230 132 222 142 C214 152 204 150 198 160 C190 174 196 208 210 228 C220 242 232 252 228 262 C222 272 206 268 198 252 C186 228 178 196 172 168 C168 148 156 132 136 128 C112 124 98 136 80 150 C62 164 40 176 22 182 C12 186 4 190 0 192 Z"
          fill="#f1ece3"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <path d="M30 168 L70 158" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.5" />
        {places.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="2.2" fill="currentColor" />
            <text x={p.x + 6} y={p.y - 4} style={{ fontFamily: "var(--font-sans)", fontSize: 8, letterSpacing: "0.14em", textTransform: "uppercase" }} fill="currentColor">
              {p.label}
            </text>
            <text x={p.x + 6} y={p.y + 7} style={{ fontFamily: "var(--font-display)", fontSize: 9, fontStyle: "italic" }} fill="currentColor" opacity="0.6">
              {p.sub}
            </text>
          </g>
        ))}
        <g>
          <circle cx="214" cy="256" r="9" fill="none" stroke="#96764a" strokeWidth="0.8">
            <animate attributeName="r" values="6;14;6" dur="3.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0;0.9" dur="3.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="214" cy="256" r="3.5" fill="#96764a" />
          <text x="236" y="262" style={{ fontFamily: "var(--font-display)", fontSize: 15 }} fill="currentColor">
            {site.name}
          </text>
          <text x="236" y="276" style={{ fontFamily: "var(--font-sans)", fontSize: 7.5, letterSpacing: "0.2em", textTransform: "uppercase" }} fill="currentColor" opacity="0.6">
            {site.place}
          </text>
        </g>
        <text x="300" y="220" style={{ fontFamily: "var(--font-display)", fontSize: 13, fontStyle: "italic" }} fill="#4b6774" opacity="0.8">
          Mer Méditerranée
        </text>
        <g transform="translate(410 270)" fill="currentColor" opacity="0.7">
          <path d="M0 -12 L3 0 L0 -3 L-3 0 Z" />
          <text y="12" textAnchor="middle" style={{ fontFamily: "var(--font-sans)", fontSize: 7 }}>
            N
          </text>
        </g>
      </svg>
      <figcaption className="eyebrow mt-3 flex justify-between text-[10px] text-ink-3">
        <span>The coast, not to scale</span>
        <span>43.68° N · 7.33° E</span>
      </figcaption>
    </figure>
  );
}
