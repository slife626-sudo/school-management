import type { Row } from "@/lib/db";
import type { Lang, T } from "@/lib/i18n";
import type { SubjectRow } from "@/lib/data";
import type { StudentResult } from "@/lib/grading";
import type { Settings } from "@/lib/settings";
import { fmtNum, fmtYear } from "@/lib/format";

const SCALE = [
  ["80-100", "A+", "5.00"],
  ["70-79", "A", "4.00"],
  ["60-69", "A-", "3.50"],
  ["50-59", "B", "3.00"],
  ["40-49", "C", "2.00"],
  ["33-39", "D", "1.00"],
  ["0-32", "F", "0.00"],
];

export function Marksheet({
  t,
  lang,
  settings,
  exam,
  className,
  student,
  subjects,
  result,
  totalStudents,
}: {
  t: T;
  lang: Lang;
  settings: Settings;
  exam: Row;
  className: string;
  student: Row;
  subjects: SubjectRow[];
  result: StudentResult;
  totalStudents: number;
}) {
  const fullTotal = subjects.reduce((a, s) => a + s.full_marks, 0);
  return (
    <div className="card print-area mx-auto max-w-3xl break-after-page border-2 border-slate-300">
      <div className="mb-4 border-b-2 border-slate-800 pb-3 text-center">
        <div className="text-2xl font-bold">{settings.school_name}</div>
        {settings.address && <div className="text-sm">{settings.address}</div>}
        {settings.eiin && <div className="text-xs">EIIN: {settings.eiin}</div>}
        <div className="mt-2 inline-block rounded-full bg-slate-800 px-4 py-1 text-sm font-bold text-white">
          {t("marksheet")} — {exam.name} {fmtYear(exam.year, lang)}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
        <div><span className="text-slate-500">{t("name")}:</span> <b>{student.name}</b></div>
        <div><span className="text-slate-500">{t("admissionNo")}:</span> {student.admission_no}</div>
        <div><span className="text-slate-500">{t("fatherName")}:</span> {student.father_name || "—"}</div>
        <div><span className="text-slate-500">{t("motherName")}:</span> {student.mother_name || "—"}</div>
        <div>
          <span className="text-slate-500">{t("class")}:</span> {className}
          {student.section_name ? ` (${student.section_name})` : ""}
        </div>
        <div><span className="text-slate-500">{t("roll")}:</span> {student.roll ?? "—"}</div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <table className="w-full flex-1 border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-1.5 text-left">{t("subject")}</th>
              <th className="border border-slate-300 px-2 py-1.5">{t("fullMarks")}</th>
              <th className="border border-slate-300 px-2 py-1.5">{t("marks")}</th>
              <th className="border border-slate-300 px-2 py-1.5">{t("grade")}</th>
              <th className="border border-slate-300 px-2 py-1.5">{t("gradePoint")}</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s, i) => {
              const r = result.subjects[i];
              return (
                <tr key={s.id}>
                  <td className="border border-slate-300 px-2 py-1">{s.name}</td>
                  <td className="border border-slate-300 px-2 py-1 text-center">{fmtNum(s.full_marks, lang)}</td>
                  <td className="border border-slate-300 px-2 py-1 text-center">{r?.marks != null ? fmtNum(r.marks, lang) : "—"}</td>
                  <td className={`border border-slate-300 px-2 py-1 text-center font-semibold ${r?.grade?.letter === "F" ? "text-red-600" : ""}`}>
                    {r?.grade?.letter ?? "—"}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-center">{r?.grade ? fmtNum(r.grade.point, lang, 2) : "—"}</td>
                </tr>
              );
            })}
            <tr className="bg-slate-50 font-bold">
              <td className="border border-slate-300 px-2 py-1.5">{t("total")}</td>
              <td className="border border-slate-300 px-2 py-1.5 text-center">{fmtNum(fullTotal, lang)}</td>
              <td className="border border-slate-300 px-2 py-1.5 text-center">{fmtNum(result.total, lang)}</td>
              <td className="border border-slate-300 px-2 py-1.5 text-center">{result.letter}</td>
              <td className="border border-slate-300 px-2 py-1.5 text-center">{fmtNum(result.gpa, lang, 2)}</td>
            </tr>
          </tbody>
        </table>

        <table className="h-fit border-collapse text-xs sm:w-40">
          <thead>
            <tr className="bg-slate-100">
              <th colSpan={3} className="border border-slate-300 px-2 py-1">{t("gradingScale")}</th>
            </tr>
          </thead>
          <tbody>
            {SCALE.map(([r, l, p]) => (
              <tr key={l}>
                <td className="border border-slate-300 px-1.5 py-0.5">{r}</td>
                <td className="border border-slate-300 px-1.5 py-0.5 text-center">{l}</td>
                <td className="border border-slate-300 px-1.5 py-0.5 text-center">{p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-xs text-slate-500">{t("result")}</div>
          <div className={`font-bold ${result.failed ? "text-red-600" : "text-emerald-700"}`}>
            {result.failed ? t("failed") : t("passed")}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-xs text-slate-500">{t("gpa")}</div>
          <div className="font-bold">{fmtNum(result.gpa, lang, 2)} ({result.letter})</div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-xs text-slate-500">{t("position")}</div>
          <div className="font-bold">
            {result.position ? `${fmtNum(result.position, lang)} / ${fmtNum(totalStudents, lang)}` : "—"}
          </div>
        </div>
      </div>

      <div className="mt-14 flex justify-between text-sm">
        <div className="border-t border-slate-500 px-6 pt-1">{t("classTeacher")}</div>
        <div className="border-t border-slate-500 px-6 pt-1">
          {t("principal")}{settings.principal_name ? ` (${settings.principal_name})` : ""}
        </div>
      </div>
    </div>
  );
}
