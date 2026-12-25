import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingFlow } from "@/components/book/booking-flow";
import { loadLive } from "@/server/live";
import { paymentMethods } from "@/server/payments";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = { title: "Reserve", description: "See which rooms are free, compare rates and book your stay directly with the hotel.", alternates: { canonical: "book/" } };

export default async function BookPage() {
  const [settings] = await Promise.all([getSettings(), loadLive()]);
  return (
    <Suspense fallback={<div className="min-h-[80vh]" aria-busy="true" />}>
      <BookingFlow methods={paymentMethods()} bdtRate={Number(settings.bdt_rate)} />
    </Suspense>
  );
}
