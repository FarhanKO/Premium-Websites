import { ActionForm } from "@/components/admin/action-form";
import { Head, Tag } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { getSettings, settingFields } from "@/server/settings";

import { settingsAction } from "../../actions";

export default async function SettingsPage() {
  await requireAdmin();
  const s = await getSettings();
  const groups = [...new Set(settingFields.map((f) => f.group))];
  return (
    <>
      <Head title="Business details" note="Shown across the site, in emails and in the policies. Anything tagged “sample” is made up and needs your real details." />
      <ActionForm action={settingsAction}>
        {groups.map((g) => (
          <section key={g} className="adm-card adm-form">
            <h2 style={{ margin: 0 }}>{g}</h2>
            {settingFields.filter((f) => f.group === g).map((f) => (
              <div key={f.key}>
                <label htmlFor={f.key}>{f.label} {f.sample && s[f.key] === f.value && <Tag>sample</Tag>}</label>
                {f.type === "textarea" ? <textarea id={f.key} name={f.key} defaultValue={s[f.key]} rows={4} /> : <input id={f.key} name={f.key} type={f.type === "number" ? "number" : "text"} step="any" min={f.type === "number" ? 0 : undefined} defaultValue={s[f.key]} />}
                {f.help && <small>{f.help}</small>}
              </div>
            ))}
          </section>
        ))}
        <button className="adm-btn">Save</button>
      </ActionForm>
    </>
  );
}
