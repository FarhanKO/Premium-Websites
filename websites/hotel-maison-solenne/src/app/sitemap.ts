import type { MetadataRoute } from "next";

import { publicUrl } from "@/lib/public-url";
import { rooms } from "@/lib/rooms";
import { loadLive } from "@/server/live";

export const dynamic = "force-dynamic";

// Public pages only: bookings are per guest.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadLive();
  const pages: [string, number][] = [["/", 1], ["/book/", 0.9], ["/rooms/", 0.9], ...rooms.map((r): [string, number] => [`/rooms/${r.slug}/`, 0.8]), ["/dining/", 0.7], ["/spa/", 0.7], ["/experiences/", 0.7], ["/the-house/", 0.5], ["/contact/", 0.6], ["/privacy/", 0.2], ["/terms/", 0.2], ["/refunds/", 0.2]];
  return pages.map(([path, priority]) => ({ url: `${publicUrl}${path}`, changeFrequency: "weekly", priority }));
}
