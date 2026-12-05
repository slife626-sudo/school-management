import Link from "next/link";
import type { Row } from "@/lib/db";
import type { T } from "@/lib/i18n";
import { saveTeacherAction } from "@/app/actions/school";
import { SubmitButton } from "@/components/ui";
import { FileInput } from "@/components/image-input";
import { mediaUrl } from "@/lib/media";

export function TeacherForm({ t, teacher }: { t: T; teacher?: Row }) {
  const r = teacher ?? {};
  const field = (name: string, label: string, type = "text", required = false) => (
    <div>
      <label className="label">{label}{required ? " *" : ""}</label>
      <input name={name} type={type} required={required} defaultValue={r[name] ?? ""} className="input" />
    </div>
  );
  return (
    <form action={saveTeacherAction} className="card space-y-5">
      {teacher && <input type="hidden" name="id" value={teacher.id} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {field("name", t("name"), "text", true)}
        {field("designation", t("designation"))}
        {field("subject", t("specialSubject"))}
        {field("qualification", t("qualification"))}
        {field("phone", t("phone"), "tel")}
        {field("email", t("email"), "email")}
        {field("join_date", t("joinDate"), "date")}
        <div>
          <label className="label">{t("salary")}</label>
          <input name="salary" type="number" min={0} step="0.01" defaultValue={r.salary ?? ""} className="input" />
        </div>
        <div>
          <label className="label">{t("status")}</label>
          <select name="status" defaultValue={r.status ?? "active"} className="input">
            <option value="active">{t("active")}</option>
            <option value="inactive">{t("inactive")}</option>
          </select>
        </div>
        <FileInput
          name="photo"
          label={t("photo")}
          maxSize={700}
          currentUrl={mediaUrl(r.photo_id)}
          removeLabel={t("removeFile")}
        />
        <div>
          <label className="label">{t("websiteOrder")}</label>
          <input name="public_order" type="number" defaultValue={r.public_order ?? 0} className="input w-28" />
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
          <input type="checkbox" name="show_public" defaultChecked={teacher ? r.show_public !== false : true} className="h-4 w-4" />
          🌐 {t("showOnWebsite")}
        </label>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="label">{t("address")}</label>
          <textarea name="address" rows={2} defaultValue={r.address ?? ""} className="input" />
        </div>
      </div>
      <div className="flex gap-2">
        <SubmitButton>{t("save")}</SubmitButton>
        <Link href="/teachers" className="btn-secondary">{t("cancel")}</Link>
      </div>
    </form>
  );
}
