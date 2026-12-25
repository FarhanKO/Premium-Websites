import type { RecordView } from "@/server/views";

import { nightsBetween, parseISODate, startOfDay } from "./utils";

/* What each kind of booking carries besides the guest's contact details and the total. */

export type StayExtra = { id: string; name: string; qty: number; amount: number; /** paid when the stay was booked */ paid: boolean };

export type StayData = {
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomSlug: string;
  roomName: string;
  planName: string;
  /** the terms as the guest accepted them */
  policy: string;
  refundable: boolean;
  freeDays: number;
  lateNights: number;
  roomTotal: number;
  planSupplement: number;
  supplementLabel: string;
  offer: { name: string; amount: number } | null;
  extras: StayExtra[];
  cityTax: number;
  pay: "online" | "hotel";
  title: string;
  country: string;
  arrival: string;
  occasion: string;
  requests: string;
  /** set when the guest cancels */
  cancelFee?: number;
};

export type TableData = { venueId: string; venueName: string; date: string; time: string; party: number; notes: string };

export type SpaData = { treatmentId: string; treatmentName: string; minutes: number; price: number; guests: number; date: string; time: string; therapist: string };

export type StayView = RecordView<StayData> & { kind: "stay" };
export type TableView = RecordView<TableData> & { kind: "table" };
export type SpaView = RecordView<SpaData> & { kind: "spa" };
export type AnyView = StayView | TableView | SpaView;

export const arrivalTimes = ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "Later"];
export const titles = ["", "Ms", "Mr", "Mx", "Dr"];
export const occasions = ["", "Honeymoon", "Anniversary", "Birthday", "Proposal", "Other"];
export const therapists = ["No preference", "A female therapist", "A male therapist"];

/** What cancelling on `today` costs under the terms the guest accepted. */
export function cancelFee(d: StayData, total: number, today: Date) {
  // Extras added after paying online were never charged, so they're not part of the fee.
  if (!d.refundable) return total - (d.pay === "online" ? d.extras.reduce((n, x) => n + (x.paid ? 0 : x.amount), 0) : 0);
  if (nightsBetween(startOfDay(today), parseISODate(d.checkIn)) >= d.freeDays) return 0;
  return Math.min(total, Math.round((d.roomTotal / d.nights) * d.lateNights * 100) / 100);
}
