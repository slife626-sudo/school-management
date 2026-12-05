import { getI18n } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { getClasses } from "@/lib/data";
import { submitAdmissionAction } from "@/app/actions/website";
import { PageHeader, PublicShell } from "@/components/public-shell";
import { FileInput } from "@/components/image-input";
import { SubmitButton } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AdmissionPage() {
  const { t } = await getI18n();
  const [s, classes] = await Promise.all([getSettings(), getClasses()]);
  const open = s.admission_open === "1";
  return (
    <PublicShell>
      <PageHeader title={t("applyAdmission")} sub={s.school_name} />
      <div className="mx-auto max-w-3xl px-4">
        {!open ? (
          <div className="card text-center text-slate-600">🔒 {t("admissionClosed")}</div>
        ) : (
          <form action={submitAdmissionAction} className="card space-y-5">
            {s.admission_note && (
              <div className="whitespace-pre-line rounded-lg bg-teal-50 p-4 text-sm text-teal-900">{s.admission_note}</div>
            )}
            {/* স্প্যাম-বট ফাঁদ — মানুষ এটা দেখে না */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">{t("name")} *</label>
                <input name="student_name" required maxLength={200} className="input" />
              </div>
              <div>
                <label className="label">{t("fatherName")}</label>
                <input name="father_name" maxLength={200} className="input" />
              </div>
              <div>
                <label className="label">{t("motherName")}</label>
                <input name="mother_name" maxLength={200} className="input" />
              </div>
              <div>
                <label className="label">{t("dob")}</label>
                <input name="dob" type="date" className="input" />
              </div>
              <div>
                <label className="label">{t("gender")}</label>
                <select name="gender" className="input" defaultValue="">
                  <option value="">{t("select")}</option>
                  <option value="male">{t("male")}</option>
                  <option value="female">{t("female")}</option>
                </select>
              </div>
              <div>
                <label className="label">{t("desiredClass")}</label>
                <select name="class_id" className="input" defaultValue="">
                  <option value="">{t("select")}</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{t("guardianPhone")} *</label>
                <input name="phone" type="tel" required maxLength={30} className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">{t("previousSchool")}</label>
                <input name="previous_school" maxLength={200} className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">{t("address")}</label>
                <textarea name="address" rows={2} maxLength={500} className="input" />
              </div>
              <div className="sm:col-span-2">
                <FileInput name="photo" label={t("photo")} maxSize={600} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">{t("note")}</label>
                <textarea name="note" rows={2} maxLength={1000} className="input" />
              </div>
            </div>
            <SubmitButton className="btn w-full bg-teal-700 text-white hover:bg-teal-800">📨 {t("submitApplication")}</SubmitButton>
          </form>
        )}
      </div>
    </PublicShell>
  );
}
