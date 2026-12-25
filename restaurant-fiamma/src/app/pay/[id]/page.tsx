import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { app } from "@/server/app";
import { money } from "@/server/money";
import { getPayment, providerLabel, simulatorAllowed } from "@/server/payments";
import { getRecord } from "@/server/records";
import { getSettings } from "@/server/settings";

import "../../admin/admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Test payment" }, robots: { index: false } };

/** Stands in for a gateway that has no keys yet. Plain on purpose: it must never look like the real one. */
export default async function Simulator({ params }: { params: Promise<{ id: string }> }) {
  const p = await getPayment((await params).id);
  if (!p || p.mode !== "simulator" || !simulatorAllowed()) notFound();
  const r = (await getRecord(p.record_id))!;
  if (p.status !== "pending") redirect(app.resultPath(r));
  const { name } = await getSettings();
  return (
    <main className="adm adm-center">
      <div className="adm-card">
        <p><span className="adm-tag" data-tone="wait">Test payment</span></p>
        <h1 style={{ margin: "14px 0 8px" }}>{money(p.charge_amount, p.charge_currency)}</h1>
        <p className="soft" style={{ marginBottom: 20 }}>
          To {name} for {r.code}. {name} hasn&apos;t connected {providerLabel(p.provider)} yet, so this page stands in for it. No money is taken and there&apos;s nothing to enter.
        </p>
        <form action="/api/payments/simulate/" method="post" className="adm-form" style={{ gap: 10 }}>
          <input type="hidden" name="id" value={p.id} />
          <button className="adm-btn" name="result" value="approve">Approve payment</button>
          <button className="adm-btn" data-kind="plain" name="result" value="decline">Decline payment</button>
          <button className="adm-btn" data-kind="plain" name="result" value="cancel">Cancel and go back</button>
        </form>
      </div>
    </main>
  );
}
