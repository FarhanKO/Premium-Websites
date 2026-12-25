import Image from "next/image";
import Link from "next/link";

import { Arrow, Container, SectionMark } from "@/components/ui/primitives";
import { offers } from "@/lib/experiences";

export function Offers({ index = "VII" }: { index?: string }) {
  if (!offers.length) return null;
  return (
    <section id="offers" className="scroll-mt-24 bg-ivory py-24 lg:py-36">
      <Container>
        <SectionMark index={index} label="Offers" />
        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {offers.map((o, i) => (
            <Link key={o.id} href={`/book?plan=${o.plan}`} className={`group block ${i === 1 ? "md:mt-24" : ""}`}>
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image src={o.image} alt={o.imageAlt ?? ""} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]" />
              </div>
              <p className="eyebrow mt-6 text-brass">{o.tagline}</p>
              <p className="font-display mt-3 text-[clamp(1.8rem,2.6vw,2.4rem)] leading-tight">{o.name}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{o.detail}</p>
              <p className="mt-4 flex items-center justify-between border-t border-line pt-4 text-[13px] text-ink-3">
                {o.terms} <Arrow />
              </p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
