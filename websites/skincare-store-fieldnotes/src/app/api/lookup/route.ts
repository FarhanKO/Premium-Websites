import { email, jsonRoute, text } from "@/server/http";
import { limit } from "@/server/limit";
import { getRecordByCode } from "@/server/records";
import { UserError } from "@/server/types";
import { viewOf } from "@/server/views";

/** Finds an order or booking from its reference and the email it was made with. */
export const POST = jsonRoute(async (body) => {
  await limit("lookup", 10, 15 * 60_000);
  const address = email(body);
  const r = await getRecordByCode(text(body, "code", { label: "Reference", min: 4, max: 20 }));
  if (!r || r.email !== address) throw new UserError("We couldn't find anything with that reference and email.");
  return { record: await viewOf(r) };
});
