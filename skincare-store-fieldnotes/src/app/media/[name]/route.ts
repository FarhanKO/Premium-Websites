import { readUpload } from "@/server/media";

/** Photos uploaded in the admin. */
export async function GET(_: Request, ctx: { params: Promise<{ name: string }> }) {
  const file = await readUpload((await ctx.params).name);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.bytes), { headers: { "Content-Type": file.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
