import type { Metadata } from "next";

import { HelpSection } from "@/components/site/help-section";
import { PageIntro } from "@/components/site/page-intro";
import { ButtonLink } from "@/components/ui/primitives";
import { careFaqs, moreFaqs, orderFaqs } from "@/lib/help";
import { loadLive } from "@/server/live";

export const metadata: Metadata = {
  title: "FAQ",
  alternates: { canonical: "faq/" },
  description: "Answers about orders, shipping, returns, sizes and looking after your Mirelune pieces.",
};

export default async function FaqPage() {
  await loadLive();
  return (
    <>
      <PageIntro title="Frequently asked questions">Quick answers about orders, care and sizes. If yours isn’t here, write to us.</PageIntro>
      <div className="mx-auto max-w-[1200px] space-y-20 px-5 pb-20 sm:space-y-28 sm:px-10 sm:pb-28">
        <HelpSection title="Orders" items={orderFaqs()} image="https://images.unsplash.com/photo-1718622795525-2295971921ba" alt="The Luna crossbody in cognac leather" />
        <HelpSection title="Product care" items={careFaqs} image="https://images.unsplash.com/photo-1778883007756-dab8d4692c5e" alt="The grain of a piece of tan leather" flip />
        <HelpSection title="Shop and sizes" items={moreFaqs} image="https://images.unsplash.com/photo-1603400521630-9f2de124b33b" alt="Neutral knits and trousers on a clothes rail" />
      </div>
      <section className="bg-wine px-5 py-16 text-center text-paper sm:py-20">
        <h2 className="font-display text-h2">Couldn’t find your answer?</h2>
        <ButtonLink href="/contact/" variant="clay" size="lg" className="mt-7">Contact us</ButtonLink>
      </section>
    </>
  );
}
