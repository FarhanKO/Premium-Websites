import { NextResponse } from "next/server";

import { currentAdmin } from "@/server/auth";
import { MAX_UPLOAD, saveUpload } from "@/server/media";
import { UserError } from "@/server/types";

export async function POST(request: Request) {
  if (!(await currentAdmin())) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))) return NextResponse.json({ error: "Request blocked." }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD + 10_000) return NextResponse.json({ error: "Photos can be up to 8 MB." }, { status: 413 });
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a photo." }, { status: 422 });
  try {
    return NextResponse.json({ url: await saveUpload(file) });
  } catch (e) {
    if (e instanceof UserError) return NextResponse.json({ error: e.message }, { status: 422 });
    console.error(e);
    return NextResponse.json({ error: "The photo couldn't be saved." }, { status: 500 });
  }
}
