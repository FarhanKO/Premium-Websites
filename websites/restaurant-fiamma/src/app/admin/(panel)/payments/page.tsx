import { Head, Tag } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { providers, simulatorAllowed } from "@/server/payments";

const KEYS: Record<string, string> = {
  card: "SSLCOMMERZ_STORE_ID, SSLCOMMERZ_STORE_PASSWORD",
  sslcommerz: "SSLCOMMERZ_STORE_ID, SSLCOMMERZ_STORE_PASSWORD",
  paypal: "PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET",
  bkash: "BKASH_APP_KEY, BKASH_APP_SECRET, BKASH_USERNAME, BKASH_PASSWORD",
  nagad: "NAGAD_MERCHANT_ID, NAGAD_PG_PUBLIC_KEY, NAGAD_MERCHANT_PRIVATE_KEY",
};

export default async function Payments() {
  await requireAdmin();
  return (
    <>
      <Head title="Payments" note="Sandbox only. This site talks to the providers' test systems, so live keys won't work and no real money moves." />
      <div className="adm-table">
        <table>
          <thead><tr><th>Method</th><th>Now</th><th>Keys it needs in the environment file</th></tr></thead>
          <tbody>
            {providers.map((p) => (
              <tr key={p.id}>
                <td>{p.label}</td>
                <td><Tag>{p.configured() ? "connected" : simulatorAllowed() ? "simulator" : "off"}</Tag></td>
                <td className="soft">{KEYS[p.id]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="soft">“Simulator” means there are no keys yet, so customers see a built-in test page where a payment can be approved, declined or cancelled.</p>
    </>
  );
}
