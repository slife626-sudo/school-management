import Link from "next/link";
import type { Row } from "@/lib/db";
import type { T } from "@/lib/i18n";
import { getClasses, getSections } from "@/lib/data";
import { saveStudentAction } from "@/app/actions/school";
import { ClassSectionSelect } from "@/components/class-section-select";
import { SubmitButton } from "@/components/ui";
import { todayBD } from "@/lib/format";

export async function StudentForm({ t, student }: { t: T; student?: Row }) {
  const [classes, sections] = await Promise.all([getClasses(), getSections()]);
  const s = student ?? {};
  return (
    <form action={saveStudentAction} className="space-y-6">
      {student && <input type="hidden" name="id" value={student.id} />}
      <div className="card">
        <h2 className="mb-4 font-bold">{t("academicInfo")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">{t("admissionNo")}</label>
            <input name="admission_no" defaultValue={s.admission_no ?? ""} className="input" placeholder={t("autoIdHint")} />
          </div>
          <ClassSectionSelect
            classes={classes}
            sections={sections}
            defaultClassId={s.class_id}
            defaultSectionId={s.section_id}
            labels={{ class: t("class"), section: t("section"), select: t("selectClass"), all: t("none") }}
            required
          />
          <div>
            <label className="label">{t("roll")}</label>
            <input name="roll" type="number" min={1} defaultValue={s.roll ?? ""} className="input" />
          </div>
          <div>
            <label className="label">{t("admissionDate")}</label>
            <input name="admission_date" type="date" defaultValue={s.admission_date ?? todayBD()} className="input" />
          </div>
          <div>
            <label className="label">{t("status")}</label>
            <select name="status" defaultValue={s.status ?? "active"} className="input">
              <option value="active">{t("active")}</option>
              <option value="inactive">{t("inactive")}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="mb-4 font-bold">{t("personalInfo")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="label">{t("name")} *</label>
            <input name="name" required defaultValue={s.name ?? ""} className="input" />
          </div>
          <div>
            <label className="label">{t("fatherName")}</label>
            <input name="father_name" defaultValue={s.father_name ?? ""} className="input" />
          </div>
          <div>
            <label className="label">{t("motherName")}</label>
            <input name="mother_name" defaultValue={s.mother_name ?? ""} className="input" />
          </div>
          <div>
            <label className="label">{t("dob")}</label>
            <input name="dob" type="date" defaultValue={s.dob ?? ""} className="input" />
          </div>
          <div>
            <label className="label">{t("gender")}</label>
            <select name="gender" defaultValue={s.gender ?? ""} className="input">
              <option value="">{t("select")}</option>
              <option value="male">{t("male")}</option>
              <option value="female">{t("female")}</option>
              <option value="other">{t("other")}</option>
            </select>
          </div>
          <div>
            <label className="label">{t("bloodGroup")}</label>
            <select name="blood_group" defaultValue={s.blood_group ?? ""} className="input">
              <option value="">{t("select")}</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t("religion")}</label>
            <input name="religion" defaultValue={s.religion ?? ""} className="input" />
          </div>
          <div>
            <label className="label">{t("guardianPhone")}</label>
            <input name="phone" type="tel" defaultValue={s.phone ?? ""} className="input" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="label">{t("address")}</label>
            <textarea name="address" rows={2} defaultValue={s.address ?? ""} className="input" />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <SubmitButton>{t("save")}</SubmitButton>
        <Link href={student ? `/students/${student.id}` : "/students"} className="btn-secondary">{t("cancel")}</Link>
      </div>
    </form>
  );
}
