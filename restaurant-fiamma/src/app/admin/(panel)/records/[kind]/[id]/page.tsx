import { notFound } from "next/navigation";

import { ActionForm } from "@/components/admin/action-form";
import { Head, paymentText, Tag, when } from "@/components/admin/parts";
import { app } from "@/server/app";
import { requireAdmin } from "@/server/auth";
import { money } from "@/server/money";
import { paymentsFor, providerLabel } from "@/server/payments";
import { getRecord, recordKind } from "@/server/records";

import { recordStatusAction, refundAction } from "../../../../actions";

export default async function RecordPage({ params }: { params: Promise<{ kind: string; id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const r = await getRecord(id);
  const k = r && recordKind(r.kind);
  if (!r || !k) notFound();
  const payments = await paymentsFor(r.id);
  const over = r.status === "cancelled" || r.status === "expired";
  const unpaid = r.payment_status === "pending" || r.payment_status === "failed";
  return (
    <>
      <Head title={`${k.singular} ${r.code}`} note={`Received ${when(r.created_at)}`}>
        <div className="adm-row"><Tag>{r.status}</Tag><Tag>{paymentText(r.payment_status)}</Tag></div>
      </Head>
      {!over && (
        <div className="adm-card">
          <h2>Update</h2>
          <div className="adm-row">
            {!unpaid && (
              <ActionForm action={recordStatusAction} className="adm-row">
                <input type="hidden" name="id" value={r.id} />
                <select name="status" defaultValue={r.status} key={r.status} aria-label="Status">
                  {!k.statuses.includes(r.status) && <option disabled>{r.status}</option>}
                  {k.statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="adm-btn">Save and email the customer</button>
              </ActionForm>
            )}
            <ActionForm action={recordStatusAction} className="adm-row" confirm={`Cancel ${r.code}? The customer is told by email, and what it was holding goes back on sale.`}>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="status" value="cancelled" />
              <button className="adm-btn" data-kind="danger">Cancel {k.singular.toLowerCase()}</button>
            </ActionForm>
          </div>
        </div>
      )}
      {over && r.payment_status === "paid" && (
        <div className="adm-note">
          <p style={{ marginBottom: 10 }}>This was paid. Refund it in the payment provider&apos;s own dashboard, then mark it here.</p>
          <ActionForm action={refundAction} className="adm-row">
            <input type="hidden" name="id" value={r.id} />
            <button className="adm-btn" data-kind="plain">Mark as refunded</button>
          </ActionForm>
        </div>
      )}
      <div className="adm-card">
        <h2>Customer</h2>
        <dl className="adm-dl">
          <dt>Name</dt><dd>{r.name}</dd>
          <dt>Email</dt><dd><a href={`mailto:${r.email}`}>{r.email}</a></dd>
          {r.phone && <><dt>Phone</dt><dd>{r.phone}</dd></>}
        </dl>
      </div>
      <div className="adm-card">
        <h2>Details</h2>
        <dl className="adm-dl">
          {app.summary(r).map((l, i) => <div key={i} style={{ display: "contents" }}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
          {r.total > 0 && <><dt>Total</dt><dd><strong>{money(r.total, r.currency)}</strong></dd></>}
        </dl>
      </div>
      {payments.length > 0 && (
        <div className="adm-table">
          <table>
            <thead><tr><th>Payment</th><th>Result</th><th className="num">Charged</th><th>Reference</th><th>Started</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{providerLabel(p.provider)}<br /><span className="soft">{p.mode}</span></td>
                  <td><Tag>{p.status}</Tag>{p.error && <><br /><span className="soft">{p.error}</span></>}</td>
                  <td className="num">{money(p.charge_amount, p.charge_currency)}</td>
                  <td>{p.receipt ?? "–"}</td>
                  <td className="soft">{when(p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
