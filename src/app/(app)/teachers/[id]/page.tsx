import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { db } from "@/lib/db";
import { deleteTeacherAction } from "@/app/actions/school";
import { ConfirmButton } from "@/components/ui";
import { TeacherForm } from "../teacher-form";

export default async function EditTeacherPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  await ensureSchema();
  const { t } = await getI18n();
  const id = parseInt((await params).id, 10);
  if (!id) notFound();
  const rows = await db()`SELECT *, join_date::text AS join_date FROM teachers WHERE id = ${id}`;
  if (!rows[0]) notFound();
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">{t("editTeacher")}</h1>
        <form action={deleteTeacherAction}>
          <input type="hidden" name="id" value={id} />
          <ConfirmButton message={t("confirmDelete")} className="btn-danger">{t("delete")}</ConfirmButton>
        </form>
      </div>
      <TeacherForm t={t} teacher={rows[0]} />
    </div>
  );
}
