import type { Metadata } from "next";

import { AboutView } from "@/components/about/about-view";

export const metadata: Metadata = {
  title: "About us",
  alternates: { canonical: "about/" },
  description: "Lanterne is a small lighting studio that designs, spins, finishes and wires every lamp by hand.",
};

export default function AboutPage() {
  return <AboutView />;
}
