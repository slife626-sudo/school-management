import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { TeacherForm } from "../teacher-form";

export default async function NewTeacherPage() {
  await requireAdmin();
  const { t } = await getI18n();
  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("newTeacher")}</h1>
      <TeacherForm t={t} />
    </div>
  );
}
