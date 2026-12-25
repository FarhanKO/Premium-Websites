import type { Metadata } from "next";
import Link from "next/link";

import { BookingView } from "@/components/booking/booking-view";
import { buttonClasses } from "@/components/ui/button-classes";
import type { AnyView } from "@/lib/bookings";
import { paymentMethods } from "@/server/payments";
import { expireStale, getRecordForVisitor } from "@/server/records";
import { getSettings } from "@/server/settings";
import { viewOf } from "@/server/views";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };

export default async function BookingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { code, key } = await searchParams;
  await expireStale();
  const found = await getRecordForVisitor(String(code ?? ""), String(key ?? ""));
  const record = found && ((await viewOf(found)) as unknown as AnyView);
  if (!record || record.kind === "order")
    return (
      <div className="mx-auto max-w-xl px-5 py-40 text-center">
        <h1 className="font-serif text-4xl italic">We can&apos;t find that booking</h1>
        <p className="mt-3 text-ink-2">You can look it up with its reference and your email address.</p>
        <Link href="/account/" className={buttonClasses({ className: "mt-6" })}>
          Find a booking
        </Link>
      </div>
    );
  return <BookingView key={record.status + record.paymentStatus} record={record} methods={paymentMethods()} bdtRate={Number((await getSettings()).bdt_rate)} />;
}
