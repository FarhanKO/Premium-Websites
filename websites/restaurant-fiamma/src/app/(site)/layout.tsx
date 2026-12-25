import type { Metadata } from "next";

import { IntroGate } from "@/components/intro/intro-gate";
import { BagDrawer } from "@/components/site/bag-drawer";
import { DishSheet } from "@/components/site/dish-sheet";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LiveDataProvider } from "@/components/site/live-data";
import { Providers } from "@/components/site/providers";
import { Toaster } from "@/components/site/toaster";
import { site } from "@/lib/site";
import { loadLive } from "@/server/live";

// The menu, hours, free tables and business details come from the database on every request.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  await loadLive();
  return {
    title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
    description: site.description,
    openGraph: { title: `${site.name} — ${site.tagline}`, description: site.description, siteName: site.name, type: "website", images: [{ url: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=1200&h=630&fit=crop&q=75", width: 1200, height: 630, alt: "The kitchen during service" }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const live = await loadLive();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: site.name,
    description: site.description,
    servesCuisine: ["Italian", "Pizza"],
    priceRange: "$$",
    telephone: site.phone,
    address: { "@type": "PostalAddress", streetAddress: site.address.street, addressLocality: site.address.city },
    acceptsReservations: true,
  };
  return (
    <LiveDataProvider data={live}>
      {/* "<" is escaped so nothing typed in the admin can close the tag */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Providers>
        <a href="#main" className="sr-only z-[100] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <IntroGate />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <BagDrawer />
        <DishSheet />
        <Toaster />
      </Providers>
    </LiveDataProvider>
  );
}
