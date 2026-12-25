import "server-only";

import nodemailer from "nodemailer";

import { app } from "./app";
import { run } from "./db";
import { newId } from "./ids";
import { money } from "./money";
import { getSettings } from "./settings";
import type { SiteRecord } from "./types";

export const mailConfigured = () => Boolean(process.env.SMTP_URL && process.env.MAIL_FROM);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Mail = { to: string; subject: string; intro: string; lines?: { label: string; value: string }[]; button?: { label: string; url: string }; outro?: string; replyTo?: string };

/**
 * Every message is kept in the admin's email log. It is also delivered when
 * SMTP_URL and MAIL_FROM are set. Returns true only if it really went out.
 */
export async function sendMail(m: Mail): Promise<boolean> {
  const s = await getSettings();
  const lines = m.lines ?? [];
  const subject = m.subject.replace(/[\r\n]+/g, " ");
  const plain = [m.intro, ...lines.map((l) => `${l.label}: ${l.value}`), m.button && `${m.button.label}: ${m.button.url}`, m.outro, `${s.name}\n${s.email}`].filter(Boolean).join("\n\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f4f2ee;font-family:Arial,sans-serif;color:#1d1b18">
<div style="max-width:560px;margin:0 auto;padding:32px 20px"><p style="font-size:20px;font-weight:bold;margin:0 0 20px">${esc(s.name)}</p>
<div style="background:#fff;border-radius:8px;padding:28px"><p style="margin:0 0 20px;line-height:1.6;white-space:pre-line">${esc(m.intro)}</p>
${lines.length ? `<table style="width:100%;border-collapse:collapse;font-size:14px">${lines.map((l) => `<tr><td style="padding:8px 12px 8px 0;color:#6b665f;vertical-align:top;border-top:1px solid #eee">${esc(l.label)}</td><td style="padding:8px 0;text-align:right;white-space:pre-line;border-top:1px solid #eee">${esc(l.value)}</td></tr>`).join("")}</table>` : ""}
${m.button ? `<p style="margin:24px 0 0"><a href="${esc(m.button.url)}" style="display:inline-block;background:#1d1b18;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px">${esc(m.button.label)}</a></p>` : ""}
${m.outro ? `<p style="margin:20px 0 0;line-height:1.6;color:#6b665f;font-size:14px">${esc(m.outro)}</p>` : ""}</div>
<p style="font-size:12px;color:#6b665f;margin:20px 0 0">${esc(s.name)} · ${esc(s.address)} · ${esc(s.email)}</p></div></body></html>`;

  let status = "stored";
  let error: string | null = null;
  // Sample addresses end in .example, a name that can never receive mail.
  const real = (address: string) => !/\.example$/i.test(address);
  if (mailConfigured() && real(m.to)) {
    try {
      const transport = nodemailer.createTransport(process.env.SMTP_URL!);
      await transport.sendMail({ from: process.env.MAIL_FROM, to: m.to, replyTo: m.replyTo ?? (real(s.email) ? s.email : undefined), subject, html, text: plain });
      status = "sent";
    } catch (e) {
      status = "failed";
      error = e instanceof Error ? e.message.slice(0, 300) : "Unknown error";
      console.error("Email failed:", error);
    }
  }
  await run("insert into emails (id, recipient, subject, html, text, status, error, created_at) values (?, ?, ?, ?, ?, ?, ?, ?)", [newId(), m.to, subject, html, plain, status, error, Date.now()]);
  return status === "sent";
}

/** Tells the business about something new. Goes to the address in Settings. */
export async function notifyBusiness(subject: string, intro: string, lines: Mail["lines"], replyTo?: string) {
  const s = await getSettings();
  await sendMail({ to: s.email, subject, intro, lines, replyTo });
}

export function recordLines(r: SiteRecord) {
  return [...app.summary(r), ...(r.total ? [{ label: "Total", value: money(r.total, r.currency) }] : [])];
}
