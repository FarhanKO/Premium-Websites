import type { Metadata } from "next";

import { DetailView } from "@/components/reservation/detail-view";
import { ManageView } from "@/components/reservation/manage-view";
import type { AnyView } from "@/lib/bookings";
import { loadLive } from "@/server/live";
import { paymentMethods } from "@/server/payments";
import { expireStale, getRecordForVisitor } from "@/server/records";
import { getSettings } from "@/server/settings";
import { viewOf } from "@/server/views";

export const metadata: Metadata = { title: "My stay", robots: { index: false } };

export default async function ReservationPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { code, key } = await searchParams;
  await Promise.all([loadLive(), expireStale()]);
  const found = code || key ? await getRecordForVisitor(String(code ?? ""), String(key ?? "")) : null;
  if (!found) return <ManageView notFound={Boolean(code || key)} />;
  const record = (await viewOf(found)) as unknown as AnyView;
  return <DetailView key={record.code + record.status + record.paymentStatus} record={record} methods={paymentMethods()} bdtRate={Number((await getSettings()).bdt_rate)} />;
}
