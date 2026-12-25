import type { Metadata } from "next";

import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Returns and refunds", alternates: { canonical: "refunds/" } };

export default function Page() {
  return <PolicyPage id="refunds" />;
}
