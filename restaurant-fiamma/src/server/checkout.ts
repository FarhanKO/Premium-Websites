import "server-only";

import { app } from "./app";
import { siteOrigin } from "./http";
import { limit } from "./limit";
import { providers, simulatorAllowed, startPayment } from "./payments";
import { createRecord, dropUnpaid, getRecordForVisitor, sendConfirmation } from "./records";
import { NEWS, subscribe } from "./subscribers";
import { UserError, type Item } from "./types";

export const visitorIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";

/** Checks, prices and saves an order or booking, then opens the payment if one is due. */
export async function checkout(input: Item, request: Request) {
  await limit("checkout", 20, 10 * 60_000);
  const kind = String(input.kind ?? "");
  const makeDraft = Object.hasOwn(app.drafts, kind) ? app.drafts[kind] : null;
  if (!makeDraft) throw new UserError("That can't be booked here.");

  // Starting again: give back what the earlier, unpaid attempt was holding.
  if (typeof input.replaces === "object" && input.replaces !== null) {
    const { code, key } = input.replaces as Item;
    const old = await getRecordForVisitor(String(code ?? ""), String(key ?? ""));
    if (old) await dropUnpaid(old);
  }

  const draft = await makeDraft(input);
  if (draft.due > 0) {
    const provider = providers.find((p) => p.id === input.provider);
    if (!provider || !(provider.configured() || simulatorAllowed())) throw new UserError("Choose how you'd like to pay.", "provider");
  }
  const r = await createRecord(kind, draft);
  let url = app.resultPath(r);
  if (draft.due > 0) {
    try {
      url = await startPayment(r, input.provider, siteOrigin(request), visitorIp(request));
    } catch (e) {
      await dropUnpaid(r);
      throw e;
    }
  } else {
    await app.onConfirmed?.(r);
    await sendConfirmation(r);
  }
  if (input.news === true) await subscribe(draft.customer.email, NEWS);
  return { code: r.code, key: r.token, url };
}
