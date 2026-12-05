import Link from "next/link";
import { db, num } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { money } from "@/lib/format";
import { mediaUrl } from "@/lib/media";

export default async function TeachersPage() {
  await requireAdmin();
  await ensureSchema();
  const { lang, t } = await getI18n();
  const rows = await db()`SELECT t.*, (SELECT count(*)::int FROM users u WHERE u.teacher_id = t.id) AS has_login
    FROM teachers t ORDER BY t.status, t.name`;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{t("teachers")}</h1>
        <Link href="/teachers/new" className="btn-primary">➕ {t("newTeacher")}</Link>
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>{t("name")}</th><th>{t("designation")}</th><th>{t("specialSubject")}</th>
              <th>{t("phone")}</th><th className="text-right">{t("salary")}</th><th>{t("status")}</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-slate-500">{t("noData")}</td></tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-medium">
                  <div className="flex items-center gap-2">
                  {r.photo_id ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mediaUrl(r.photo_id)} alt="" className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs">👤</span>
                  )}
                  {r.name}
                  {r.show_public && <span title={t("showOnWebsite")}>🌐</span>}
                  {r.has_login > 0 && <span className="badge bg-brand-50 text-brand-700">{t("login")}</span>}
                  </div>
                </td>
                <td>{r.designation || "—"}</td>
                <td>{r.subject || "—"}</td>
                <td>{r.phone || "—"}</td>
                <td className="text-right">{money(num(r.salary), lang)}</td>
                <td>
                  <span className={`badge ${r.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                    {r.status === "active" ? t("active") : t("inactive")}
                  </span>
                </td>
                <td className="text-right"><Link href={`/teachers/${r.id}`} className="btn-secondary btn-sm">{t("edit")}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
