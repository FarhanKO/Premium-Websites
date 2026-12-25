import Link from "next/link";
import { notFound } from "next/navigation";

import { Empty, Head, paymentText, Tag, when } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { money } from "@/server/money";
import { listRecords, recordKind } from "@/server/records";

const PAGE = 50;

export default async function Records({ params, searchParams }: { params: Promise<{ kind: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const k = recordKind((await params).kind);
  if (!k) notFound();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const found = await listRecords(k.kind, { q, status, limit: PAGE + 1, offset: (page - 1) * PAGE });
  const rows = found.slice(0, PAGE);
  const link = (n: number) => `?${new URLSearchParams({ q, status, page: String(n) })}`;
  return (
    <>
      <Head title={k.label} />
      <form className="adm-row" style={{ marginBottom: 16 }}>
        <input name="q" defaultValue={q} placeholder="Reference, name or email" aria-label="Search" />
        <select name="status" defaultValue={status} aria-label="Status">
          <option value="">Any status</option>
          {["awaiting payment", ...k.statuses, "needs review", "cancelled", "expired"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="adm-btn" data-kind="plain">Search</button>
      </form>
      {rows.length === 0 ? (
        <Empty>{q || status ? "Nothing matches that search." : `No ${k.label.toLowerCase()} yet.`}</Empty>
      ) : (
        <div className="adm-table">
          <table>
            <thead><tr><th>Reference</th><th>Name</th><th>Status</th><th>Payment</th><th className="num">Total</th><th>Received</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/admin/records/${k.kind}/${r.id}/`}>{r.code}</Link></td>
                  <td>{r.name}<br /><span className="soft">{r.email}</span></td>
                  <td><Tag>{r.status}</Tag></td>
                  <td>{r.payment_status === "none" ? <span className="soft">{paymentText("none")}</span> : <Tag>{r.payment_status}</Tag>}</td>
                  <td className="num">{r.total ? money(r.total) : "–"}</td>
                  <td className="soft">{when(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="adm-row">
        {page > 1 && <Link href={link(page - 1)}>Newer</Link>}
        {found.length > PAGE && <Link href={link(page + 1)}>Older</Link>}
      </div>
    </>
  );
}
