/**
 * Store details. The contact fields and prices below are only starting values:
 * the owner edits them at /admin and applyLive() (lib/live.ts) swaps them in.
 */
export const site = {
  name: "Fieldnotes",
  tagline: "Skin care, rooted in ritual.",
  description: "Thoughtful, plant-based skincare in small batches, made for the everyday rituals that bring you back to yourself.",
  author: "MD Farhan",
  authorUrl: "https://github.com/FarhanKO",
  email: "",
  phone: "",
  address: "",
  hours: "",
  instagram: "",
  facebook: "",
  freeShippingThreshold: 60,
  taxRate: 0.08,
};

export type PromoCode = {
  code: string;
  label: string;
  kind: "percent" | "shipping";
  /** whole percent, for "percent" codes */
  value: number;
  minSubtotal?: number;
  /** shown in the bar at the top of every page */
  announce?: boolean;
};

export const promoCodes: PromoCode[] = [
  { code: "GARDEN10", label: "10% off your first order", kind: "percent", value: 10, announce: true },
  { code: "SLOW15", label: "15% off orders over $120", kind: "percent", value: 15, minSubtotal: 120 },
  { code: "FREESHIP", label: "Free standard shipping", kind: "shipping", value: 0 },
];

export type ShippingMethod = {
  id: string;
  name: string;
  detail: string;
  price: number;
  /** earliest and latest arrival, in business days */
  minDays: number;
  maxDays: number;
  /** free once the order passes the free shipping threshold */
  freeEligible?: boolean;
};

export const shippingMethods: ShippingMethod[] = [
  { id: "standard", name: "Standard", detail: "Tracked delivery", price: 6, minDays: 3, maxDays: 5, freeEligible: true },
  { id: "express", name: "Express", detail: "Priority courier", price: 16, minDays: 1, maxDays: 2 },
  { id: "gift", name: "Gift parcel", detail: "Tracked, wrapped in tissue, with no prices inside", price: 12, minDays: 3, maxDays: 5 },
];
