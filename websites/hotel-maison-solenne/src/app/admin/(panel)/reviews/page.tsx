import { notFound } from "next/navigation";

import { ActionForm } from "@/components/admin/action-form";
import { Empty, Head, Tag, when } from "@/components/admin/parts";
import { app } from "@/server/app";
import { requireAdmin } from "@/server/auth";
import { all } from "@/server/db";
import type { ReviewRow } from "@/server/reviews";

import { reviewAction } from "../../actions";

export default async function Reviews() {
  await requireAdmin();
  if (!app.reviews) notFound();
  const rows = await all<ReviewRow>("select * from reviews order by status <> 'pending', created_at desc limit 200");
  return (
    <>
      <Head title="Reviews" note="Customers' reviews wait here until you publish them. Publish honest criticism too: hiding it can break consumer law." />
      {rows.length === 0 && <Empty>No reviews yet.</Empty>}
      {rows.map((r) => (
        <article key={r.id} className="adm-card">
          <div className="adm-head" style={{ marginBottom: 10 }}>
            <div>
              <h2 style={{ margin: 0 }}>{r.rating}/5, {r.title}</h2>
              <p>{r.author}{r.item_id === "site" ? "" : ` on ${r.item_id}`}, {when(r.created_at)}{r.verified ? ", verified customer" : ""}</p>
            </div>
            <Tag>{r.status}</Tag>
          </div>
          <p className="pre" style={{ marginBottom: 12 }}>{r.body}</p>
          <ActionForm action={reviewAction} className="adm-row">
            <input type="hidden" name="id" value={r.id} />
            {r.status !== "published" && <button className="adm-btn" name="status" value="published">Publish</button>}
            {r.status !== "rejected" && <button className="adm-btn" data-kind="plain" name="status" value="rejected">{r.status === "published" ? "Take down" : "Reject"}</button>}
          </ActionForm>
        </article>
      ))}
    </>
  );
}
