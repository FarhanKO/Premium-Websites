import type { Metadata } from "next";

import { ContactView } from "@/components/contact/contact-view";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "contact/" },
  description: "Questions about an order, a lamp or a lighting project? Write to the Lanterne studio or visit us.",
};

export default function ContactPage() {
  return <ContactView />;
}
