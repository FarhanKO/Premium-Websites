/**
 * Store details. The contact fields and prices below are only starting values:
 * the owner edits them at /admin and applyLive() (lib/live.ts) swaps them in.
 */
export const site = {
  name: "Mirelune",
  tagline: "Timeless elegance, redefined",
  description: "Leather handbags, clothes and jewellery made in small numbers. Refined, versatile pieces for every day, designed to be kept.",
  author: "MD Farhan",
  authorUrl: "https://github.com/FarhanKO",
  email: "",
  phone: "",
  address: "",
  hours: "",
  instagram: "",
  facebook: "",
  freeShippingThreshold: 100,
  taxRate: 0.05,
};

export type PromoCode = {
  code: string;
  label: string;
  kind: "percent" | "shipping";
  /** whole percent, for "percent" codes */
  value: number;
  minSubtotal?: number;
  /** offered to people who join the newsletter */
  announce?: boolean;
};

export const promoCodes: PromoCode[] = [
  { code: "MIRELUNE20", label: "20% off your first order", kind: "percent", value: 20, announce: true },
  { code: "SMALLBATCH", label: "10% off orders over $300", kind: "percent", value: 10, minSubtotal: 300 },
  { code: "FREESHIP", label: "Free standard shipping", kind: "shipping", value: 0 },
];

/** The country that gets the "home" delivery methods. */
export const HOME_COUNTRY = "Bangladesh";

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
  /** "home" = Bangladesh only, "abroad" = everywhere else */
  zone: "home" | "abroad";
};

export const shippingMethods: ShippingMethod[] = [
  { id: "standard", name: "Standard", detail: "Tracked delivery in Bangladesh", price: 3, minDays: 2, maxDays: 3, freeEligible: true, zone: "home" },
  { id: "express", name: "Express", detail: "Priority courier in Bangladesh", price: 6, minDays: 1, maxDays: 1, zone: "home" },
  { id: "international", name: "International", detail: "Tracked delivery abroad", price: 15, minDays: 5, maxDays: 12, freeEligible: true, zone: "abroad" },
  { id: "international-express", name: "International express", detail: "Priority courier abroad", price: 35, minDays: 3, maxDays: 5, zone: "abroad" },
];

export const methodsFor = (country: string) => shippingMethods.filter((m) => m.zone === (country === HOME_COUNTRY ? "home" : "abroad"));
