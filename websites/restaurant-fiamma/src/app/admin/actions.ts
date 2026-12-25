"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { app } from "@/server/app";
import { requireAdmin, signIn, signOut } from "@/server/auth";
import { catalogKind, freeId, getRow, readItem, saveItem } from "@/server/catalog";
import { run } from "@/server/db";
import { getRecord, markRefunded, setStatus } from "@/server/records";
import { getSettings, saveSettings, settingFields } from "@/server/settings";
import { UserError } from "@/server/types";

export type Result = { ok?: string; error?: string } | null;

/** Every action that changes data goes through here: sign-in first, then readable errors. */
async function guarded(work: () => Promise<string>): Promise<Result> {
  await requireAdmin();
  try {
    const ok = await work();
    // Redraws the page with what was just saved.
    revalidatePath("/admin", "layout");
    return { ok };
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    // redirect() works by throwing; let it through.
    if (typeof e === "object" && e !== null && "digest" in e) throw e;
    console.error(e);
    return { error: "That didn't save. Please try again." };
  }
}

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function loginAction(_: Result, form: FormData): Promise<Result> {
  try {
    await signIn(str(form, "email"), String(form.get("password") ?? ""));
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    throw e;
  }
  redirect("/admin/");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login/");
}

export async function saveItemAction(_: Result, form: FormData) {
  return guarded(async () => {
    const k = catalogKind(str(form, "_kind"));
    if (!k) throw new UserError("That list doesn't exist.");
    const active = form.get("_active") === "on";
    let id = str(form, "_id");
    if (id) {
      const row = await getRow(k.kind, id);
      if (!row) throw new UserError("That item no longer exists.");
      const item = readItem(k, form, row.data);
      item[k.idKey] = id;
      await saveItem(k, id, item, active);
      return "Saved. It's live on the site.";
    }
    if (!k.blank) throw new UserError("New items can't be added here.");
    const item = readItem(k, form, k.blank());
    if (k.idKey === k.titleKey) {
      // The id is something people type, like a discount code.
      id = String(item[k.idKey]).toUpperCase();
      if (!/^[A-Z0-9-]{3,20}$/.test(id)) throw new UserError("Use 3 to 20 letters, numbers or dashes for the code.");
      if (await getRow(k.kind, id)) throw new UserError("That code already exists.");
    } else {
      id = await freeId(k.kind, String(item[k.titleKey]));
    }
    item[k.idKey] = id;
    await saveItem(k, id, item, active);
    redirect(`/admin/catalog/${k.kind}/${id}/?new=1`);
  });
}

export async function recordStatusAction(_: Result, form: FormData) {
  return guarded(async () => {
    const r = await getRecord(str(form, "id"));
    if (!r) throw new UserError("That no longer exists.");
    const status = str(form, "status");
    if (!(await setStatus(r, status))) throw new UserError("It was already cancelled or expired.");
    return `Now marked as ${status}.`;
  });
}

export async function refundAction(_: Result, form: FormData) {
  return guarded(async () => {
    const r = await getRecord(str(form, "id"));
    if (!r) throw new UserError("That no longer exists.");
    await markRefunded(r);
    return "Marked as refunded.";
  });
}

export async function messageAction(_: Result, form: FormData) {
  return guarded(async () => {
    const status = str(form, "status") === "done" ? "done" : "new";
    await run("update messages set status = ? where id = ?", [status, str(form, "id")]);
    return "Saved.";
  });
}

export async function reviewAction(_: Result, form: FormData) {
  return guarded(async () => {
    const status = str(form, "status");
    if (!["published", "rejected"].includes(status)) throw new UserError("Choose publish or reject.");
    await run("update reviews set status = ? where id = ?", [status, str(form, "id")]);
    return "Saved.";
  });
}

export async function settingsAction(_: Result, form: FormData) {
  return guarded(async () => {
    const next: Record<string, string> = {};
    const current = await getSettings();
    for (const f of settingFields) {
      const v = str(form, f.key).replace(/\r\n/g, "\n").slice(0, 2000);
      if (f.type === "number" && (!v || !(Number(v) >= 0))) throw new UserError(`${f.label} must be a number, 0 or more.`);
      if (f.pattern && !f.pattern.test.test(v)) throw new UserError(`${f.label}: ${f.pattern.message}`);
      if (f.type === "timezone") {
        try {
          new Intl.DateTimeFormat("en", { timeZone: v || "?" });
        } catch {
          throw new UserError(`${f.label}: use a name like Asia/Dhaka or Europe/Paris.`);
        }
      }
      if (f.key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) throw new UserError("Enter a valid email address.");
      if (f.key === "name" && !v) throw new UserError("The name can't be empty.");
      if (/link$/i.test(f.label) && v && !/^https:\/\//.test(v)) throw new UserError(`${f.label} must start with https://`);
      if (v !== current[f.key]) next[f.key] = v;
    }
    await saveSettings(next);
    return "Saved. It's live on the site.";
  });
}

export async function policyAction(_: Result, form: FormData) {
  return guarded(async () => {
    const p = app.policies.find((x) => x.key === str(form, "key"));
    const body = str(form, "body").replace(/\r\n/g, "\n");
    if (!p || body.length < 40) throw new UserError("The page needs some text.");
    await saveSettings({ [`policy_${p.key}`]: body.slice(0, 30_000) });
    return "Saved. The draft notice is gone from the page.";
  });
}
