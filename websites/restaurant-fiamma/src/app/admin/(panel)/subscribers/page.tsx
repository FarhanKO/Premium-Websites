import { Empty, Head, when } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { all } from "@/server/db";
import { NEWS } from "@/server/subscribers";

export default async function Subscribers() {
  await requireAdmin();
  const rows = await all<{ email: string; created_at: number }>("select email, created_at from subscribers where list = ? and status = 'subscribed' order by created_at desc limit 500", [NEWS]);
  return (
    <>
      <Head title="Newsletter" note="People who asked to hear from you. Download the list to use it in your newsletter tool.">
        {/* A plain link: this is a file download, not a page. */}
        {rows.length > 0 && <a className="adm-btn" href="/api/admin/export/" download>Download list</a>}
      </Head>
      {rows.length === 0 ? (
        <Empty>No one has signed up yet.</Empty>
      ) : (
        <div className="adm-table">
          <table>
            <thead><tr><th>Email</th><th>Signed up</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.email}><td>{r.email}</td><td className="soft">{when(r.created_at)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
