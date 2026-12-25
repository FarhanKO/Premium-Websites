import { ActionForm } from "@/components/admin/action-form";
import { Head, Tag } from "@/components/admin/parts";
import { app } from "@/server/app";
import { requireAdmin } from "@/server/auth";
import { getPolicy } from "@/server/settings";

import { policyAction } from "../../actions";

export default async function Policies() {
  await requireAdmin();
  const policies = await Promise.all(app.policies.map((p) => getPolicy(p.key)));
  return (
    <>
      <Head title="Policies" note="These are starting drafts, not legal advice. Have someone who knows the law where you trade read them. Each page shows a draft notice until you save it here." />
      {policies.map((p) => (
        <section key={p.key} className="adm-card">
          <div className="adm-head" style={{ marginBottom: 10 }}>
            <h2 style={{ margin: 0 }}>{p.title}</h2>
            <span className="adm-row">{!p.reviewed && <Tag>draft</Tag>}<a href={p.path} target="_blank">Open page</a></span>
          </div>
          <ActionForm action={policyAction} className="adm-form">
            <input type="hidden" name="key" value={p.key} />
            <div>
              <textarea name="body" defaultValue={p.raw} rows={16} aria-label={p.title} />
              <small>Start a line with ## for a heading or - for a list. {"{{name}}, {{legal_name}}, {{address}} and {{email}}"} are filled in from your business details.</small>
            </div>
            <div><button className="adm-btn">Save as checked</button></div>
          </ActionForm>
        </section>
      ))}
    </>
  );
}
