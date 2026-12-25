import "server-only";

import { cache } from "react";

import { applyLive, type LiveData } from "@/lib/live";
import type { Product } from "@/lib/products";
import type { PromoCode, ShippingMethod } from "@/lib/site";

import { listCatalog } from "./catalog";
import { ratings } from "./reviews";
import { getSettings } from "./settings";

/** Reads the current catalogue and details. Every page awaits this before it renders. */
export const loadLive = cache(async (): Promise<LiveData> => {
  const [rows, s, stars] = await Promise.all([listCatalog(), getSettings(), ratings()]);
  const of = <T,>(kind: string) => rows.filter((r) => r.kind === kind).map((r) => r.data as T);
  const data: LiveData = {
    products: of<Product>("product").map((p) => ({ ...p, rating: stars.get(p.slug)?.rating ?? 0, reviewCount: stars.get(p.slug)?.count ?? 0 })),
    shipping: of<ShippingMethod>("shipping"),
    promos: of<PromoCode>("promo"),
    site: {
      name: s.name,
      email: s.email,
      phone: s.phone,
      address: s.address,
      hours: s.hours,
      instagram: s.instagram,
      facebook: s.facebook,
      freeShippingThreshold: Number(s.free_shipping),
      taxRate: Number(s.tax_rate) / 100,
    },
  };
  applyLive(data);
  return data;
});
