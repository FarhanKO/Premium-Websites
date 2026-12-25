/**
 * Store details. The contact fields and prices below are only starting values:
 * the owner edits them at /admin and applyLive() (lib/live.ts) swaps them in.
 */
export const site = {
  name: "Lanterne",
  tagline: "Light, made to linger.",
  description: "Hand-finished pendants, table lamps, floor lamps and sconces, wired for warm, dimmable light.",
  author: "MD Farhan",
  authorUrl: "https://github.com/FarhanKO",
  email: "",
  phone: "",
  address: "",
  hours: "",
  instagram: "",
  facebook: "",
  freeShippingThreshold: 250,
  taxRate: 0.08,
};

/** sessionStorage key that marks the landing intro as seen. */
export const INTRO_STORAGE_KEY = "lanterne-intro";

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
  { code: "LANTERNE10", label: "10% off your first order", kind: "percent", value: 10, announce: true },
  { code: "GLOW20", label: "20% off orders over $500", kind: "percent", value: 20, minSubtotal: 500 },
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
  { id: "standard", name: "Standard", detail: "Tracked delivery", price: 12, minDays: 4, maxDays: 6, freeEligible: true },
  { id: "express", name: "Express", detail: "Priority courier, signature on delivery", price: 28, minDays: 1, maxDays: 2 },
  { id: "white-glove", name: "White glove", detail: "Delivered and installed by an electrician", price: 89, minDays: 5, maxDays: 8 },
];
