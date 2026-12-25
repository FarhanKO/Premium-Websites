import type { Metadata } from "next";

export const metadata: Metadata = { title: "Order history" };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
