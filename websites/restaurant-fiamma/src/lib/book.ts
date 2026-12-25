import { post } from "./api";
import { useRefs, type Ref } from "./store";

const PREFIX = { table: "RSV", order: "FM", ticket: "EVT", gift: "GFT" };

/** Sends a booking or order to the server, remembers its private key, then opens the payment or the confirmation. */
export async function book(kind: keyof typeof PREFIX, input: Record<string, unknown>) {
  const { paying, setPaying, remember } = useRefs.getState();
  // A second try takes the place of the unpaid first one, so it doesn't hold two seats.
  const replaces = paying?.code.startsWith(`${PREFIX[kind]}-`) ? paying : undefined;
  const res = await post<Ref & { url: string }>("checkout", { ...input, kind, replaces });
  remember(res);
  if (kind !== "table") setPaying({ code: res.code, key: res.key });
  window.location.assign(res.url);
}
