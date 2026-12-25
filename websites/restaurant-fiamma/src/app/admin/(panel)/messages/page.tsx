import { ActionForm } from "@/components/admin/action-form";
import { Empty, Head, Tag, when } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { all } from "@/server/db";
import type { SummaryLine } from "@/server/types";

import { messageAction } from "../../actions";

type Message = { id: string; topic: string; name: string; email: string; body: string; data: string; status: string; created_at: number };

export default async function Messages() {
  await requireAdmin();
  const rows = await all<Message>("select * from messages order by status = 'done', created_at desc limit 200");
  return (
    <>
      <Head title="Messages" />
      {rows.length === 0 && <Empty>No messages yet.</Empty>}
      {rows.map((m) => {
        const details = JSON.parse(m.data) as SummaryLine[];
        return (
          <article key={m.id} className="adm-card">
            <div className="adm-head" style={{ marginBottom: 10 }}>
              <div>
                <h2 style={{ margin: 0 }}>{m.topic}</h2>
                <p>{m.name}, <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`}>{m.email}</a>, {when(m.created_at)}</p>
              </div>
              <Tag>{m.status}</Tag>
            </div>
            {m.body && <p className="pre" style={{ marginBottom: 12 }}>{m.body}</p>}
            {Array.isArray(details) && details.length > 0 && <dl className="adm-dl" style={{ marginBottom: 12 }}>{details.map((d, i) => <div key={i} style={{ display: "contents" }}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>}
            <ActionForm action={messageAction} className="adm-row">
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="status" value={m.status === "done" ? "new" : "done"} />
              <button className="adm-btn" data-kind="plain">{m.status === "done" ? "Mark as new" : "Mark as done"}</button>
            </ActionForm>
          </article>
        );
      })}
    </>
  );
}
