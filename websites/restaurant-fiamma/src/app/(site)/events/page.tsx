import type { Metadata } from "next";

import { EventsView } from "@/components/events/events-view";
import { PageHero } from "@/components/site/page-hero";
import { paymentMethods } from "@/server/payments";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Events & private dining",
  description: "Pasta classes, pizza masterclasses, natural wine suppers and private rooms for groups.",
};

export default async function EventsPage() {
  return (
    <>
      <PageHero
        eyebrow="Events & private dining"
        title="Gather"
        accent="round the oven"
        intro="Cook with our team on a Saturday morning, share a long table on a Sunday, or take a room for the night. We'll do the washing up."
      />
      <EventsView methods={paymentMethods()} bdtRate={Number((await getSettings()).bdt_rate)} />
    </>
  );
}
