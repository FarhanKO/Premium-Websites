import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionForm } from "@/components/admin/action-form";
import { ImageField } from "@/components/admin/image-field";
import { Head } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { catalogKind, formValue, getRow } from "@/server/catalog";
import type { Field, Item } from "@/server/types";

import { saveItemAction } from "../../../../actions";

export default async function EditItem({ params, searchParams }: { params: Promise<{ kind: string; id: string }>; searchParams: Promise<Record<string, unknown>> }) {
  await requireAdmin();
  const { kind, id } = await params;
  const k = catalogKind(kind);
  if (!k) notFound();
  const row = await getRow(kind, decodeURIComponent(id));
  const adding = !row && id === "new" && k.blank;
  if (!row && !adding) notFound();
  const item = row?.data ?? k.blank!();
  return (
    <>
      <Head title={row ? String(item[k.titleKey]) : `Add ${k.singular.toLowerCase()}`} note={(await searchParams).new ? "Added. It's live on the site." : undefined}>
        <Link href={`/admin/catalog/${kind}/`}>Back to {k.label.toLowerCase()}</Link>
      </Head>
      <div className="adm-card">
        <ActionForm action={saveItemAction} className="adm-form">
          <input type="hidden" name="_kind" value={kind} />
          <input type="hidden" name="_id" value={row?.id ?? ""} />
          {k.fields.map((f) => <FieldInput key={f.name} f={f} item={item} locked={Boolean(row) && f.name === k.idKey} />)}
          <label className="adm-check">
            <input type="checkbox" name="_active" defaultChecked={row ? Boolean(row.active) : true} /> Show on the site
          </label>
          <div><button className="adm-btn">{row ? "Save" : `Add ${k.singular.toLowerCase()}`}</button></div>
        </ActionForm>
      </div>
    </>
  );
}

function FieldInput({ f, item, locked }: { f: Field; item: Item; locked: boolean }) {
  const value = formValue(f, item);
  const id = `f-${f.name}`;
  const help = f.type === "rows" ? `One per line: ${f.columns!.map((c) => c.label.toLowerCase() + (c.optional ? " (optional)" : "")).join(" | ")}.${f.help ? ` ${f.help}` : ""}` : f.help;
  const hint = help && <small id={`${id}-help`}>{help}</small>;
  const common = { id, name: f.name, "aria-describedby": help ? `${id}-help` : undefined, required: f.required };

  if (f.type === "checkbox")
    return (
      <div>
        <label className="adm-check"><input type="checkbox" name={f.name} defaultChecked={value as boolean} /> {f.label}</label>
        {hint}
      </div>
    );
  if (f.type === "multi")
    return (
      <fieldset>
        <legend>{f.label}</legend>
        <div className="adm-checks">
          {f.options!.map((o) => (
            <label key={o.value} className="adm-check"><input type="checkbox" name={f.name} value={o.value} defaultChecked={(value as string[]).includes(o.value)} /> {o.label}</label>
          ))}
        </div>
        {hint}
      </fieldset>
    );
  if (f.type === "images")
    return (
      <fieldset>
        <legend>{f.label}</legend>
        <ImageField name={f.name} initial={value as string[]} />
        {hint}
      </fieldset>
    );
  return (
    <div>
      <label htmlFor={id}>{f.label}</label>
      {f.type === "select" ? (
        <select {...common} defaultValue={value as string}>
          {(!f.required || !value) && <option value="">{f.required ? "Choose one" : "None"}</option>}
          {f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : f.type === "text" || f.type === "number" ? (
        <input {...common} type={f.type} step={f.type === "number" ? "any" : undefined} min={f.min ?? (f.type === "number" ? 0 : undefined)} max={f.max} defaultValue={value as string} readOnly={locked} />
      ) : (
        <textarea {...common} rows={f.type === "textarea" ? 5 : 4} defaultValue={value as string} />
      )}
      {hint}
    </div>
  );
}
