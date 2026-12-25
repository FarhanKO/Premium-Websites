import type { MetadataRoute } from "next";

import { products } from "@/lib/products";
import { publicUrl } from "@/lib/public-url";
import { loadLive } from "@/server/live";

export const dynamic = "force-dynamic";

// Public pages only: bag, checkout, wishlist and orders are per-visitor.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadLive();
  const page = (path: string, priority: number) => ({ url: `${publicUrl}${path}`, changeFrequency: "weekly" as const, priority });
  return [
    page("/", 1),
    page("/shop/", 0.9),
    page("/lookbook/", 0.8),
    ...products.map((p) => page(`/shop/${p.slug}/`, 0.8)),
    page("/our-story/", 0.6),
    page("/insight/", 0.5),
    page("/faq/", 0.5),
    page("/shipping/", 0.4),
    page("/services/", 0.4),
    page("/contact/", 0.5),
    page("/privacy/", 0.2),
    page("/terms/", 0.2),
    page("/refunds/", 0.2),
  ];
}
