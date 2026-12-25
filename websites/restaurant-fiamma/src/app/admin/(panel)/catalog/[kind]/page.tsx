import Link from "next/link";
import { notFound } from "next/navigation";

import { Head, Tag } from "@/components/admin/parts";
import { requireAdmin } from "@/server/auth";
import { catalogKind, listCatalog } from "@/server/catalog";
import { money, toMinor } from "@/server/money";

export default async function Catalog({ params }: { params: Promise<{ kind: string }> }) {
  await requireAdmin();
  const k = catalogKind((await params).kind);
  if (!k) notFound();
  const rows = await listCatalog(k.kind, true);
  const read = (data: Record<string, unknown>, path: string) => path.split(".").reduce<unknown>((v, p) => (v as Record<string, unknown> | undefined)?.[p], data);
  return (
    <>
      <Head title={k.label} note={k.blank ? undefined : "These are part of the site's design, so you can edit or hide them but not add new ones."}>
        {k.blank && <Link className="adm-btn" href={`/admin/catalog/${k.kind}/new/`}>Add {k.singular.toLowerCase()}</Link>}
      </Head>
      <div className="adm-table">
        <table>
          <thead><tr><th>Name</th>{k.columns.map((c) => <th key={c.key} className={c.key === "label" ? "" : "num"}>{c.label}</th>)}<th>On the site</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/admin/catalog/${k.kind}/${r.id}/`}>{String(r.data[k.titleKey])}</Link></td>
                {k.columns.map((c) => {
                  const v = read(r.data, c.key);
                  return <td key={c.key} className={c.key === "label" ? "" : "num"}>{v === undefined || v === null ? "–" : c.cents ? money(Number(v)) : c.money ? money(toMinor(Number(v))) : String(v)}</td>;
                })}
                <td>{r.active ? "Yes" : <Tag>hidden</Tag>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
