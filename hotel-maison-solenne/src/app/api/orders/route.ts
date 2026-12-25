import { jsonRoute } from "@/server/http";
import { getRecordForVisitor } from "@/server/records";
import type { Item } from "@/server/types";
import { viewOf } from "@/server/views";

/** The orders and bookings this browser holds the private keys for. */
export const POST = jsonRoute(async (body) => {
  const refs = Array.isArray(body.refs) ? (body.refs as Item[]).slice(0, 30) : [];
  const found = await Promise.all(refs.map((x) => getRecordForVisitor(String(x?.code ?? ""), String(x?.key ?? ""))));
  return { records: await Promise.all(found.filter((r) => r !== null).map((r) => viewOf(r))) };
});
