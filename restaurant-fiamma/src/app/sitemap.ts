import type { MetadataRoute } from "next";

import { publicUrl } from "@/lib/public-url";

export const dynamic = "force-dynamic";

// Public pages only: checkout, orders and bookings are per-visitor.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [["/", 1], ["/menu/", 0.9], ["/reserve/", 0.9], ["/order/", 0.8], ["/events/", 0.7], ["/gift-cards/", 0.6], ["/visit/", 0.7], ["/privacy/", 0.2], ["/terms/", 0.2], ["/refunds/", 0.2]];
  return pages.map(([path, priority]) => ({ url: `${publicUrl}${path}`, changeFrequency: "weekly", priority }));
}
