import { findGiftCard } from "@/server/gifts";
import { jsonRoute, text } from "@/server/http";
import { limit } from "@/server/limit";
import { UserError } from "@/server/types";

export const POST = jsonRoute(async (body) => {
  // Slow on purpose: a gift code is as good as cash.
  await limit("gift", 10, 15 * 60_000);
  const card = await findGiftCard(text(body, "code", { label: "Gift card code", min: 1, max: 20 }));
  if (!card) throw new UserError("We couldn't find that code. Check for typos, or call us.", "gift");
  return { balance: card.balance / 100, label: card.label };
});
