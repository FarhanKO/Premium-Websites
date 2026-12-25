import "server-only";

import { categories, occasions, options, products as shippedProducts, type Product } from "@/lib/products";
import { priceOrder, type PricedLine } from "@/lib/pricing";
import { HOME_COUNTRY, methodsFor, promoCodes, shippingMethods, type ShippingMethod } from "@/lib/site";
import { addBusinessDays, formatDate, formatPrice } from "@/lib/utils";

import { email, int, text } from "./http";
import { toMinor } from "./money";
import { policies } from "./policies";
import { UserError, type AppConfig, type Draft, type Item, type SiteRecord } from "./types";

// Copied now, before the live catalogue replaces these arrays. Ratings start at
// zero: only reviews that customers really wrote count.
const seedProducts = structuredClone(shippedProducts).map((p) => ({ ...p, rating: 0, reviewCount: 0 }));
const seedShipping = structuredClone(shippingMethods);
const seedPromos = structuredClone(promoCodes);

const CONTACT = "Contact details";
const SELLING = "Prices and tax";

export const COUNTRIES = [HOME_COUNTRY, "United States", "Canada", "United Kingdom", "Germany", "France", "Netherlands", "Australia"];

type OrderLine = { slug: string; name: string; option: string; qty: number; price: number; image: string };

async function orderDraft(input: Item): Promise<Draft> {
  // Loaded here because it depends on this file.
  const { loadLive } = await import("./live");
  const { products } = await loadLive();

  const customer = {
    name: `${text(input, "firstName", { label: "First name", min: 1, max: 60 })} ${text(input, "lastName", { label: "Last name", min: 1, max: 60 })}`,
    email: email(input),
    phone: text(input, "phone", { label: "Phone", max: 30 }),
  };
  const country = text(input, "country", { label: "Country", min: 1 });
  if (!COUNTRIES.includes(country)) throw new UserError("We don't deliver there yet.", "country");
  const region = text(input, "region", { label: "State / region", max: 60 });
  const address = [
    text(input, "address1", { label: "Address", min: 4 }),
    text(input, "address2", { label: "Apartment" }),
    `${text(input, "city", { label: "City", min: 1, max: 80 })}${region ? `, ${region}` : ""} ${text(input, "postal", { label: "Postal code", min: 3, max: 16 })}`,
    country,
  ].filter(Boolean).join("\n");

  const method = methodsFor(country).find((m) => m.id === input.method);
  if (!method) throw new UserError("Choose a delivery method.", "method");

  if (!Array.isArray(input.lines) || !input.lines.length || input.lines.length > 50) throw new UserError("Your bag is empty.");
  const qtyBySlug = new Map<string, number>();
  const items = (input.lines as Item[]).map((l): PricedLine => {
    const product = products.find((p) => p.slug === l?.slug);
    if (!product) throw new UserError("Something in your bag is no longer available. Please review your bag.");
    const option = product.options.find((f) => f.id === l.optionId);
    if (!option) throw new UserError(`${product.name} no longer comes in that option. Please review your bag.`);
    const qty = int(l, "qty", 1, 10, "Quantity");
    qtyBySlug.set(product.slug, (qtyBySlug.get(product.slug) ?? 0) + qty);
    return { product, option, qty };
  });

  const t = priceOrder(items, typeof input.promo === "string" ? input.promo : null, method);
  if (typeof input.total === "number" && Math.abs(input.total - t.total) >= 0.01) {
    throw new UserError(`Prices have changed since you opened this page. The total is now ${formatPrice(t.total, { cents: true })}. Reload the page to see the new prices.`);
  }
  const now = new Date();
  return {
    customer,
    total: toMinor(t.total),
    due: toMinor(t.total),
    data: {
      address,
      method: method.name,
      eta: `${formatDate(addBusinessDays(now, method.minDays))} – ${formatDate(addBusinessDays(now, method.maxDays))}`,
      lines: items.map((l): OrderLine => ({ slug: l.product.slug, name: l.product.name, option: l.option.name, qty: l.qty, price: l.product.price, image: l.product.images[0] })),
      promo: t.promo?.code ?? null,
      subtotal: t.subtotal,
      discount: t.discount,
      shipping: t.shipping,
      tax: t.tax,
    },
    stock: [...qtyBySlug].map(([id, qty]) => ({ kind: "product", id, qty, name: products.find((p) => p.slug === id)!.name })),
  };
}

