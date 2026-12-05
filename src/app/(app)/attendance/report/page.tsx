import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClassStudents, getClasses, getSections } from "@/lib/data";
import { currentMonthBD, fmtMonth, fmtNum } from "@/lib/format";
import { ClassSectionSelect } from "@/components/class-section-select";
import { PrintButton } from "@/components/ui";

const SHORT: Record<string, { bn: string; en: string; cls: string }> = {
  present: { bn: "উ", en: "P", cls: "text-emerald-600" },
  absent: { bn: "অ", en: "A", cls: "text-red-600 font-bold" },
  late: { bn: "দে", en: "L", cls: "text-amber-600" },
  leave: { bn: "ছু", en: "V", cls: "text-sky-600" },
};

export default async function AttendanceReportPage({
  searchParams,
}: {
  searchParams: Promise<{ class_id?: string; section_id?: string; month?: string }>;
}) {
  await requireUser();
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || null;
  const month = /^\d{4}-\d{2}$/.test(sp.month ?? "") ? sp.month! : currentMonthBD();
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const [classes, sections] = await Promise.all([getClasses(), getSections()]);
  const students = classId ? await getClassStudents(classId, sectionId) : [];
  const ids = students.map((s) => s.id as number);
  const recs = ids.length
    ? await db()`SELECT student_id, EXTRACT(DAY FROM date)::int AS d, status FROM attendance
        WHERE student_id = ANY(${ids}) AND to_char(date,'YYYY-MM') = ${month}`
    : [];
  const grid = new Map<string, string>();
  for (const r of recs) grid.set(`${r.student_id}-${r.d}`, r.status);
  const className = classes.find((c) => c.id === classId)?.name ?? "";
  const sectionName = sections.find((s) => s.id === sectionId)?.name ?? "";

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{t("attendanceReport")}</h1>
        {students.length > 0 && <PrintButton label={t("print")} />}
      </div>

      <form className="no-print card grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ClassSectionSelect
          classes={classes}
          sections={sections}
          defaultClassId={classId}
          defaultSectionId={sectionId}
          labels={{ class: t("class"), section: t("section"), select: t("selectClass"), all: t("all") }}
          required
        />
        <div>
          <label className="label">{t("month")}</label>
          <input type="month" name="month" defaultValue={month} className="input" />
        </div>
        <button className="btn-primary">{t("show")}</button>
      </form>

      {classId && (
        <div className="card print-area overflow-x-auto">
          <h2 className="mb-3 font-bold">
            {className}{sectionName ? ` (${sectionName})` : ""} — {fmtMonth(month, lang)}
          </h2>
          {students.length === 0 ? (
            <p className="text-slate-500">{t("noData")}</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-200 px-1.5 py-1 text-left">{t("roll")}</th>
                  <th className="border border-slate-200 px-1.5 py-1 text-left">{t("name")}</th>
                  {days.map((d) => (
                    <th key={d} className="border border-slate-200 px-1 py-1 text-center font-normal">{fmtNum(d, lang)}</th>
                  ))}
                  <th className="border border-slate-200 px-1.5 py-1">{t("present")}</th>
                  <th className="border border-slate-200 px-1.5 py-1">{t("absent")}</th>
                  <th className="border border-slate-200 px-1.5 py-1">%</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => {
                  let p = 0, a = 0, tot = 0;
                  const cells = days.map((d) => {
                    const st = grid.get(`${s.id}-${d}`);
                    if (st) {
                      tot++;
                      if (st === "present" || st === "late") p++;
                      if (st === "absent") a++;
                    }
                    return (
                      <td key={d} className={`border border-slate-200 px-1 py-1 text-center ${st ? SHORT[st].cls : ""}`}>
                        {st ? SHORT[st][lang] : ""}
                      </td>
                    );
                  });
                  return (
                    <tr key={s.id}>
                      <td className="border border-slate-200 px-1.5 py-1">{s.roll ?? "—"}</td>
                      <td className="whitespace-nowrap border border-slate-200 px-1.5 py-1">{s.name}</td>
                      {cells}
                      <td className="border border-slate-200 px-1.5 py-1 text-center font-semibold">{fmtNum(p, lang)}</td>
                      <td className="border border-slate-200 px-1.5 py-1 text-center font-semibold">{fmtNum(a, lang)}</td>
                      <td className="border border-slate-200 px-1.5 py-1 text-center">
                        {tot ? fmtNum(Math.round((p / tot) * 100), lang) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <p className="mt-3 text-xs text-slate-500">
            {Object.entries(SHORT).map(([k, v]) => `${v[lang]} = ${t(k as "present")}`).join("   ·   ")}
          </p>
        </div>
      )}
    </div>
  );
}
