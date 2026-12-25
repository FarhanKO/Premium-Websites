import { currentAdmin } from "@/server/auth";
import { all } from "@/server/db";
import { NEWS } from "@/server/subscribers";

/** Newsletter addresses as a spreadsheet. */
export async function GET() {
  if (!(await currentAdmin())) return new Response("Please sign in.", { status: 401 });
  const rows = await all<{ email: string; created_at: number }>("select email, created_at from subscribers where list = ? and status = 'subscribed' order by created_at", [NEWS]);
  // A leading =, +, - or @ would run as a formula when opened in Excel.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const csv = ["email,signed_up", ...rows.map((r) => `${cell(r.email)},${new Date(r.created_at).toISOString().slice(0, 10)}`)].join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="subscribers.csv"', "Cache-Control": "no-store" } });
}
