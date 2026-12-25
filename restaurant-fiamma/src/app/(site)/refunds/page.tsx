import type { Metadata } from "next";

import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Cancellations and refunds", alternates: { canonical: "refunds/" } };

export default function Page() {
  return <PolicyPage id="refunds" />;
}
