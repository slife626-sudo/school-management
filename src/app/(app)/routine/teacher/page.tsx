import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { DAYS } from "@/lib/routine";
import { getActiveTeachers } from "@/lib/data";
import { PrintButton } from "@/components/ui";

export default async function TeacherRoutinePage({ searchParams }: { searchParams: Promise<{ teacher_id?: string }> }) {
  const user = await requireUser();
  await ensureSchema();
  const { t } = await getI18n();
  const sp = await searchParams;
  const teacherId = parseInt(sp.teacher_id ?? "", 10) || user.teacherId || null;
  const sql = db();

  const [teachers, periods] = await Promise.all([
    getActiveTeachers(),
    sql`SELECT id, name, start_time, end_time FROM periods ORDER BY sort_order, start_time, id`,
  ]);
  const entries = teacherId
    ? await sql`SELECT r.day, r.period_id, c.name AS class_name, sec.name AS section_name, s.name AS subject_name
        FROM routine r JOIN classes c ON c.id = r.class_id
        LEFT JOIN sections sec ON sec.id = r.section_id
        LEFT JOIN subjects s ON s.id = r.subject_id
        WHERE r.teacher_id = ${teacherId}`
    : [];
  const cell = new Map<string, typeof entries>();
  for (const e of entries) {
    const k = `${e.day}-${e.period_id}`;
    cell.set(k, [...(cell.get(k) ?? []), e]);
  }
  const teacherName = teachers.find((x) => x.id === teacherId)?.name ?? "";

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">👩‍🏫 {t("teacherRoutine")}</h1>
        <div className="flex gap-2">
          <Link href="/routine" className="btn-secondary">← {t("routine")}</Link>
          {teacherId && <PrintButton label={t("print")} />}
        </div>
      </div>

      <form className="no-print card flex flex-wrap items-end gap-3">
        <div className="min-w-60">
          <label className="label">{t("teacher")}</label>
          <select name="teacher_id" defaultValue={teacherId ?? ""} className="input">
            <option value="">{t("selectTeacher")}</option>
            {teachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.name}</option>)}
          </select>
        </div>
        <button className="btn-primary">{t("show")}</button>
      </form>

      {teacherId && (
        <div className="card print-area overflow-x-auto">
          <h2 className="mb-3 text-center text-lg font-bold">{t("teacherRoutine")} — {teacherName}</h2>
          {periods.length === 0 ? (
            <p className="text-sm text-slate-500">{t("noData")}</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-2 py-2">{t("day")}</th>
                  {periods.map((p) => (
                    <th key={p.id} className="border border-slate-300 px-2 py-2">
                      <div>{p.name}</div>
                      {(p.start_time || p.end_time) && <div className="font-normal text-slate-500">{p.start_time}–{p.end_time}</div>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DAYS.map((d) => (
                  <tr key={d.i}>
                    <td className="whitespace-nowrap border border-slate-300 bg-slate-50 px-2 py-2 font-semibold">{t(d.key)}</td>
                    {periods.map((p) => {
                      const list = cell.get(`${d.i}-${p.id}`) ?? [];
                      return (
                        <td key={p.id} className={`border border-slate-300 px-2 py-2 text-center ${list.length > 1 ? "bg-red-50" : ""}`}>
                          {list.map((e, i) => (
                            <div key={i}>
                              <div className="font-semibold">{e.class_name}{e.section_name ? ` (${e.section_name})` : ""}</div>
                              <div className="text-slate-500">{e.subject_name ?? ""}</div>
                            </div>
                          ))}
                          {list.length > 1 && <div className="font-bold text-red-600">⚠️ {t("doubleBooked")}</div>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
