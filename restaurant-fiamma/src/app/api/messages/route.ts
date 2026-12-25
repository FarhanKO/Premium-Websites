import { run } from "@/server/db";
import { email, jsonRoute, text } from "@/server/http";
import { newId } from "@/server/ids";
import { limit } from "@/server/limit";
import { notifyBusiness, sendMail } from "@/server/mail";

/** Contact forms and enquiries. Extra answers arrive in `details` as short label/value pairs. */
export const POST = jsonRoute(async (body) => {
  await limit("message", 6, 15 * 60_000);
  const from = email(body);
  const name = text(body, "name", { label: "Name", min: 2, max: 100 });
  const topic = text(body, "topic", { label: "Topic", min: 1, max: 80 });
  const message = text(body, "message", { label: "Message", max: 3000 });
  const details = Object.entries((body.details as Record<string, unknown>) ?? {})
    .slice(0, 12)
    .flatMap(([label, value]) => (typeof value === "string" || typeof value === "number") && String(value).trim() ? [{ label: label.slice(0, 60), value: String(value).trim().slice(0, 300) }] : []);
  await run("insert into messages (id, topic, name, email, body, data, created_at) values (?, ?, ?, ?, ?, ?, ?)", [newId(), topic, name, from, message, JSON.stringify(details), Date.now()]);
  await notifyBusiness(`New message: ${topic}`, `${name} (${from}) wrote:\n\n${message}`, details, from);
  const copied = body.copy === true ? await sendMail({ to: from, subject: `Your message: ${topic}`, intro: `Hello ${name.split(" ")[0]},\n\nHere's a copy of what you sent us:\n\n${message}`, lines: details }) : false;
  return { copied };
});
