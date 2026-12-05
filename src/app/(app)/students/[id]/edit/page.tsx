import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { db } from "@/lib/db";
import { StudentForm } from "../../student-form";

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { t } = await getI18n();
  const id = parseInt((await params).id, 10);
  if (!id) notFound();
  const rows = await db()`SELECT *, dob::text AS dob, admission_date::text AS admission_date FROM students WHERE id = ${id}`;
  if (!rows[0]) notFound();
  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("editStudent")}</h1>
      <StudentForm t={t} student={rows[0]} />
    </div>
  );
}
