import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { fmtDate, fmtYear, todayBD } from "@/lib/format";
import { deleteExamAction, saveExamAction, togglePublishAction } from "@/app/actions/exams";
import { ConfirmButton } from "@/components/ui";

export default async function ExamsPage() {
  const user = await requireUser();
  const { lang, t } = await getI18n();
  const exams = await db()`SELECT e.id, e.name, e.year, e.start_date::text AS start_date, e.published,
      (SELECT count(DISTINCT student_id)::int FROM marks m WHERE m.exam_id = e.id) AS students
    FROM exams e ORDER BY e.year DESC, e.id DESC`;
  const isAdmin = user.role === "admin";

  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("exams")}</h1>

      {isAdmin && (
        <form action={saveExamAction} className="card grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="label">{t("examName")} *</label>
            <input name="name" required className="input" placeholder="যেমন: অর্ধবার্ষিক পরীক্ষা / Half-yearly" />
          </div>
          <div>
            <label className="label">{t("year")} *</label>
            <input name="year" type="number" required defaultValue={todayBD().slice(0, 4)} className="input" />
          </div>
          <div>
            <label className="label">{t("startDate")}</label>
            <input name="start_date" type="date" className="input" />
          </div>
          <button className="btn-primary sm:col-span-2 lg:col-span-4 lg:justify-self-start">➕ {t("addExam")}</button>
        </form>
      )}

      {isAdmin && <p className="text-sm text-slate-500">🌐 {t("publishHint")}</p>}

      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr><th>{t("examName")}</th><th>{t("year")}</th><th>{t("startDate")}</th><th></th></tr>
          </thead>
          <tbody>
            {exams.length === 0 && (
              <tr><td colSpan={4} className="py-8 text-center text-slate-500">{t("noData")}</td></tr>
            )}
            {exams.map((e) => (
              <tr key={e.id}>
                <td className="font-medium">
                  {e.name}
                  <span className={`badge ml-2 ${e.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {e.published ? `🌐 ${t("published")}` : t("draft")}
                  </span>
                </td>
                <td>{fmtYear(e.year, lang)}</td>
                <td>{fmtDate(e.start_date, lang)}</td>
                <td>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Link href={`/exams/${e.id}/marks`} className="btn-primary btn-sm">✍️ {t("enterMarks")}</Link>
                    <Link href={`/exams/${e.id}/results`} className="btn-secondary btn-sm">📊 {t("tabulation")}</Link>
                    {isAdmin && (
                      <form action={togglePublishAction}>
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="publish" value={e.published ? "0" : "1"} />
                        <button className={e.published ? "btn-secondary btn-sm" : "btn-primary btn-sm"} title={t("publishHint")}>
                          {e.published ? t("unpublish") : `🌐 ${t("publish")}`}
                        </button>
                      </form>
                    )}
                    {isAdmin && (
                      <form action={deleteExamAction}>
                        <input type="hidden" name="id" value={e.id} />
                        <ConfirmButton message={t("confirmDelete")}>{t("delete")}</ConfirmButton>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
