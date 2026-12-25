import { NavLink } from "@/components/admin/nav-link";
import { app } from "@/server/app";
import { requireAdmin } from "@/server/auth";
import { one } from "@/server/db";
import { getSettings } from "@/server/settings";

import { logoutAction } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [{ name }, counts] = await Promise.all([
    getSettings(),
    one<{ messages: number; reviews: number }>("select (select count(*) from messages where status = 'new') as messages, (select count(*) from reviews where status = 'pending') as reviews"),
  ]);
  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <p className="adm-brand">
          {name}
          <small>{admin.email}</small>
        </p>
        <nav aria-label="Admin">
          <NavLink href="/admin/">Overview</NavLink>
          {app.records.map((k) => <NavLink key={k.kind} href={`/admin/records/${k.kind}/`}>{k.label}</NavLink>)}
          <p>On the site</p>
          {app.catalog.map((k) => <NavLink key={k.kind} href={`/admin/catalog/${k.kind}/`}>{k.label}</NavLink>)}
          <p>People</p>
          <NavLink href="/admin/messages/" count={counts?.messages}>Messages</NavLink>
          {app.reviews && <NavLink href="/admin/reviews/" count={counts?.reviews}>Reviews</NavLink>}
          <NavLink href="/admin/subscribers/">Newsletter</NavLink>
          <NavLink href="/admin/emails/">Emails</NavLink>
          <p>Set up</p>
          <NavLink href="/admin/settings/">Business details</NavLink>
          <NavLink href="/admin/policies/">Policies</NavLink>
          <NavLink href="/admin/payments/">Payments</NavLink>
        </nav>
        <form action={logoutAction} style={{ padding: "0 10px" }}>
          <button className="adm-btn" data-kind="plain">Sign out</button>
        </form>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
