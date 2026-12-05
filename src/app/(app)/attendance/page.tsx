import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClassStudents, getClasses, getSections } from "@/lib/data";
import { fmtDate, fmtNum, todayBD } from "@/lib/format";
import { saveAttendanceAction } from "@/app/actions/school";
import { ClassSectionSelect } from "@/components/class-section-select";
import { MarkAllPresent, SubmitButton } from "@/components/ui";

const STATUSES = [
  { key: "present", color: "peer-checked:bg-emerald-600" },
  { key: "absent", color: "peer-checked:bg-red-600" },
  { key: "late", color: "peer-checked:bg-amber-500" },
  { key: "leave", color: "peer-checked:bg-sky-600" },
] as const;

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ class_id?: string; section_id?: string; date?: string }>;
}) {
  await requireUser();
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(sp.date ?? "") ? sp.date! : todayBD();

  const [classes, sections] = await Promise.all([getClasses(), getSections()]);
  const students = classId ? await getClassStudents(classId, sectionId) : [];
  const ids = students.map((s) => s.id as number);
  const existing = ids.length
    ? await db()`SELECT student_id, status FROM attendance WHERE date = ${date} AND student_id = ANY(${ids})`
    : [];
  const statusMap = new Map(existing.map((r) => [r.student_id as number, r.status as string]));
  const counts = { present: 0, absent: 0, late: 0, leave: 0 } as Record<string, number>;
  statusMap.forEach((v) => (counts[v] = (counts[v] ?? 0) + 1));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{t("takeAttendance")}</h1>
        <Link href="/attendance/report" className="btn-secondary">📅 {t("attendanceReport")}</Link>
      </div>

      <form className="card grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ClassSectionSelect
          classes={classes}
          sections={sections}
          defaultClassId={classId}
          defaultSectionId={sectionId}
          labels={{ class: t("class"), section: t("section"), select: t("selectClass"), all: t("all") }}
          required
        />
        <div>
          <label className="label">{t("date")}</label>
          <input type="date" name="date" defaultValue={date} max={todayBD()} className="input" />
        </div>
        <button className="btn-primary">{t("loadStudents")}</button>
      </form>

      {classId && (
        <form action={saveAttendanceAction} className="card space-y-4">
          <input type="hidden" name="class_id" value={classId} />
          <input type="hidden" name="section_id" value={sectionId ?? ""} />
          <input type="hidden" name="date" value={date} />
          <input type="hidden" name="student_ids" value={ids.join(",")} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <b>{fmtDate(date, lang)}</b>
              {statusMap.size > 0 && (
                <span className="ml-3 text-slate-500">
                  {STATUSES.map((s) => `${t(s.key)}: ${fmtNum(counts[s.key] ?? 0, lang)}`).join(" · ")}
                </span>
              )}
            </div>
            {students.length > 0 && <MarkAllPresent label={t("markAllPresent")} />}
          </div>

          {students.length === 0 ? (
            <p className="py-6 text-center text-slate-500">{t("noData")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr><th>{t("roll")}</th><th>{t("name")}</th><th>{t("status")}</th></tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const cur = statusMap.get(s.id) ?? "present";
                    return (
                      <tr key={s.id}>
                        <td className="w-16">{s.roll ?? "—"}</td>
                        <td>
                          <div className="font-medium">{s.name}</div>
                          <div className="font-mono text-xs text-slate-400">{s.admission_no}</div>
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-1.5">
                            {STATUSES.map((st) => (
                              <label key={st.key} className="cursor-pointer">
                                <input
                                  type="radio"
                                  name={`s_${s.id}`}
                                  value={st.key}
                                  defaultChecked={cur === st.key}
                                  className="peer sr-only"
                                />
                                <span className={`inline-block rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 peer-checked:border-transparent peer-checked:text-white ${st.color}`}>
                                  {t(st.key)}
                                </span>
                              </label>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {students.length > 0 && <SubmitButton>💾 {t("saveAttendance")}</SubmitButton>}
        </form>
      )}
    </div>
  );
}
