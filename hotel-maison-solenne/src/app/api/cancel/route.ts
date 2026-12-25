import { app } from "@/server/app";
import { jsonRoute } from "@/server/http";
import { limit } from "@/server/limit";
import { notifyBusiness, recordLines } from "@/server/mail";
import { cancelRecord, getRecord, getRecordForVisitor } from "@/server/records";
import { UserError } from "@/server/types";
import { viewOf } from "@/server/views";

export const POST = jsonRoute(async (body) => {
  await limit("cancel", 10, 15 * 60_000);
  const r = await getRecordForVisitor(String(body.code ?? ""), String(body.key ?? ""));
  if (!r) throw new UserError("We couldn't find that.");
  if (r.released || !(await app.canCancel(r))) throw new UserError("This can't be cancelled online any more. Please contact us.");
  const done = await cancelRecord(r);
  const after = (await getRecord(r.id))!;
  if (done) {
    await notifyBusiness(`${r.code} was cancelled`, `${r.name} cancelled ${r.code} on the website.${r.payment_status === "paid" ? " It was paid, so check what needs to be refunded." : ""}`, recordLines(after), r.email);
  }
  return { record: await viewOf(after) };
});
