import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { TeacherForm } from "../teacher-form";

export default async function NewTeacherPage() {
  await requireAdmin();
  await ensureSchema();
  const { t } = await getI18n();
  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("newTeacher")}</h1>
      <TeacherForm t={t} />
    </div>
  );
}
