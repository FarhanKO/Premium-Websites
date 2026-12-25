"use client";

import * as React from "react";
import { useInView } from "motion/react";

import { Container, SectionMark } from "@/components/ui/primitives";
import { CountUp } from "@/components/unlumen-ui/count-up";
import { TextReveal } from "@/components/unlumen-ui/text-reveal";
import { facts, words } from "@/lib/story";

export function Overture() {
  const w = words("home-intro");
  const ref = React.useRef<HTMLDListElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <section className="bg-[#f4ede2] pb-28 pt-24 lg:pb-40 lg:pt-32">
      <Container>
        <SectionMark index="I" label="The house" />
        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_minmax(0,3fr)]">
          <p className="eyebrow pt-3 text-ink-3">{w.eyebrow}</p>
          <div>
            <TextReveal
              as="p"
              staggerDelay={0.018}
              duration={0.7}
              className="font-display text-[clamp(1.9rem,4.1vw,4rem)] leading-[1.12] text-ink"
              text={w.title}
            />
            <p className="mt-10 max-w-xl text-[16px] leading-relaxed text-ink-2">
              {w.body}
            </p>
          </div>
        </div>

        <dl ref={ref} className="mt-24 grid grid-cols-2 border-t border-line lg:grid-cols-4">
          {facts.filter((f) => f.page === "home").map((f, i) => (
            <div key={f.id} className={`flex flex-col border-b border-line py-8 pr-6 lg:border-b-0 ${i > 0 ? "lg:border-l lg:pl-8" : ""} ${i % 2 ? "border-l pl-6 lg:pl-8" : ""}`}>
              <dd className="font-display text-[clamp(3rem,6vw,5.5rem)] leading-none text-ink tabular">
                {inView ? <CountUp to={f.value} from={f.value > 1000 ? 1850 : 0} duration={2.2} separator="" /> : <span className="opacity-0">{f.value}</span>}
                {f.suffix && <span className="text-[0.45em]">{f.suffix}</span>}
              </dd>
              <dt className="mt-5 max-w-[24ch] text-[14px] leading-relaxed text-ink-2">{f.label}</dt>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
