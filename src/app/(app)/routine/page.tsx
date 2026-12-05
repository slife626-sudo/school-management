import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { DAYS } from "@/lib/routine";
import { getActiveTeachers, getClasses, getSections, getSubjects } from "@/lib/data";
import { saveRoutineAction } from "@/app/actions/extra";
import { ClassSectionSelect } from "@/components/class-section-select";
import { PrintButton, SubmitButton } from "@/components/ui";
import { PeriodsEditor } from "./periods-editor";

export default async function RoutinePage({
  searchParams,
}: {
  searchParams: Promise<{ class_id?: string; section_id?: string }>;
}) {
  const user = await requireUser();
  await ensureSchema();
  const { t } = await getI18n();
  const sp = await searchParams;
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || 0;
  const isAdmin = user.role === "admin";
  const sql = db();

  const [classes, sections, periods, teachers] = await Promise.all([
    getClasses(),
    getSections(),
    sql`SELECT id, name, start_time, end_time, sort_order FROM periods ORDER BY sort_order, start_time, id`,
    getActiveTeachers(),
  ]);
  const subjects = classId ? await getSubjects(classId) : [];
  const entries = classId
    ? await sql`SELECT r.day, r.period_id, r.subject_id, r.teacher_id, s.name AS subject_name, tc.name AS teacher_name
        FROM routine r LEFT JOIN subjects s ON s.id = r.subject_id LEFT JOIN teachers tc ON tc.id = r.teacher_id
        WHERE r.class_id = ${classId} AND r.section_id = ${sectionId}`
    : [];
  const cell = new Map(entries.map((e) => [`${e.day}-${e.period_id}`, e]));
  const className = classes.find((c) => c.id === classId)?.name ?? "";
  const sectionName = sections.find((s) => s.id === sectionId)?.name ?? "";
  const back = `/routine?class_id=${classId ?? ""}&section_id=${sectionId || ""}`;

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">🗓️ {t("routine")}</h1>
        <div className="flex gap-2">
          <Link href="/routine/teacher" className="btn-secondary">👩‍🏫 {t("teacherRoutine")}</Link>
          {classId && periods.length > 0 && <PrintButton label={t("print")} />}
        </div>
      </div>

      <form className="no-print card grid items-end gap-3 sm:grid-cols-3">
        <ClassSectionSelect
          classes={classes}
          sections={sections}
          defaultClassId={classId}
          defaultSectionId={sectionId || null}
          labels={{ class: t("class"), section: t("section"), select: t("selectClass"), all: t("wholeClass") }}
          required
        />
        <button className="btn-primary">{t("show")}</button>
      </form>

      {classId && periods.length === 0 && <div className="card text-sm text-amber-700">⚠️ {t("noPeriods")}</div>}

      {classId && periods.length > 0 && (
        <form action={saveRoutineAction} className="card print-area space-y-4 overflow-x-auto">
          <input type="hidden" name="class_id" value={classId} />
          <input type="hidden" name="section_id" value={sectionId} />
          <input type="hidden" name="period_ids" value={periods.map((p) => p.id).join(",")} />
          <h2 className="text-center text-lg font-bold">
            {t("routine")} — {className}{sectionName ? ` (${sectionName})` : ""}
          </h2>
          {isAdmin && subjects.length === 0 && <p className="no-print text-sm text-amber-700">⚠️ {t("noSubjects")}</p>}
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-2 py-2">{t("day")}</th>
                {periods.map((p) => (
                  <th key={p.id} className="min-w-32 border border-slate-300 px-2 py-2">
                    <div>{p.name}</div>
                    {(p.start_time || p.end_time) && (
                      <div className="font-normal text-slate-500">{p.start_time}–{p.end_time}</div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((d) => (
                <tr key={d.i}>
                  <td className="whitespace-nowrap border border-slate-300 bg-slate-50 px-2 py-2 font-semibold">{t(d.key)}</td>
                  {periods.map((p) => {
                    const e = cell.get(`${d.i}-${p.id}`);
                    return (
                      <td key={p.id} className="border border-slate-300 p-1 align-top">
                        {isAdmin ? (
                          <>
                            <div className="no-print space-y-1">
                              <select name={`s_${d.i}_${p.id}`} defaultValue={e?.subject_id ?? ""} className="input px-1.5 py-1 text-xs">
                                <option value="">— {t("subject")} —</option>
                                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                              </select>
                              <select name={`t_${d.i}_${p.id}`} defaultValue={e?.teacher_id ?? ""} className="input px-1.5 py-1 text-xs">
                                <option value="">— {t("teacher")} —</option>
                                {teachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.name}</option>)}
                              </select>
                            </div>
                            <div className="hidden text-center print:block">
                              <div className="font-semibold">{e?.subject_name ?? ""}</div>
                              <div className="text-slate-500">{e?.teacher_name ?? ""}</div>
                            </div>
                          </>
                        ) : (
                          <div className="text-center">
                            <div className="font-semibold">{e?.subject_name ?? ""}</div>
                            <div className="text-slate-500">{e?.teacher_name ?? ""}</div>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {isAdmin && (
            <div className="no-print">
              <SubmitButton>💾 {t("saveRoutine")}</SubmitButton>
            </div>
          )}
        </form>
      )}

      {isAdmin && <PeriodsEditor t={t} periods={periods} back={back} />}
    </div>
  );
}
