import { redirect } from "next/navigation";

import { ActionForm } from "@/components/admin/action-form";
import { currentAdmin } from "@/server/auth";
import { getSettings } from "@/server/settings";

import { loginAction } from "../actions";

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin/");
  const { name } = await getSettings();
  return (
    <main className="adm-center" style={{ minHeight: "100dvh" }}>
      <div className="adm-card">
        <h1 style={{ marginBottom: 16 }}>Sign in to {name}</h1>
        <ActionForm action={loginAction} className="adm-form">
          <div>
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          <button className="adm-btn">Sign in</button>
        </ActionForm>
      </div>
    </main>
  );
}