export const app: AppConfig = {
  key: "mirelune",
  currency: "USD",
  locale: "en-US",
  records: [{ kind: "order", label: "Orders", singular: "Order", prefix: "ML", statuses: ["confirmed", "packed", "shipped", "delivered"] }],
  reviews: { kind: "product" },
  policies,
  settings: [
    { key: "name", label: "Store name", group: CONTACT, value: "Mirelune", help: "Used in emails, page titles and policies. The logo is part of the design." },
    { key: "legal_name", label: "Registered business name", group: CONTACT, value: "Mirelune Studio (sample)", sample: true, help: "Shown on the policy pages." },
    { key: "email", label: "Email", group: CONTACT, value: "hello@mirelune.example", sample: true, help: "Shown on the site. New orders and messages are sent here." },
    { key: "phone", label: "Phone", group: CONTACT, value: "+880 1700-000000", sample: true },
    { key: "address", label: "Address", group: CONTACT, type: "textarea", value: "Mirelune Studio\nDhaka, Bangladesh", sample: true },
    { key: "hours", label: "Support hours", group: CONTACT, type: "textarea", value: "Sun – Thu | 10:00 – 18:00\nSaturday | 11:00 – 16:00\nFriday | Closed", sample: true, help: "One line per entry: days | hours" },
    { key: "instagram", label: "Instagram link", group: CONTACT, value: "", help: "Leave empty to hide it." },
    { key: "facebook", label: "Facebook link", group: CONTACT, value: "", help: "Leave empty to hide it." },
    { key: "free_shipping", label: "Free shipping from ($)", group: SELLING, type: "number", value: "100" },
    { key: "tax_rate", label: "Tax (%)", group: SELLING, type: "number", value: "5", sample: true, help: "One flat rate for every order. Ask an accountant what applies to you." },
  ],
  catalog: [
    {
      kind: "product",
      label: "Products",
      singular: "Product",
      idKey: "slug",
      titleKey: "name",
      columns: [{ key: "price", label: "Price", money: true }, { key: "stock", label: "Stock" }],
      seed: () => seedProducts,
      blank: () => ({ rating: 0, reviewCount: 0, drop: 0, stock: 0 }),
      fields: [
        { name: "name", label: "Name", type: "text", required: true },
        { name: "tagline", label: "Short description", type: "text", required: true },
        { name: "price", label: "Price ($)", type: "number", required: true, min: 0.5 },
        { name: "compareAt", label: "Price before sale ($)", type: "number", help: "Leave empty when it isn't on sale." },
        { name: "stock", label: "In stock", type: "number", required: true, help: "Goes down by itself with each order." },
        { name: "badge", label: "Badge", type: "select", options: ["New", "Bestseller", "Limited"].map((v) => ({ value: v, label: v })) },
        { name: "category", label: "Range", type: "select", required: true, options: categories.map((c) => ({ value: c.id, label: c.name })) },
        { name: "occasions", label: "Good for", type: "multi", required: true, options: occasions.map((r) => ({ value: r.id, label: r.name })) },
        { name: "options", label: "Colours or sizes", type: "multi", required: true, options: Object.values(options).map((f) => ({ value: f.id, label: f.name, data: f })), help: "Pick colours or sizes, not both. Customers choose one." },
        { name: "images", label: "Photos", type: "images", required: true, help: "The first photo is the main one." },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "highlights", label: "Highlights", type: "list", help: "One per line." },
        { name: "size", label: "Measurements or size range", type: "text", required: true },
        { name: "fit", label: "Holds or fits", type: "text", required: true, help: "What a bag holds, or how a garment fits." },
        { name: "materials", label: "Materials", type: "textarea", required: true },
        { name: "care", label: "Care", type: "textarea", required: true },
        { name: "drop", label: "Newest order", type: "number", help: "Lower numbers are listed first under New arrivals." },
      ],
    },
    {
      kind: "shipping",
      label: "Delivery",
      singular: "Delivery method",
      idKey: "id",
      titleKey: "name",
      columns: [{ key: "price", label: "Price", money: true }],
      seed: () => seedShipping,
      blank: () => ({}),
      fields: [
        { name: "name", label: "Name", type: "text", required: true },
        { name: "detail", label: "Description", type: "text", required: true },
        { name: "price", label: "Price ($)", type: "number", required: true },
        { name: "minDays", label: "Earliest arrival (business days)", type: "number", required: true, max: 90 },
        { name: "maxDays", label: "Latest arrival (business days)", type: "number", required: true, max: 90 },
        { name: "zone", label: "For orders to", type: "select", required: true, options: [{ value: "home", label: HOME_COUNTRY }, { value: "abroad", label: "Other countries" }] },
        { name: "freeEligible", label: "Free over the free shipping amount", type: "checkbox" },
      ],
    },
    {
      kind: "promo",
      label: "Discount codes",
      singular: "Discount code",
      idKey: "code",
      titleKey: "code",
      columns: [{ key: "label", label: "Description" }],
      seed: () => seedPromos,
      blank: () => ({}),
      fields: [
        { name: "code", label: "Code", type: "text", required: true, help: "Capital letters and numbers. It can't be changed later." },
        { name: "label", label: "Description", type: "text", required: true },
        { name: "kind", label: "Gives", type: "select", required: true, options: [{ value: "percent", label: "A percentage off" }, { value: "shipping", label: "Free standard shipping" }] },
        { name: "value", label: "Percent off", type: "number", required: true, max: 100, help: "Enter 0 for a free shipping code." },
        { name: "minSubtotal", label: "Minimum order ($)", type: "number" },
        { name: "announce", label: "Offer it to people who join the newsletter", type: "checkbox" },
      ],
    },
  ],
  drafts: { order: orderDraft },
  summary: (r) => {
    const d = r.data as { lines: OrderLine[]; address: string; method: string; eta: string; promo: string | null; discount: number; shipping: number; tax: number };
    return [
      ...d.lines.map((l) => ({ label: `${l.qty} × ${l.name} (${l.option})`, value: formatPrice(l.price * l.qty, { cents: true }) })),
      ...(d.discount ? [{ label: `Discount (${d.promo})`, value: `−${formatPrice(d.discount, { cents: true })}` }] : []),
      { label: `Shipping, ${d.method}`, value: d.shipping ? formatPrice(d.shipping, { cents: true }) : "Free" },
      { label: "Tax", value: formatPrice(d.tax, { cents: true }) },
      { label: "Estimated arrival", value: d.eta },
      { label: "Deliver to", value: `${r.name}\n${d.address}` },
    ];
  },
  resultPath: (r) => `/checkout/success/?order=${r.code}&key=${r.token}`,
  canCancel: (r: SiteRecord) => r.status === "confirmed",
  onItemSaved: async (kind, before, after) => {
    if (kind !== "product" || Number(before?.stock ?? 0) > 0 || !(Number(after.stock) > 0)) return;
    const { sendRestockAlerts } = await import("./subscribers");
    await sendRestockAlerts(String(after.slug), String(after.name));
  },
};

export type { Product, ShippingMethod };
