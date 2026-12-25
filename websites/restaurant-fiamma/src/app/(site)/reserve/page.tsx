import type { Metadata } from "next";

import { ReserveFlow } from "@/components/reserve/reserve-flow";
import { Eyebrow } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Book a table",
  description: "Reserve a table for brunch, lunch or dinner: the dining room, the chef's counter, the heated terrace or the wine bar.",
};

export default function ReservePage() {
  return (
    <div className="pt-28 lg:pt-32">
      <div className="mx-auto mb-10 max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Eyebrow>Reservations · up to 60 days ahead</Eyebrow>
        <h1 className="mt-3 font-condensed text-[clamp(3.4rem,9vw,7.5rem)] font-extrabold uppercase leading-[0.84] text-tomato">
          Book a table <span className="font-serif text-[0.55em] font-normal normal-case italic text-ink">ci vediamo</span>
        </h1>
      </div>
      <ReserveFlow />
    </div>
  );
}
