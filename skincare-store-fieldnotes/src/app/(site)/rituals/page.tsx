import type { Metadata } from "next";

import { RitualBuilder } from "@/components/rituals/ritual-builder";

export const metadata: Metadata = {
  title: "Build your ritual",
  alternates: { canonical: "rituals/" },
  description: "Cleanse, nourish, protect. Pick one product for each small step and add the whole ritual to your bag.",
};

export default function RitualsPage() {
  return <RitualBuilder />;
}
