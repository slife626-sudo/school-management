import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getActiveTeachers, getClasses } from "@/lib/data";
import { fmtNum } from "@/lib/format";
import {
  deleteClassAction,
  deleteSectionAction,
  deleteSubjectAction,
  saveClassAction,
  saveSectionAction,
  saveSubjectAction,
} from "@/app/actions/school";
import { ConfirmButton } from "@/components/ui";

export default async function ClassesPage() {
  await requireAdmin();
  const { lang, t } = await getI18n();
  const sql = db();
  const [classes, sections, subjects, teachers, counts] = await Promise.all([
    getClasses(),
    sql`SELECT s.*, t.name AS teacher_name FROM sections s LEFT JOIN teachers t ON t.id = s.class_teacher_id ORDER BY s.name`,
    sql`SELECT * FROM subjects ORDER BY sort_order, id`,
    getActiveTeachers(),
    sql`SELECT class_id, count(*)::int AS c FROM students WHERE status = 'active' GROUP BY class_id`,
  ]);
  const countMap = new Map(counts.map((r) => [r.class_id, r.c as number]));

  return (
    <div className="space-y-6">
      <h1 className="page-title">{t("classes")}</h1>

      <form action={saveClassAction} className="card flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1">
          <label className="label">{t("className")} *</label>
          <input name="name" required className="input" placeholder="যেমন: ষষ্ঠ শ্রেণি / Class Six" />
        </div>
        <div className="w-24">
          <label className="label">{t("sortOrder")}</label>
          <input name="sort_order" type="number" defaultValue={classes.length + 1} className="input" />
        </div>
        <button className="btn-primary">➕ {t("addClass")}</button>
      </form>

      {classes.length === 0 && <p className="text-slate-500">{t("noData")}</p>}

      {classes.map((c) => {
        const secs = sections.filter((s) => s.class_id === c.id);
        const subs = subjects.filter((s) => s.class_id === c.id);
        return (
          <section key={c.id} id={`class-${c.id}`} className="card space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-4">
              <form action={saveClassAction} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={c.id} />
                <input name="name" defaultValue={c.name} className="input w-52 text-base font-bold" />
                <input name="sort_order" type="number" defaultValue={c.sort_order} className="input w-20" title={t("sortOrder")} />
                <button className="btn-secondary btn-sm">{t("save")}</button>
                <span className="text-sm text-slate-500">🎓 {fmtNum(countMap.get(c.id) ?? 0, lang)} {t("students")}</span>
              </form>
              <form action={deleteClassAction}>
                <input type="hidden" name="id" value={c.id} />
                <ConfirmButton message={t("confirmDelete")}>{t("delete")}</ConfirmButton>
              </form>
            </div>

            {/* শাখা */}
            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-600">{t("sections")}</h3>
              <div className="space-y-2">
                {secs.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center gap-2">
                    <form action={saveSectionAction} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="class_id" value={c.id} />
                      <input name="name" defaultValue={s.name} className="input w-28" />
                      <select name="class_teacher_id" defaultValue={s.class_teacher_id ?? ""} className="input w-48">
                        <option value="">{t("classTeacher")}: {t("none")}</option>
                        {teachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.name}</option>)}
                      </select>
                      <button className="btn-secondary btn-sm">{t("save")}</button>
                    </form>
                    <form action={deleteSectionAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
                    </form>
                  </div>
                ))}
                <form action={saveSectionAction} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="class_id" value={c.id} />
                  <input name="name" required placeholder={t("sectionName")} className="input w-28" />
                  <select name="class_teacher_id" defaultValue="" className="input w-48">
                    <option value="">{t("classTeacher")}: {t("none")}</option>
                    {teachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.name}</option>)}
                  </select>
                  <button className="btn-primary btn-sm">➕ {t("addSection")}</button>
                </form>
              </div>
            </div>

            {/* বিষয় */}
            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-600">{t("subjects")}</h3>
              <div className="mb-1 hidden grid-cols-[3rem_1fr_6rem_6rem_6rem_auto] gap-2 px-1 text-xs text-slate-500 md:grid">
                <span>{t("sortOrder")}</span><span>{t("subjectName")}</span><span>{t("code")}</span>
                <span>{t("fullMarks")}</span><span>{t("passMarks")}</span><span></span>
              </div>
              <div className="space-y-2">
                {subs.map((s) => (
                  <div key={s.id} className="flex items-center gap-2">
                    <form action={saveSubjectAction} className="grid flex-1 grid-cols-2 gap-2 md:grid-cols-[3rem_1fr_6rem_6rem_6rem_auto]">
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="class_id" value={c.id} />
                      <input name="sort_order" type="number" defaultValue={s.sort_order} className="input" />
                      <input name="name" defaultValue={s.name} className="input" />
                      <input name="code" defaultValue={s.code} className="input" />
                      <input name="full_marks" type="number" min={1} defaultValue={s.full_marks} className="input" />
                      <input name="pass_marks" type="number" min={0} defaultValue={s.pass_marks} className="input" />
                      <button className="btn-secondary btn-sm">{t("save")}</button>
                    </form>
                    <form action={deleteSubjectAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
                    </form>
                  </div>
                ))}
                <form action={saveSubjectAction} className="grid grid-cols-2 gap-2 md:grid-cols-[3rem_1fr_6rem_6rem_6rem_auto] md:pr-9">
                  <input type="hidden" name="class_id" value={c.id} />
                  <input name="sort_order" type="number" defaultValue={subs.length + 1} className="input" />
                  <input name="name" required placeholder={t("subjectName")} className="input" />
                  <input name="code" placeholder={t("code")} className="input" />
                  <input name="full_marks" type="number" min={1} defaultValue={100} className="input" />
                  <input name="pass_marks" type="number" min={0} defaultValue={33} className="input" />
                  <button className="btn-primary btn-sm">➕ {t("addSubject")}</button>
                </form>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
