import Image from "next/image";

import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { Reveal } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

/** Questions beside a photo, on alternating sides. */
export function HelpSection({ title, items, image, alt, flip }: { title: string; items: { question: string; answer: string }[]; image: string; alt: string; flip?: boolean }) {
  return (
    <section className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
      <Reveal className={cn("relative aspect-[4/3] overflow-hidden rounded-lg bg-paper-2 md:aspect-square", flip && "md:order-last")}>
        <Image src={image} alt={alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </Reveal>
      <div>
        <h2 className="mb-6 font-display text-h2">{title}</h2>
        <MotionAccordion items={items} className="[&>div]:p-0" />
      </div>
    </section>
  );
}
