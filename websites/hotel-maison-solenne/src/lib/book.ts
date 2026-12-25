import { post } from "./api";
import { useRefs, type Ref } from "./store";

/** Sends a booking to the server, remembers its private key, then opens the payment or the confirmation. */
export async function book(kind: "stay" | "table" | "spa", input: Record<string, unknown>) {
  const { paying, setPaying, remember } = useRefs.getState();
  // A second try takes the place of the unpaid first one, so it doesn't hold two rooms.
  const res = await post<Ref & { url: string }>("checkout", { ...input, kind, replaces: kind === "stay" && paying ? paying : undefined });
  remember(res);
  if (kind === "stay") setPaying({ code: res.code, key: res.key });
  window.location.assign(res.url);
}
