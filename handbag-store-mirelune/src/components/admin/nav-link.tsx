"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children, count }: { href: string; children: React.ReactNode; count?: number }) {
  const path = `${usePathname().replace(/\/$/, "")}/`;
  const on = href === "/admin/" ? path === href : path.startsWith(href);
  return (
    <Link href={href} aria-current={on ? "page" : undefined}>
      {children}
      {count ? <span className="soft">{count}</span> : null}
    </Link>
  );
}
