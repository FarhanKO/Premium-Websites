// Starts the built site for the browser tests on a throwaway database.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

const port = process.argv[2] ?? "4324";
mkdirSync("data", { recursive: true });
for (const end of ["", "-wal", "-shm"]) rmSync(`data/test.db${end}`, { force: true });

const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], {
  stdio: "inherit",
  // Empty keys: tests always use the simulator and never send real email.
  env: {
    ...process.env, SITE_URL: `http://localhost:${port}`, DATABASE_URL: "file:data/test.db", PAYMENT_SIMULATOR: "on", SMTP_URL: "", MAIL_FROM: "",
    PAYPAL_CLIENT_ID: "", SSLCOMMERZ_STORE_ID: "", BKASH_APP_KEY: "", NAGAD_MERCHANT_ID: "",
  },
});
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => child.kill());
child.on("exit", (code) => process.exit(code ?? 0));
