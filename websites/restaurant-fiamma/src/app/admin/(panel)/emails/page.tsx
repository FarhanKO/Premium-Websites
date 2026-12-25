import { Empty, Head, Tag, when } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { all } from "@/server/db";
import { mailConfigured } from "@/server/mail";

type Email = { id: string; recipient: string; subject: string; text: string; status: string; error: string | null; created_at: number };

export default async function Emails() {
  await requireAdmin();
  const rows = await all<Email>("select id, recipient, subject, text, status, error, created_at from emails order by created_at desc limit 200");
  return (
    <>
      <Head title="Emails" note="Everything the site has written." />
      {!mailConfigured() && (
        <div className="adm-note">No mail server is set up, so emails are stored here and not sent. Add SMTP_URL and MAIL_FROM to the site&apos;s environment file to start sending.</div>
      )}
      {rows.length === 0 && <Empty>No emails yet.</Empty>}
      {rows.map((e) => (
        <details key={e.id} className="adm-card">
          <summary style={{ cursor: "pointer" }}>
            <Tag>{e.status}</Tag> <strong>{e.subject}</strong> <span className="soft">to {e.recipient}, {when(e.created_at)}</span>
          </summary>
          {e.error && <p className="adm-err" style={{ marginTop: 12 }}>{e.error}</p>}
          <p className="pre" style={{ marginTop: 12 }}>{e.text}</p>
        </details>
      ))}
    </>
  );
}
