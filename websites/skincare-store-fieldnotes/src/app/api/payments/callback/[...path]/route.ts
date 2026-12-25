import { NextResponse } from "next/server";

import { app } from "@/server/app";
import { siteOrigin } from "@/server/http";
import { finishPayment } from "@/server/payments";

export const dynamic = "force-dynamic";

/**
 * Where a gateway sends the customer back to: /callback/<payment>/ or
 * /callback/<payment>/cancel/. What it says is only a hint; finishPayment asks
 * the gateway itself before anything is marked as paid.
 */
async function handle(request: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const [id, result] = (await ctx.params).path;
  const params: Record<string, string> = Object.fromEntries(new URL(request.url).searchParams);
  if (request.method === "POST") {
    const form = await request.formData().catch(() => null);
    form?.forEach((v, k) => typeof v === "string" && (params[k] = v));
  }
  if (result) params.result = result;
  const r = await finishPayment(id, params);
  return NextResponse.redirect(`${siteOrigin(request)}${r ? app.resultPath(r) : "/"}`, 303);
}

export { handle as GET, handle as POST };
