import { app } from "@/server/app";
import { getItem } from "@/server/catalog";
import { int, jsonRoute, text } from "@/server/http";
import { limit } from "@/server/limit";
import { addReview } from "@/server/reviews";
import { UserError } from "@/server/types";

/** Stores a review. It's shown on the site once an admin publishes it. */
export const POST = jsonRoute(async (body) => {
  await limit("review", 5, 60 * 60_000);
  const itemId = app.reviews === "site" ? "site" : text(body, "item", { min: 1, max: 80 });
  if (!app.reviews || (app.reviews !== "site" && !(await getItem(app.reviews.kind, itemId)))) throw new UserError("That can't be reviewed.");
  await addReview({
    itemId,
    author: text(body, "author", { label: "Name", min: 1, max: 60 }),
    rating: int(body, "rating", 1, 5, "Rating"),
    title: text(body, "title", { label: "Headline", min: 3, max: 100 }),
    body: text(body, "body", { label: "Review", min: 20, max: 1500 }),
    detail: text(body, "detail", { max: 60 }),
    orderCode: text(body, "order", { label: "Reference", max: 20 }),
  });
  return { ok: true };
});
