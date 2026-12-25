import "server-only";

import { categories, scents, products as shippedProducts, steps, type Product } from "@/lib/products";
import { priceOrder, type PricedLine } from "@/lib/pricing";
import { promoCodes, shippingMethods, type ShippingMethod } from "@/lib/site";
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

export const COUNTRIES = ["United States", "Canada", "United Kingdom", "Germany", "France", "Netherlands", "Australia", "Bangladesh"];

type OrderLine = { slug: string; name: string; scent: string; qty: number; price: number; image: string };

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

  const method = shippingMethods.find((m) => m.id === input.method);
  if (!method) throw new UserError("Choose a delivery method.", "method");

  if (!Array.isArray(input.lines) || !input.lines.length || input.lines.length > 50) throw new UserError("Your bag is empty.");
  const qtyBySlug = new Map<string, number>();
  const items = (input.lines as Item[]).map((l): PricedLine => {
    const product = products.find((p) => p.slug === l?.slug);
    if (!product) throw new UserError("Something in your bag is no longer available. Please review your bag.");
    const scent = product.scents.find((f) => f.id === l.scentId);
    if (!scent) throw new UserError(`${product.name} no longer comes in that scent. Please review your bag.`);
    const qty = int(l, "qty", 1, 10, "Quantity");
    qtyBySlug.set(product.slug, (qtyBySlug.get(product.slug) ?? 0) + qty);
    return { product, scent, qty };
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
      lines: items.map((l): OrderLine => ({ slug: l.product.slug, name: l.product.name, scent: l.scent.name, qty: l.qty, price: l.product.price, image: l.product.images[0] })),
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
  key: "fieldnotes",
  currency: "USD",
  locale: "en-US",
  records: [{ kind: "order", label: "Orders", singular: "Order", prefix: "FN", statuses: ["confirmed", "packed", "shipped", "delivered"] }],
  reviews: { kind: "product" },
  policies,
  settings: [
    { key: "name", label: "Store name", group: CONTACT, value: "Fieldnotes", help: "Used in emails, page titles and policies. The logo is part of the design." },
    { key: "legal_name", label: "Registered business name", group: CONTACT, value: "Fieldnotes Botanical Studio (sample)", sample: true, help: "Shown on the policy pages." },
    { key: "email", label: "Email", group: CONTACT, value: "hello@fieldnotes.example", sample: true, help: "Shown on the site. New orders and messages are sent here." },
    { key: "phone", label: "Phone", group: CONTACT, value: "+1 (555) 014-3600", sample: true },
    { key: "address", label: "Address", group: CONTACT, type: "textarea", value: "Fieldnotes Botanical Studio\n18 Orchard Row\nHudson, NY 12534", sample: true },
    { key: "hours", label: "Opening hours", group: CONTACT, type: "textarea", value: "Mon – Fri | 9:00 – 18:00\nSaturday | 10:00 – 16:00\nSunday | Closed", sample: true, help: "One line per entry: days | hours" },
    { key: "instagram", label: "Instagram link", group: CONTACT, value: "", help: "Leave empty to hide it." },
    { key: "facebook", label: "Facebook link", group: CONTACT, value: "", help: "Leave empty to hide it." },
    { key: "free_shipping", label: "Free shipping from ($)", group: SELLING, type: "number", value: "60" },
    { key: "tax_rate", label: "Tax (%)", group: SELLING, type: "number", value: "8", sample: true, help: "One flat rate for every order. Ask an accountant what applies to you." },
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
        { name: "badge", label: "Badge", type: "select", options: ["New", "Bestseller", "Small batch"].map((v) => ({ value: v, label: v })) },
        { name: "category", label: "Range", type: "select", required: true, options: categories.map((c) => ({ value: c.id, label: c.name })) },
        { name: "steps", label: "Ritual steps", type: "multi", required: true, options: steps.map((r) => ({ value: r.id, label: r.name })) },
        { name: "scents", label: "Scents", type: "multi", required: true, options: Object.values(scents).map((f) => ({ value: f.id, label: f.name, data: f })) },
        { name: "images", label: "Photos", type: "images", required: true, help: "The first photo is the main one." },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "highlights", label: "Highlights", type: "list", help: "One per line." },
        { name: "size", label: "Size", type: "text", required: true },
        { name: "goodFor", label: "Good for", type: "text", required: true },
        { name: "ingredients", label: "Ingredients", type: "textarea", required: true, help: "List everything, including anything people may be allergic to." },
        { name: "howToUse", label: "How to use", type: "textarea", required: true },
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
        { name: "announce", label: "Show in the bar at the top of the site", type: "checkbox" },
      ],
    },
  ],
  drafts: { order: orderDraft },
  summary: (r) => {
    const d = r.data as { lines: OrderLine[]; address: string; method: string; eta: string; promo: string | null; discount: number; shipping: number; tax: number };
    return [
      ...d.lines.map((l) => ({ label: `${l.qty} × ${l.name} (${l.scent})`, value: formatPrice(l.price * l.qty, { cents: true }) })),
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
