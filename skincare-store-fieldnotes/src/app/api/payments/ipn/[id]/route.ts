import { finishPayment } from "@/server/payments";

/** SSLCommerz's own server calls this too, in case the customer closes the page before returning. */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const form = await request.formData().catch(() => null);
  const params: Record<string, string> = {};
  form?.forEach((v, k) => typeof v === "string" && (params[k] = v));
  // Only successes are acted on here: the customer's return settles the rest.
  if (params.val_id) await finishPayment((await ctx.params).id, { val_id: params.val_id });
  return new Response("ok");
}
