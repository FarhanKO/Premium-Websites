"use client";

import { Eyebrow } from "@/components/ui/primitives";
import { CountUp } from "@/components/unlumen-ui/count-up";
import { TextReveal } from "@/components/unlumen-ui/text-reveal";
import { site } from "@/lib/site";

const stats = [
  { value: 72, suffix: "hrs", label: "Every dough rests for three days before it meets the oven." },
  { value: 900, suffix: "°F", label: "Oak and olive-wood fire. A pizza bakes in about 90 seconds." },
  { value: 31, suffix: "", label: "Farms, fishermen and winemakers we buy from directly." },
  { value: 140, suffix: "", label: "Wines on the list, most from growers under 10 hectares." },
];

export function Manifesto() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
      <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
        <Eyebrow>Our kitchen</Eyebrow>
        <div>
          <TextReveal
            as="p"
            staggerDelay={0.025}
            className="font-serif text-[clamp(2rem,4.4vw,4.1rem)] leading-[1.08] tracking-[-0.01em] text-ink"
            text="We cook over oak and olive wood, roll every sheet of pasta by hand before noon, and pour wine from small growers we have actually met. Nothing fussy. Good things, done properly, for people we like."
          />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-ink-3">
            — {site.chef}, chef & owner
          </p>
        </div>
      </div>

      <dl className="mt-24 grid gap-px overflow-hidden rounded-[28px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col bg-paper p-7 lg:p-8">
            <dt className="order-2 mt-4 max-w-[26ch] text-[15px] leading-relaxed text-ink-2">{s.label}</dt>
            <dd className="order-1 flex items-baseline gap-1 font-condensed text-[clamp(4rem,7vw,6.5rem)] font-extrabold leading-none text-tomato">
              <CountUp to={s.value} duration={1.6} />
              <span className="text-[0.45em]">{s.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
