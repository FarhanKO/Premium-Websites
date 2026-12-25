import type { Metadata } from "next";

import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "privacy/" } };

export default function Page() {
  return <PolicyPage id="privacy" />;
}
