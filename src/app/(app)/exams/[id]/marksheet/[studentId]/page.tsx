import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClassResults } from "@/lib/results";
import { getSettings } from "@/lib/settings";
import { Marksheet } from "@/components/marksheet";
import { PrintButton } from "@/components/ui";

export default async function MarksheetPage({ params }: { params: Promise<{ id: string; studentId: string }> }) {
  await requireUser();
  const { lang, t } = await getI18n();
  const p = await params;
  const examId = parseInt(p.id, 10);
  const studentId = parseInt(p.studentId, 10);
  const sql = db();
  const [exam] = await sql`SELECT id, name, year FROM exams WHERE id = ${examId}`;
  const [stu] = await sql`SELECT s.class_id, c.name AS class_name FROM students s
    LEFT JOIN classes c ON c.id = s.class_id WHERE s.id = ${studentId}`;
  if (!exam || !stu?.class_id) notFound();

  // মেধাক্রম পুরো ক্লাসের মধ্যে
  const [data, settings] = await Promise.all([getClassResults(examId, stu.class_id, null), getSettings()]);
  const result = data.results.get(studentId);
  const student = data.students.find((s) => s.id === studentId);

  return (
    <div className="space-y-4">
      <div className="no-print flex gap-2">
        <Link href={`/exams/${examId}/results?class_id=${stu.class_id}`} className="btn-secondary">← {t("back")}</Link>
        <PrintButton label={t("print")} />
      </div>
      {!result || !student ? (
        <div className="card text-slate-500">{t("noData")}</div>
      ) : (
        <Marksheet
          t={t}
          lang={lang}
          settings={settings}
          exam={exam}
          className={stu.class_name}
          student={student}
          subjects={data.subjects}
          result={result}
          totalStudents={data.ranked.length}
        />
      )}
    </div>
  );
}
