import { visitorIp } from "@/server/checkout";
import { jsonRoute, siteOrigin } from "@/server/http";
import { limit } from "@/server/limit";
import { startPayment } from "@/server/payments";
import { getRecordForVisitor } from "@/server/records";
import { UserError } from "@/server/types";

/** Another try at paying for something that's still on hold. */
export const POST = jsonRoute(async (body, request) => {
  await limit("pay", 20, 10 * 60_000);
  const r = await getRecordForVisitor(String(body.code ?? ""), String(body.key ?? ""));
  if (!r) throw new UserError("We couldn't find that. Please start again.");
  return { url: await startPayment(r, body.provider, siteOrigin(request), visitorIp(request)) };
});
