import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClasses, getSections } from "@/lib/data";
import { getClassResults } from "@/lib/results";
import { fmtNum, fmtYear } from "@/lib/format";
import { getSchoolName } from "@/lib/settings";
import { ClassSectionSelect } from "@/components/class-section-select";
import { PrintButton } from "@/components/ui";

export default async function ResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ class_id?: string; section_id?: string }>;
}) {
  await requireUser();
  const { lang, t } = await getI18n();
  const examId = parseInt((await params).id, 10);
  const sp = await searchParams;
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || null;

  const exam = (await db()`SELECT id, name, year FROM exams WHERE id = ${examId}`)[0];
  if (!exam) notFound();
  const [classes, sections, schoolName] = await Promise.all([getClasses(), getSections(), getSchoolName()]);
  // মেধাক্রম সবসময় পুরো ক্লাসের মধ্যে; শাখা বাছাই করলে শুধু সেই শাখা দেখানো হয়
  const full = classId ? await getClassResults(examId, classId, null) : null;
  const data = full && {
    ...full,
    ranked: sectionId
      ? full.ranked.filter((r) => full.students.find((s) => s.id === r.studentId)?.section_id === sectionId)
      : full.ranked,
  };
  const className = classes.find((c) => c.id === classId)?.name ?? "";
  const sectionName = sections.find((s) => s.id === sectionId)?.name ?? "";
  const passCount = data ? data.ranked.filter((r) => !r.failed).length : 0;

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">📊 {t("tabulation")} — {exam.name} {fmtYear(exam.year, lang)}</h1>
        <div className="flex gap-2">
          <Link href="/exams" className="btn-secondary">← {t("back")}</Link>
          {data && data.ranked.length > 0 && (
            <>
              <Link
                href={`/exams/${examId}/marksheets?class_id=${classId}&section_id=${sectionId ?? ""}`}
                className="btn-secondary"
              >
                📄 {t("marksheet")} ({t("all")})
              </Link>
              <PrintButton label={t("print")} />
            </>
          )}
        </div>
      </div>

      <form className="no-print card grid items-end gap-3 sm:grid-cols-3">
        <ClassSectionSelect
          classes={classes}
          sections={sections}
          defaultClassId={classId}
          defaultSectionId={sectionId}
          labels={{ class: t("class"), section: t("section"), select: t("selectClass"), all: t("all") }}
          required
        />
        <button className="btn-primary">{t("show")}</button>
      </form>

      {data && (
        <div className="card print-area overflow-x-auto">
          <div className="mb-4 text-center">
            <div className="text-lg font-bold">{schoolName}</div>
            <div className="font-semibold">{exam.name} {fmtYear(exam.year, lang)} — {t("tabulation")}</div>
            <div className="text-sm">{t("class")}: {className}{sectionName ? `, ${t("section")}: ${sectionName}` : ""}</div>
            {data.ranked.length > 0 && (
              <div className="mt-1 text-sm text-slate-600">
                {t("total")}: {fmtNum(data.ranked.length, lang)} · {t("pass")}: {fmtNum(passCount, lang)} ·{" "}
                {t("fail")}: {fmtNum(data.ranked.length - passCount, lang)} · {t("passRate")}:{" "}
                {fmtNum(Math.round((passCount / data.ranked.length) * 100), lang)}%
              </div>
            )}
          </div>
          {data.subjects.length === 0 ? (
            <p className="text-sm text-amber-700">⚠️ {t("noSubjects")}</p>
          ) : data.ranked.length === 0 ? (
            <p className="text-center text-slate-500">{t("noData")}</p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-200 px-2 py-1.5">{t("position")}</th>
                  <th className="border border-slate-200 px-2 py-1.5">{t("roll")}</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-left">{t("name")}</th>
                  {data.subjects.map((s) => (
                    <th key={s.id} className="border border-slate-200 px-2 py-1.5">{s.name}</th>
                  ))}
                  <th className="border border-slate-200 px-2 py-1.5">{t("total")}</th>
                  <th className="border border-slate-200 px-2 py-1.5">{t("gpa")}</th>
                  <th className="border border-slate-200 px-2 py-1.5">{t("grade")}</th>
                  <th className="no-print border border-slate-200 px-2 py-1.5"></th>
                </tr>
              </thead>
              <tbody>
                {data.ranked.map((r) => {
                  const st = data.students.find((s) => s.id === r.studentId)!;
                  return (
                    <tr key={r.studentId} className={r.failed ? "bg-red-50/50" : ""}>
                      <td className="border border-slate-200 px-2 py-1 text-center font-bold">{fmtNum(r.position!, lang)}</td>
                      <td className="border border-slate-200 px-2 py-1 text-center">{st.roll ?? "—"}</td>
                      <td className="whitespace-nowrap border border-slate-200 px-2 py-1">{st.name}</td>
                      {r.subjects.map((x) => (
                        <td key={x.subjectId} className={`border border-slate-200 px-2 py-1 text-center ${x.grade?.letter === "F" ? "font-bold text-red-600" : ""}`}>
                          {x.marks != null ? (
                            <>
                              {fmtNum(x.marks, lang)}
                              <span className="ml-1 text-[10px] text-slate-500">{x.grade?.letter}</span>
                            </>
                          ) : "—"}
                        </td>
                      ))}
                      <td className="border border-slate-200 px-2 py-1 text-center font-semibold">{fmtNum(r.total, lang)}</td>
                      <td className="border border-slate-200 px-2 py-1 text-center font-semibold">{fmtNum(r.gpa, lang, 2)}</td>
                      <td className={`border border-slate-200 px-2 py-1 text-center font-bold ${r.failed ? "text-red-600" : "text-emerald-700"}`}>
                        {r.letter}{r.incomplete ? "*" : ""}
                      </td>
                      <td className="no-print border border-slate-200 px-2 py-1 text-center">
                        <Link href={`/exams/${examId}/marksheet/${r.studentId}`} className="link">{t("marksheet")}</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {data.ranked.some((r) => r.incomplete) && (
            <p className="mt-2 text-xs text-slate-500">* {t("incomplete")}</p>
          )}
        </div>
      )}
    </div>
  );
}
