import "server-only";

import { app } from "./app";
import { all, one, run } from "./db";
import { newToken } from "./ids";
import { sendMail } from "./mail";
import { getSettings } from "./settings";

export const NEWS = "newsletter";
export const restockList = (id: string) => `restock:${id}`;

const siteUrl = () => process.env.SITE_URL?.replace(/\/+$/, "") ?? "http://localhost:3000";

/** Adds an address to a list. Signing up twice changes nothing and sends nothing. */
export async function subscribe(email: string, list: string) {
  const current = await one<{ status: string }>("select status from subscribers where email = ? and list = ?", [email, list]);
  if (current?.status === "subscribed") return;
  const token = newToken();
  await run("insert into subscribers (email, list, status, token, created_at) values (?, ?, 'subscribed', ?, ?) on conflict (email, list) do update set status = 'subscribed', token = excluded.token", [email, list, token, Date.now()]);
  if (list !== NEWS) return;
  const s = await getSettings();
  await sendMail({
    to: email,
    subject: `You're on the ${s.name} list`,
    intro: `Thank you for signing up. We'll write when there's something worth sharing.`,
    button: { label: "Unsubscribe", url: `${siteUrl()}/unsubscribe/?t=${token}` },
    outro: "Didn't sign up? Use the button above and you won't hear from us again.",
  });
}

export async function unsubscribe(token: string) {
  return (await run("update subscribers set status = 'unsubscribed' where token = ?", [token])) > 0;
}

export async function sendRestockAlerts(id: string, name: string) {
  const rows = await all<{ email: string }>("select email from subscribers where list = ? and status = 'subscribed'", [restockList(id)]);
  const path = app.catalog.some((k) => k.kind === "product") ? `/shop/${id}/` : "/";
  for (const r of rows) {
    await sendMail({ to: r.email, subject: `${name} is back in stock`, intro: `You asked us to tell you when ${name} is back. It is.`, button: { label: "See it", url: `${siteUrl()}${path}` } });
    await run("delete from subscribers where email = ? and list = ?", [r.email, restockList(id)]);
  }
}
