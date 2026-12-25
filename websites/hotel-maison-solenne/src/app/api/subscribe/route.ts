import { app } from "@/server/app";
import { getRow } from "@/server/catalog";
import { email, jsonRoute } from "@/server/http";
import { limit } from "@/server/limit";
import { NEWS, restockList, subscribe } from "@/server/subscribers";
import { UserError } from "@/server/types";

/** Newsletter, or a one-off alert when `item` is back in stock. */
export const POST = jsonRoute(async (body) => {
  await limit("subscribe", 8, 15 * 60_000);
  const address = email(body);
  if (typeof body.item === "string") {
    const found = await Promise.all(app.catalog.map((k) => getRow(k.kind, body.item as string)));
    if (!found.some(Boolean)) throw new UserError("That item isn't available any more.");
    await subscribe(address, restockList(body.item));
  } else {
    await subscribe(address, NEWS);
  }
  return { ok: true };
});
