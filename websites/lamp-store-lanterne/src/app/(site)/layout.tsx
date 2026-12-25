import type { Metadata } from "next";

import { CartDrawer } from "@/components/site/cart-drawer";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Intro } from "@/components/site/intro";
import { LiveDataProvider } from "@/components/site/live-data";
import { Providers } from "@/components/site/providers";
import { SearchPalette } from "@/components/site/search-palette";
import { Toaster } from "@/components/site/toaster";
import { site } from "@/lib/site";
import { loadLive } from "@/server/live";

// Prices, stock and business details come from the database on every request.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  await loadLive();
  return {
    title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
    description: site.description,
    openGraph: {
      title: `${site.name} — ${site.tagline}`,
      description: site.description,
      siteName: site.name,
      type: "website",
      images: [{ url: "og.jpg", width: 1200, height: 630, alt: "A brass pendant glowing above the words Light, made to linger" }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const live = await loadLive();
  return (
    <LiveDataProvider data={live}>
      <Providers>
        <Intro />
        <a href="#main" className="sr-only z-[100] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CartDrawer />
        <SearchPalette />
        <Toaster />
      </Providers>
    </LiveDataProvider>
  );
}
