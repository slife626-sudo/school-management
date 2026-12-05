import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClasses, getSections } from "@/lib/data";
import { fmtNum } from "@/lib/format";
import { ClassSectionSelect } from "@/components/class-section-select";

const PER_PAGE = 50;

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; class_id?: string; section_id?: string; status?: string; page?: string }>;
}) {
  const user = await requireUser();
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || null;
  const status = sp.status === "inactive" ? "inactive" : sp.status === "all" ? "all" : "active";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const like = `%${q}%`;

  const sql = db();
  const [classes, sections, rows] = await Promise.all([
    getClasses(),
    getSections(),
    sql`SELECT s.id, s.admission_no, s.name, s.roll, s.father_name, s.phone, s.status,
          c.name AS class_name, sec.name AS section_name, count(*) OVER()::int AS total
        FROM students s
        LEFT JOIN classes c ON c.id = s.class_id
        LEFT JOIN sections sec ON sec.id = s.section_id
        WHERE (${q}::text = '' OR s.name ILIKE ${like} OR s.admission_no ILIKE ${like} OR s.phone ILIKE ${like})
          AND (${classId}::int IS NULL OR s.class_id = ${classId})
          AND (${sectionId}::int IS NULL OR s.section_id = ${sectionId})
          AND (${status}::text = 'all' OR s.status = ${status})
        ORDER BY c.sort_order NULLS LAST, sec.name NULLS LAST, s.roll NULLS LAST, s.name
        LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
  ]);
  const total = rows[0]?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const qs = (p: number) =>
    `?q=${encodeURIComponent(q)}&class_id=${classId ?? ""}&section_id=${sectionId ?? ""}&status=${status}&page=${p}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">
          {t("students")} <span className="text-base font-normal text-slate-500">({fmtNum(total, lang)})</span>
        </h1>
        {user.role === "admin" && (
          <Link href="/students/new" className="btn-primary">➕ {t("newStudent")}</Link>
        )}
      </div>

      <form className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input name="q" defaultValue={q} placeholder={t("searchStudent")} className="input lg:col-span-2" />
        <ClassSectionSelect
          classes={classes}
          sections={sections}
          defaultClassId={classId}
          defaultSectionId={sectionId}
          labels={{ class: t("class"), section: t("section"), select: t("select"), all: t("all") }}
          allowAll
          compact
        />
        <div className="flex gap-2">
          <select name="status" defaultValue={status} className="input">
            <option value="active">{t("active")}</option>
            <option value="inactive">{t("inactive")}</option>
            <option value="all">{t("all")}</option>
          </select>
          <button className="btn-primary">{t("search")}</button>
        </div>
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>{t("admissionNo")}</th>
              <th>{t("name")}</th>
              <th>{t("class")}</th>
              <th>{t("roll")}</th>
              <th>{t("fatherName")}</th>
              <th>{t("phone")}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-slate-500">{t("noData")}</td></tr>
            )}
            {rows.map((s) => (
              <tr key={s.id}>
                <td className="font-mono text-xs">{s.admission_no}</td>
                <td>
                  <Link href={`/students/${s.id}`} className="link">{s.name}</Link>
                  {s.status === "inactive" && <span className="badge ml-2 bg-slate-200 text-slate-600">{t("inactive")}</span>}
                </td>
                <td>{s.class_name ?? "—"}{s.section_name ? ` (${s.section_name})` : ""}</td>
                <td>{s.roll ?? "—"}</td>
                <td>{s.father_name || "—"}</td>
                <td>{s.phone || "—"}</td>
                <td className="whitespace-nowrap text-right">
                  <Link href={`/students/${s.id}`} className="btn-secondary btn-sm">{t("view")}</Link>
                  {user.role === "admin" && (
                    <Link href={`/students/${s.id}/edit`} className="btn-secondary btn-sm ml-1">{t("edit")}</Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 text-sm">
          {page > 1 && <Link href={qs(page - 1)} className="btn-secondary btn-sm">←</Link>}
          <span>{fmtNum(page, lang)} / {fmtNum(pages, lang)}</span>
          {page < pages && <Link href={qs(page + 1)} className="btn-secondary btn-sm">→</Link>}
        </div>
      )}
    </div>
  );
}
