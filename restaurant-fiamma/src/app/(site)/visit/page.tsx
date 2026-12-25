import type { Metadata } from "next";

import { PageHero } from "@/components/site/page-hero";
import { VisitView } from "@/components/visit/visit-view";

export const metadata: Metadata = {
  title: "Visit",
  description: "Opening hours, directions, parking and accessibility and answers to common questions.",
};

export default function VisitPage() {
  return (
    <>
      <PageHero eyebrow="Hours & directions" title="Come" accent="find us" intro="Opening hours, how to get here, and answers to the things people ask us most." />
      <VisitView />
    </>
  );
}
