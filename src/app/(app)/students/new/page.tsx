import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { StudentForm } from "../student-form";

export default async function NewStudentPage() {
  await requireAdmin();
  const { t } = await getI18n();
  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("newStudent")}</h1>
      <StudentForm t={t} />
    </div>
  );
}
