import type { MetadataRoute } from "next";

import { publicUrl } from "@/lib/public-url";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/cart/", "/checkout/", "/account/", "/wishlist/", "/admin/", "/api/", "/pay/", "/unsubscribe/"] },
    sitemap: `${publicUrl}/sitemap.xml`,
  };
}
