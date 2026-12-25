/** Housekeeping while the server runs: frees unpaid holds and does the site's own timed work. */
export async function register() {
  // Vercel has no always-on server; there the same work is done as visitors arrive.
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.VERCEL) return;
  const { tick } = await import("./server/tick");
  setInterval(tick, 60_000).unref();
}
