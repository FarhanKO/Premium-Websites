// Creates an admin login, or resets its password: npm run admin -- you@example.com
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { stdin, stdout } from "node:process";
import { createClient } from "@libsql/client";

for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
  console.error("Usage: npm run admin -- you@example.com");
  process.exit(1);
}

function ask(question) {
  stdout.write(question);
  if (!stdin.isTTY) {
    return new Promise((done) => {
      let all = "";
      stdin.setEncoding("utf8").on("data", (d) => (all += d)).on("end", () => done(all.split(/\r?\n/)[0]));
    });
  }
  return new Promise((done) => {
    let value = "";
    stdin.setRawMode(true).resume().setEncoding("utf8");
    const onKey = (chunk) => {
      for (const c of chunk) {
        if (c === "\u0003") process.exit(1);
        if (c === "\r" || c === "\n") {
          stdin.setRawMode(false).pause().off("data", onKey);
          stdout.write("\n");
          return done(value);
        }
        value = c === "\u007f" || c === "\b" ? value.slice(0, -1) : value + c;
      }
    };
    stdin.on("data", onKey);
  });
}

const password = await ask("Choose a password (12+ characters, nothing is shown as you type): ");
if (password.length < 12) {
  console.error("\nPlease use at least 12 characters.");
  process.exit(1);
}

const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || `file:${resolve("data", "app.db").replace(/\\/g, "/")}`;
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined });
const table = await db.execute("select 1 from sqlite_master where name = 'admins'");
if (!table.rows.length) {
  console.error("\nStart the site once first (npm run dev) so the database is created.");
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
const hash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
await db.execute({ sql: "insert into admins (id, email, password, created_at) values (?, ?, ?, ?) on conflict (email) do update set password = excluded.password", args: [randomUUID(), email, hash, Date.now()] });
await db.execute({ sql: "delete from sessions where admin_id = (select id from admins where email = ?)", args: [email] });
console.log(`\nDone. Sign in at /admin with ${email}.`);
