import type { Metadata } from "next";

import { ContactView } from "@/components/contact/contact-view";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "contact/" },
  description: "Questions about an order or what suits your skin? Write to Fieldnotes or visit the studio.",
};

export default function ContactPage() {
  return <ContactView />;
}
