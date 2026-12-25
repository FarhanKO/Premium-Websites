import type { Metadata } from "next";

import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="adm">{children}</div>;
}
