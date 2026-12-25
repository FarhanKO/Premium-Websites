import { products, type Product } from "./products";
import { promoCodes, shippingMethods, site, type PromoCode, type ShippingMethod } from "./site";

export type LiveData = { products: Product[]; shipping: ShippingMethod[]; promos: PromoCode[]; site: Partial<typeof site> };

const replace = <T,>(target: T[], next: T[]) => target.splice(0, target.length, ...next);

/** Swaps the data the site shipped with for what's in the database. */
export function applyLive(data: LiveData) {
  replace(products, data.products);
  replace(shippingMethods, data.shipping);
  replace(promoCodes, data.promos);
  Object.assign(site, data.site);
}
