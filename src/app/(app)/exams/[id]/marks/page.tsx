import Link from "next/link";
import { notFound } from "next/navigation";
import { db, num } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClassStudents, getClasses, getSections, getSubjects } from "@/lib/data";
import { gradeFor } from "@/lib/grading";
import { fmtYear } from "@/lib/format";
import { saveMarksAction } from "@/app/actions/exams";
import { ClassSectionSelect } from "@/components/class-section-select";
import { SubmitButton } from "@/components/ui";

export default async function MarksEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ class_id?: string; section_id?: string; subject_id?: string }>;
}) {
  await requireUser();
  const { lang, t } = await getI18n();
  const examId = parseInt((await params).id, 10);
  const sp = await searchParams;
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || null;
  const subjectId = parseInt(sp.subject_id ?? "", 10) || null;

  const sql = db();
  const exam = (await sql`SELECT id, name, year FROM exams WHERE id = ${examId}`)[0];
  if (!exam) notFound();
  const [classes, sections] = await Promise.all([getClasses(), getSections()]);
  const subjects = classId ? await getSubjects(classId) : [];
  const subject = subjects.find((s) => s.id === subjectId);
  const students = classId && subject ? await getClassStudents(classId, sectionId) : [];
  const ids = students.map((s) => s.id as number);
  const existing = ids.length
    ? await sql`SELECT student_id, marks FROM marks WHERE exam_id = ${examId} AND subject_id = ${subjectId} AND student_id = ANY(${ids})`
    : [];
  const markMap = new Map(existing.map((r) => [r.student_id as number, num(r.marks)]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">✍️ {t("enterMarks")} — {exam.name} {fmtYear(exam.year, lang)}</h1>
        <Link href="/exams" className="btn-secondary">← {t("back")}</Link>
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
        {classId ? (
          <div>
            <label className="label">{t("subject")}</label>
            <select name="subject_id" defaultValue={subjectId ?? ""} className="input">
              <option value="">{t("select")}</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        ) : null}
        <button className="btn-primary">{t("show")}</button>
      </form>

      {classId && subjects.length === 0 && (
        <div className="card text-sm text-amber-700">⚠️ {t("noSubjects")}</div>
      )}

      {subject && (
        <form action={saveMarksAction} className="card space-y-4">
          <input type="hidden" name="exam_id" value={examId} />
          <input type="hidden" name="class_id" value={classId!} />
          <input type="hidden" name="section_id" value={sectionId ?? ""} />
          <input type="hidden" name="subject_id" value={subject.id} />
          <input type="hidden" name="student_ids" value={ids.join(",")} />
          <div className="text-sm">
            <b>{subject.name}</b> — {t("fullMarks")}: {subject.full_marks}, {t("passMarks")}: {subject.pass_marks}
            <span className="ml-2 text-xs text-slate-500">({t("marksHint")})</span>
          </div>
          {students.length === 0 ? (
            <p className="py-6 text-center text-slate-500">{t("noData")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr><th>{t("roll")}</th><th>{t("name")}</th><th>{t("marks")}</th><th>{t("grade")}</th></tr>
                </thead>
                <tbody>
                  {students.map((s, i) => {
                    const m = markMap.get(s.id);
                    const g = m != null ? gradeFor(m, subject.full_marks, subject.pass_marks) : null;
                    return (
                      <tr key={s.id}>
                        <td className="w-16">{s.roll ?? "—"}</td>
                        <td className="font-medium">{s.name}</td>
                        <td className="w-36">
                          <input
                            name={`m_${s.id}`}
                            type="number"
                            step="0.01"
                            min={0}
                            max={subject.full_marks}
                            defaultValue={m ?? ""}
                            className="input"
                            tabIndex={i + 1}
                          />
                        </td>
                        <td className={`w-20 font-semibold ${g?.letter === "F" ? "text-red-600" : ""}`}>{g?.letter ?? ""}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {students.length > 0 && <SubmitButton>💾 {t("saveMarks")}</SubmitButton>}
        </form>
      )}
    </div>
  );
}
