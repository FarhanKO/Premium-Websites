import "server-only";

import type { GiftData } from "@/lib/bookings";
import { wallClock, toISODate } from "@/lib/utils";

import { all, one, run } from "./db";
import { randomCode } from "./ids";
import { sendMail } from "./mail";
import { money } from "./money";
import { getRecord } from "./records";
import { getSettings } from "./settings";
import type { Item, SiteRecord } from "./types";

/*
 * A gift card is a catalogue row whose "stock" is its balance in cents, so
 * spending one is reserved, used up and given back exactly like stock is.
 */

let queue: Promise<unknown> = Promise.resolve();

/** Creates the card for a paid gift, and emails it once its day has come. One at a time, so no card is made or sent twice. */
export function processGift(id: string) {
  const next = queue.then(async () => {
    const r = await getRecord(id);
    if (!r || r.kind !== "gift" || r.status !== "confirmed") return;
    const g = r.data as unknown as GiftData;
    let code = g.giftCode;
    if (!code) {
      code = `GIFT-${randomCode(4)}-${randomCode(4)}`;
      const card = { code, stock: r.total, value: r.total, label: g.label, to: g.to, toEmail: g.toEmail, from: g.from, bought: r.code };
      await run("insert into catalog (kind, id, position, active, data, updated_at) values ('giftcard', ?, 0, 1, ?, ?)", [code, JSON.stringify(card), Date.now()]);
      await run("update records set data = json_set(data, '$.giftCode', ?) where id = ?", [code, id]);
    }
    const s = await getSettings();
    if (g.delivery || g.deliverOn > toISODate(wallClock(s.timezone))) return;
    const sent = await sendMail({
      to: g.toEmail,
      subject: `${g.from} sent you a ${s.name} gift card`,
      intro: `Hello ${g.to},\n\n${g.from} has sent you a gift card for ${s.name}.${g.message ? `\n\n"${g.message}"` : ""}`,
      lines: [{ label: "Gift", value: g.label }, { label: "Value", value: money(r.total) }, { label: "Code", value: code }],
      outro: "Use the code when you order or book event seats online, or show it in the restaurant.",
    });
    await run("update records set data = json_set(data, '$.delivery', ?), status = 'sent', updated_at = ? where id = ?", [sent ? "emailed" : "not emailed", Date.now(), id]);
  });
  queue = next.catch(() => {});
  return next;
}

/** Runs every minute: sends the cards whose day has come. */
export async function processDueGifts() {
  for (const { id } of await all<{ id: string }>("select id from records where kind = 'gift' and status = 'confirmed'")) await processGift(id);
}

export async function blockGiftCard(r: SiteRecord) {
  const code = (r.data as unknown as GiftData).giftCode;
  if (code) await run("update catalog set active = 0 where kind = 'giftcard' and id = ?", [code]);
}

/** A usable card, or null. */
export async function findGiftCard(code: string) {
  const row = await one<{ data: string }>("select data from catalog where kind = 'giftcard' and id = ? and active = 1", [code.trim().toUpperCase()]);
  if (!row) return null;
  const card = JSON.parse(row.data) as Item;
  return { code: String(card.code), balance: Number(card.stock), label: String(card.label) };
}
