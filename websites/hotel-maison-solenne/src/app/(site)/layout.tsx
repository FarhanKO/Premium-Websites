import type { Metadata } from "next";

import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LiveDataProvider } from "@/components/site/live-data";
import { Providers } from "@/components/site/providers";
import { Toaster } from "@/components/site/toaster";
import { img, sized } from "@/lib/media";
import { totalKeys } from "@/lib/rooms";
import { fullAddress, site } from "@/lib/site";
import { loadLive } from "@/server/live";

// Rooms, rates, bookings and business details come from the database on every request.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  await loadLive();
  const title = [site.name, site.tagline].filter(Boolean).join(" — ");
  return {
    title: { default: title, template: `%s · ${site.name}` },
    description: site.description,
    openGraph: { title, description: site.description, siteName: site.name, type: "website", images: [{ url: sized(img.facade, 1200, 630), width: 1200, height: 630, alt: "The hotel seen from its gardens" }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const live = await loadLive();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: site.name,
    description: site.description,
    ...(site.stars ? { starRating: { "@type": "Rating", ratingValue: site.stars } } : {}),
    telephone: site.phone,
    email: site.email,
    checkinTime: site.checkIn,
    checkoutTime: site.checkOut,
    numberOfRooms: totalKeys(),
    address: fullAddress(),
  };
  return (
    <LiveDataProvider data={live}>
      {/* "<" is escaped so nothing typed in the admin can close the tag */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Providers>
        <a href="#main" className="eyebrow sr-only z-[100] bg-ink px-5 py-3 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Toaster />
      </Providers>
    </LiveDataProvider>
  );
}
