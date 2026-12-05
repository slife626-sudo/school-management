"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, num } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/auth";
import { dateOrNull, intOrNull, str } from "@/lib/format";

export async function saveExamAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const name = str(formData.get("name"));
  const year = intOrNull(formData.get("year"));
  const start = dateOrNull(formData.get("start_date"));
  if (!name || !year) redirect("/exams?err=required");
  if (id) await sql`UPDATE exams SET name = ${name}, year = ${year}, start_date = ${start} WHERE id = ${id}`;
  else await sql`INSERT INTO exams (name, year, start_date) VALUES (${name}, ${year}, ${start})`;
  revalidatePath("/exams");
  redirect("/exams?msg=saved");
}

export async function deleteExamAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM exams WHERE id = ${id}`;
  revalidatePath("/exams");
  redirect("/exams?msg=deleted");
}

export async function saveMarksAction(formData: FormData) {
  await requireUser();
  const sql = db();
  const examId = intOrNull(formData.get("exam_id"));
  const classId = intOrNull(formData.get("class_id"));
  const sectionId = intOrNull(formData.get("section_id"));
  const subjectId = intOrNull(formData.get("subject_id"));
  const back = `/exams/${examId}/marks?class_id=${classId ?? ""}&section_id=${sectionId ?? ""}&subject_id=${subjectId ?? ""}`;
  if (!examId || !classId || !subjectId) redirect(back + "&err=required");

  const sub = await sql`SELECT full_marks FROM subjects WHERE id = ${subjectId} AND class_id = ${classId}`;
  if (!sub[0]) redirect(back + "&err=required");
  const full = num(sub[0].full_marks);

  const ids = str(formData.get("student_ids"))
    .split(",")
    .map((x) => parseInt(x, 10))
    .filter((n) => Number.isFinite(n));

  const queries = [];
  let skipped = false;
  for (const sid of ids) {
    const raw = str(formData.get(`m_${sid}`));
    if (raw === "") {
      queries.push(sql`DELETE FROM marks WHERE exam_id = ${examId} AND student_id = ${sid} AND subject_id = ${subjectId}`);
      continue;
    }
    const m = parseFloat(raw);
    if (!Number.isFinite(m) || m < 0 || m > full) {
      skipped = true;
      continue;
    }
    queries.push(sql`INSERT INTO marks (exam_id, student_id, subject_id, marks)
      VALUES (${examId}, ${sid}, ${subjectId}, ${m})
      ON CONFLICT (exam_id, student_id, subject_id) DO UPDATE SET marks = EXCLUDED.marks`);
  }
  if (queries.length) await sql.transaction(queries);
  revalidatePath(`/exams/${examId}`);
  redirect(back + (skipped ? "&err=invalidMarks" : "&msg=saved"));
}

export async function togglePublishAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  const publish = str(formData.get("publish")) === "1";
  if (id) await db()`UPDATE exams SET published = ${publish} WHERE id = ${id}`;
  revalidatePath("/exams");
  revalidatePath("/result");
  redirect("/exams?msg=saved");
}
