import Link from "next/link";

import { Head, Tag, when } from "@/components/admin/parts";
import { app } from "@/server/app";
import { requireAdmin } from "@/server/auth";
import { all } from "@/server/db";
import { mailConfigured } from "@/server/mail";
import { money } from "@/server/money";
import { providers } from "@/server/payments";
import { expireStale, recentCounts } from "@/server/records";
import { getPolicy, sampleDetails } from "@/server/settings";

export default async function Overview() {
  await requireAdmin();
  await expireStale();
  const [counts, recent, review, sample, policies] = await Promise.all([
    recentCounts(),
    all<{ id: string; code: string; kind: string; name: string; status: string; total: number; created_at: number }>("select id, code, kind, name, status, total, created_at from records where status <> 'expired' order by created_at desc limit 8"),
    all<{ id: string; code: string; kind: string }>("select id, code, kind from records where status = 'needs review'"),
    sampleDetails(),
    Promise.all(app.policies.map((p) => getPolicy(p.key))),
  ]);
  const drafts = policies.filter((p) => !p.reviewed);
  const missing = providers.filter((p) => !p.configured());
  return (
    <>
      <Head title="Overview" />
      {review.length > 0 && (
        <div className="adm-note">
          <strong>Needs a person:</strong> these were paid twice, or paid after their hold ran out.
          <ul>{review.map((r) => <li key={r.id}><Link href={`/admin/records/${r.kind}/${r.id}/`}>{r.code}</Link></li>)}</ul>
        </div>
      )}
      {(sample.length > 0 || drafts.length > 0 || missing.length > 0 || !mailConfigured()) && (
        <div className="adm-note">
          <strong>Before you open to customers</strong>
          <ul>
            {sample.length > 0 && <li><Link href="/admin/settings/">Replace the sample details</Link>: {sample.map((f) => f.label.toLowerCase()).join(", ")}.</li>}
            {drafts.length > 0 && <li><Link href="/admin/policies/">Check and save the policies</Link>: {drafts.map((p) => p.title.toLowerCase()).join(", ")}.</li>}
            {!mailConfigured() && <li>Emails aren&apos;t being sent yet. They&apos;re kept under <Link href="/admin/emails/">Emails</Link> until a mail server is set up.</li>}
            {missing.length > 0 && <li>Using the <Link href="/admin/payments/">test simulator</Link>: {missing.map((p) => p.label).join(", ")}.</li>}
            <li>Payments are sandbox only, so no real money can be taken.</li>
          </ul>
        </div>
      )}
      <div className="adm-stats">
        {app.records.map((k) => (
          <Link key={k.kind} href={`/admin/records/${k.kind}/`}>
            <b>{counts.find((c) => c.kind === k.kind)?.n ?? 0}</b>
            <span>{k.label}, last 30 days</span>
          </Link>
        ))}
      </div>
      <h2>Latest</h2>
      {recent.length === 0 ? (
        <div className="adm-card soft">Nothing yet. New {app.records[0].label.toLowerCase()} show up here.</div>
      ) : (
        <div className="adm-table">
          <table>
            <thead><tr><th>Reference</th><th>Name</th><th>Status</th><th className="num">Total</th><th>Received</th></tr></thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/admin/records/${r.kind}/${r.id}/`}>{r.code}</Link></td>
                  <td>{r.name}</td>
                  <td><Tag>{r.status}</Tag></td>
                  <td className="num">{r.total ? money(r.total) : "–"}</td>
                  <td className="soft">{when(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
