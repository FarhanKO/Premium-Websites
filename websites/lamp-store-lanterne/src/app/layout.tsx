import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";

import { INTRO_STORAGE_KEY } from "@/lib/site";
import { publicUrl } from "@/lib/public-url";

import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  style: ["normal", "italic"],
});

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = { metadataBase: new URL(`${publicUrl}/`) };

// Inline scripts are required by Next; everything else is restricted to this
// site plus the Unsplash image CDN. Production only: the dev server relies on
// eval for hot reload.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const viewport: Viewport = {
  themeColor: "#0e0c0a",
};

// Runs before first paint: play the intro only on a first landing on the home
// page in this session, and never for people who prefer reduced motion.
const introScript = `(function(){try{var d=document.documentElement,home=location.pathname==="/";var calm=matchMedia("(prefers-reduced-motion: reduce)").matches;d.dataset.intro=home&&!calm&&!sessionStorage.getItem(${JSON.stringify(INTRO_STORAGE_KEY)})?"play":"skip"}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={csp} />}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
