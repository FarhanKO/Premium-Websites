import { NextResponse } from "next/server";

import { app } from "@/server/app";
import { siteOrigin } from "@/server/http";
import { finishSimulated } from "@/server/payments";
import { UserError } from "@/server/types";

/** The buttons on the test payment page. It only knows payments made in simulator mode. */
export async function POST(request: Request) {
  const form = await request.formData();
  let path = "/";
  try {
    const r = await finishSimulated(String(form.get("id")), String(form.get("result")));
    if (r) path = app.resultPath(r);
  } catch (e) {
    if (!(e instanceof UserError)) throw e;
  }
  return NextResponse.redirect(`${siteOrigin(request)}${path}`, 303);
}
