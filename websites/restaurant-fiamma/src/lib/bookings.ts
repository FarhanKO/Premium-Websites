import type { RecordView } from "@/server/views";

import type { GiftDesign } from "./events";
import type { Fulfilment } from "./pricing";

/* What each kind of booking or order carries besides the customer and the total. */

export type TableData = { date: string; time: string; party: number; area: string; areaName: string; occasion: string; dietary: string[]; notes: string };

export type OrderData = {
  lines: { dishId: string; name: string; qty: number; unit: number; optionIds: string[]; options: string[]; note?: string }[];
  fulfilment: Fulfilment;
  /** null means as soon as possible */
  slot: { date: string; time: string } | null;
  address: { street: string; zone: string; instructions: string } | null;
  pay: "online" | "counter";
  subtotal: number;
  discount: number;
  delivery: number;
  tax: number;
  tip: number;
  promo: string | null;
  giftCredit: number;
};

export type TicketData = { eventId: string; eventName: string; date: string; start: string; durationMins: number; qty: number; price: number; giftCredit: number };

export type GiftData = {
  value: number;
  label: string;
  design: GiftDesign;
  to: string;
  toEmail: string;
  from: string;
  message: string;
  deliverOn: string;
  /** set once the purchase is paid */
  giftCode?: string;
  /** whether the email to the recipient really went out; missing until its day */
  delivery?: "emailed" | "not emailed";
};

export type TableView = RecordView<TableData> & { kind: "table" };
export type OrderView = RecordView<OrderData> & { kind: "order" };
export type TicketView = RecordView<TicketData> & { kind: "ticket" };
export type GiftView = RecordView<GiftData> & { kind: "gift" };
export type AnyView = TableView | OrderView | TicketView | GiftView;

/** The kitchen's steps, in the same order as the statuses in the admin. */
export const orderStatuses = ["received", "in the kitchen", "in the oven", "ready or on its way", "completed"];
export const orderStages = {
  pickup: ["Order received", "In the kitchen", "In the oven", "Boxed & ready", "Collected"],
  delivery: ["Order received", "In the kitchen", "In the oven", "Out for delivery", "Delivered"],
};

export const stageOf = (o: OrderView) => orderStatuses.indexOf(o.status);
