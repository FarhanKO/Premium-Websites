/** Housekeeping while the server runs: frees unpaid holds and does the site's own timed work. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { tick } = await import("./server/tick");
  setInterval(tick, 60_000).unref();
}
