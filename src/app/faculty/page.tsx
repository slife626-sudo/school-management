import { db } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { PageHeader, PublicShell } from "@/components/public-shell";
import { TeacherCard } from "@/components/public-cards";

export const dynamic = "force-dynamic";

export default async function FacultyPage() {
  await ensureSchema();
  const { t } = await getI18n();
  const teachers = await db()`SELECT id, name, designation, photo_id FROM teachers
    WHERE show_public AND status = 'active' ORDER BY public_order, id`;
  return (
    <PublicShell>
      <PageHeader title={t("ourTeachers")} />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 md:grid-cols-4">
        {teachers.length === 0 && <p className="text-slate-500">{t("noData")}</p>}
        {teachers.map((tc) => <TeacherCard key={tc.id} tc={tc} />)}
      </div>
    </PublicShell>
  );
}
