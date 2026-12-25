import type { Metadata } from "next";

import { GiftBuilder } from "@/components/gift/gift-builder";
import { PageHero } from "@/components/site/page-hero";
import { paymentMethods } from "@/server/payments";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Gift cards",
  description: "Give a good dinner: any amount or an experience like the chef's counter, sent by email now or on a day you choose.",
};

export default async function GiftCardsPage() {
  return (
    <>
      <PageHero eyebrow="Gift cards" title="Give a" accent="good dinner" intro="Any amount, or an evening at the chef's counter. Design it, write a note, and we'll email it now or on the day." />
      <GiftBuilder methods={paymentMethods()} bdtRate={Number((await getSettings()).bdt_rate)} />
    </>
  );
}
