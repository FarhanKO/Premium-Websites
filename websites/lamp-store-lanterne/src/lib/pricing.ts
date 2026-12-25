import type { Finish, Product } from "./products";
import { promoCodes, shippingMethods, site, type ShippingMethod } from "./site";

export type PricedLine = { product: Product; finish: Finish; qty: number };

const round = (n: number) => Math.round(n * 100) / 100;

/** One set of sums for the bag, the checkout and the server, so they always agree. */
export function priceOrder<L extends PricedLine>(items: L[], promoCode: string | null, method?: ShippingMethod) {
  const count = items.reduce((n, l) => n + l.qty, 0);
  const subtotal = round(items.reduce((n, l) => n + l.product.price * l.qty, 0));
  const savings = round(items.reduce((n, l) => n + Math.max(0, (l.product.compareAt ?? l.product.price) - l.product.price) * l.qty, 0));
  const found = promoCodes.find((p) => p.code === promoCode) ?? null;
  const promo = found && subtotal >= (found.minSubtotal ?? 0) ? found : null;
  const discount = promo?.kind === "percent" ? round((subtotal * promo.value) / 100) : 0;
  const freeShipping = subtotal >= site.freeShippingThreshold || promo?.kind === "shipping";
  const chosen = method ?? shippingMethods[0];
  const shipping = count === 0 || !chosen ? 0 : chosen.freeEligible && freeShipping ? 0 : chosen.price;
  const tax = round((subtotal - discount) * site.taxRate);
  return {
    items,
    count,
    subtotal,
    savings,
    promo,
    discount,
    shipping,
    tax,
    total: round(Math.max(0, subtotal - discount + shipping + tax)),
    freeShipping,
    toFreeShipping: Math.max(0, site.freeShippingThreshold - subtotal),
  };
}
