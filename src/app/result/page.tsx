import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getI18n, type TKey } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { getClasses, getSections } from "@/lib/data";
import { getClassResults } from "@/lib/results";
import { fmtYear } from "@/lib/format";
import { PublicShell } from "@/components/public-shell";
import { ClassSectionSelect } from "@/components/class-section-select";
import { Marksheet } from "@/components/marksheet";
import { PrintButton } from "@/components/ui";

export const dynamic = "force-dynamic";

/** অভিভাবকদের জন্য রেজাল্ট খোঁজা — শুধু "প্রকাশিত" পরীক্ষা */
export default async function PublicResultPage({
  searchParams,
}: {
  searchParams: Promise<{ exam_id?: string; admission_no?: string; class_id?: string; section_id?: string; roll?: string }>;
}) {
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const examId = parseInt(sp.exam_id ?? "", 10) || null;
  const admissionNo = (sp.admission_no ?? "").trim().slice(0, 40);
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || null;
  const roll = parseInt(sp.roll ?? "", 10) || null;
  const sql = db();

  const [settings, session, exams, classes, sections] = await Promise.all([
    getSettings(),
    getSession(),
    sql`SELECT id, name, year FROM exams WHERE published = true ORDER BY year DESC, id DESC`,
    getClasses(),
    getSections(),
  ]);
  const exam = exams.find((e) => e.id === examId);
  const searched = !!examId && (!!admissionNo || (!!classId && !!roll));

  let error: TKey | null = null;
  let view: React.ReactNode = null;

  if (searched) {
    if (!exam) {
      error = "resultNotFound";
    } else {
      const matches = admissionNo
        ? await sql`SELECT id, class_id FROM students WHERE admission_no = ${admissionNo} AND status = 'active'`
        : sectionId
          ? await sql`SELECT id, class_id FROM students WHERE class_id = ${classId} AND section_id = ${sectionId}
              AND roll = ${roll} AND status = 'active'`
          : await sql`SELECT id, class_id FROM students WHERE class_id = ${classId} AND roll = ${roll} AND status = 'active'`;
      if (matches.length > 1) error = "multipleMatch";
      else if (matches.length === 0 || !matches[0].class_id) error = "resultNotFound";
      else {
        const st = matches[0];
        const data = await getClassResults(exam.id, st.class_id, null);
        const result = data.results.get(st.id);
        const student = data.students.find((s) => s.id === st.id);
        if (!result || !student) error = "resultNotFound";
        else {
          view = (
            <div className="space-y-3">
              <div className="no-print flex justify-end">
                <PrintButton label={t("print")} />
              </div>
              <Marksheet
                t={t}
                lang={lang}
                settings={settings}
                exam={exam}
                className={classes.find((c) => c.id === st.class_id)?.name ?? ""}
                student={student}
                subjects={data.subjects}
                result={result}
                totalStudents={data.ranked.length}
              />
            </div>
          );
        }
      }
    }
  }

  return (
    <PublicShell t={t} lang={lang} settings={settings} loggedIn={!!session}>
      <div className="space-y-5">
        <div className="no-print card">
          <h1 className="text-xl font-bold">📊 {t("resultSearch")}</h1>
          <p className="mb-4 text-sm text-slate-500">{t("resultSearchDesc")}</p>
          {exams.length === 0 ? (
            <p className="text-amber-700">{t("noPublishedExam")}</p>
          ) : (
            <form className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">{t("exam")} *</label>
                  <select name="exam_id" required defaultValue={examId ?? exams[0].id} className="input">
                    {exams.map((e) => (
                      <option key={e.id} value={e.id}>{e.name} {fmtYear(e.year, lang)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{t("admissionNo")}</label>
                  <input name="admission_no" defaultValue={admissionNo} className="input" inputMode="numeric" />
                </div>
              </div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">— {t("orClassRoll")} —</div>
              <div className="grid gap-3 sm:grid-cols-3">
                <ClassSectionSelect
                  classes={classes}
                  sections={sections}
                  defaultClassId={classId}
                  defaultSectionId={sectionId}
                  labels={{ class: t("class"), section: t("section"), select: t("selectClass"), all: t("all") }}
                />
                <div>
                  <label className="label">{t("roll")}</label>
                  <input name="roll" type="number" min={1} defaultValue={roll ?? ""} className="input" />
                </div>
              </div>
              <button className="btn-primary">🔍 {t("search")}</button>
            </form>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">⚠️ {t(error)}</div>
        )}
        {view}
      </div>
    </PublicShell>
  );
}
