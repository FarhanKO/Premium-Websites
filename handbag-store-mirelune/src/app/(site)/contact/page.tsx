import type { Metadata } from "next";

import { ContactView } from "@/components/contact/contact-view";

export const metadata: Metadata = {
  title: "Customer support",
  alternates: { canonical: "contact/" },
  description: "Questions about an order, styling help or a suggestion? Write to Mirelune.",
};

export default function ContactPage() {
  return <ContactView />;
}
