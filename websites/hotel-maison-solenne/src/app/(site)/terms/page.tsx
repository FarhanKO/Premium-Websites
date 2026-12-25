import type { Metadata } from "next";

import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Terms of stay", alternates: { canonical: "terms/" } };

export default function Page() {
  return <PolicyPage id="terms" />;
}
