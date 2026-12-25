import type { Metadata, Viewport } from "next";
import { Cinzel, Lato } from "next/font/google";

import { publicUrl } from "@/lib/public-url";

import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"] });
const lato = Lato({ variable: "--font-lato", subsets: ["latin"], weight: ["400", "700"] });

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

// The opening plays on the first visit to the home page in a tab, and never
// for people who asked for less motion. Runs before the first paint.
const intro = `try{if(location.pathname==="/"&&!sessionStorage.getItem("mirelune-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.setItem("mirelune-intro","1");document.documentElement.dataset.intro=""}}catch{}`;

export const viewport: Viewport = {
  themeColor: "#5d090b",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cinzel.variable} ${lato.variable}`} suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={csp} />}
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <script dangerouslySetInnerHTML={{ __html: intro }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
