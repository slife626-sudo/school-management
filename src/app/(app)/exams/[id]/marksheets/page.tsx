import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClassResults } from "@/lib/results";
import { getSettings } from "@/lib/settings";
import { Marksheet } from "@/components/marksheet";
import { PrintButton } from "@/components/ui";

/** একটি ক্লাসের সব শিক্ষার্থীর মার্কশিট একসাথে (প্রতি পাতায় একটি) */
export default async function AllMarksheetsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ class_id?: string; section_id?: string }>;
}) {
  await requireUser();
  const { lang, t } = await getI18n();
  const examId = parseInt((await params).id, 10);
  const sp = await searchParams;
  const classId = parseInt(sp.class_id ?? "", 10) || null;
  const sectionId = parseInt(sp.section_id ?? "", 10) || null;
  const sql = db();
  const [exam] = await sql`SELECT id, name, year FROM exams WHERE id = ${examId}`;
  if (!exam || !classId) notFound();
  const [cls] = await sql`SELECT name FROM classes WHERE id = ${classId}`;

  // মেধাক্রম পুরো ক্লাসে, কিন্তু দেখানো হবে বাছাই করা শাখার শিক্ষার্থীদের
  const [data, settings] = await Promise.all([getClassResults(examId, classId, null), getSettings()]);
  const sectionIds = sectionId
    ? new Set(
        (await sql`SELECT id FROM students WHERE class_id = ${classId} AND section_id = ${sectionId}`).map((r) => r.id as number),
      )
    : null;
  const list = data.students.filter((s) => data.results.has(s.id) && (!sectionIds || sectionIds.has(s.id)));

  return (
    <div className="space-y-6">
      <div className="no-print flex gap-2">
        <Link href={`/exams/${examId}/results?class_id=${classId}&section_id=${sectionId ?? ""}`} className="btn-secondary">
          ← {t("back")}
        </Link>
        <PrintButton label={t("print")} />
      </div>
      {list.length === 0 && <div className="card text-slate-500">{t("noData")}</div>}
      {list.map((s) => (
          <Marksheet
            key={s.id}
            t={t}
            lang={lang}
            settings={settings}
            exam={exam}
            className={cls?.name ?? ""}
            student={s}
            subjects={data.subjects}
            result={data.results.get(s.id)!}
            totalStudents={data.ranked.length}
          />
        ))}
    </div>
  );
}
