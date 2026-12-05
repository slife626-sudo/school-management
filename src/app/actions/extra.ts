"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ensureSchema } from "@/lib/migrate";
import { deleteMedia, saveUpload } from "@/lib/media";
import { DAYS } from "@/lib/routine";
import { dateOrNull, intOrNull, str, todayBD } from "@/lib/format";

/* ───────────── পিরিয়ড ───────────── */

export async function savePeriodAction(formData: FormData) {
  await requireAdmin();
  await ensureSchema();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const name = str(formData.get("name"));
  const start = str(formData.get("start_time"));
  const end = str(formData.get("end_time"));
  const order = intOrNull(formData.get("sort_order")) ?? 0;
  const back = str(formData.get("back")) || "/routine";
  if (!name) redirect(`${back}${back.includes("?") ? "&" : "?"}err=required`);
  if (id) {
    await sql`UPDATE periods SET name = ${name}, start_time = ${start}, end_time = ${end}, sort_order = ${order} WHERE id = ${id}`;
  } else {
    await sql`INSERT INTO periods (name, start_time, end_time, sort_order) VALUES (${name}, ${start}, ${end}, ${order})`;
  }
  revalidatePath("/routine");
  redirect(`${back}${back.includes("?") ? "&" : "?"}msg=saved`);
}

export async function deletePeriodAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  const back = str(formData.get("back")) || "/routine";
  if (id) await db()`DELETE FROM periods WHERE id = ${id}`;
  revalidatePath("/routine");
  redirect(`${back}${back.includes("?") ? "&" : "?"}msg=deleted`);
}

/* ───────────── রুটিন ───────────── */

export async function saveRoutineAction(formData: FormData) {
  await requireAdmin();
  await ensureSchema();
  const sql = db();
  const classId = intOrNull(formData.get("class_id"));
  const sectionId = intOrNull(formData.get("section_id")) ?? 0;
  const back = `/routine?class_id=${classId ?? ""}&section_id=${sectionId || ""}`;
  if (!classId) redirect("/routine?err=required");

  const periodIds = str(formData.get("period_ids"))
    .split(",")
    .map((x) => parseInt(x, 10))
    .filter((n) => Number.isFinite(n));

  const queries = [sql`DELETE FROM routine WHERE class_id = ${classId} AND section_id = ${sectionId}`];
  for (const d of DAYS) {
    for (const p of periodIds) {
      const subjectId = intOrNull(formData.get(`s_${d.i}_${p}`));
      const teacherId = intOrNull(formData.get(`t_${d.i}_${p}`));
      if (!subjectId && !teacherId) continue;
      queries.push(sql`INSERT INTO routine (class_id, section_id, day, period_id, subject_id, teacher_id)
        VALUES (${classId}, ${sectionId}, ${d.i}, ${p}, ${subjectId}, ${teacherId})`);
    }
  }
  await sql.transaction(queries);

  // একই শিক্ষক একই সময়ে দুই ক্লাসে আছেন কিনা
  const conflicts = await sql`SELECT 1 FROM routine r
    WHERE r.teacher_id IN (SELECT teacher_id FROM routine WHERE class_id = ${classId} AND section_id = ${sectionId})
    GROUP BY r.teacher_id, r.day, r.period_id HAVING count(*) > 1 LIMIT 1`;
  revalidatePath("/routine");
  redirect(back + (conflicts.length ? "&err=teacherConflict" : "&msg=saved"));
}

/* ───────────── নোটিশ ───────────── */

export async function saveNoticeAction(formData: FormData) {
  const user = await requireAdmin();
  await ensureSchema();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const title = str(formData.get("title"));
  const body = str(formData.get("body"));
  const date = dateOrNull(formData.get("date")) ?? todayBD();
  const isPublic = formData.get("is_public") === "on";
  const pinned = formData.get("pinned") === "on";
  if (!title) redirect("/notices?err=required");
  const up = await saveUpload(formData.get("file"));
  if (up.error) redirect(`/notices?err=${up.error}`);
  const old = id ? (await sql`SELECT file_id FROM notices WHERE id = ${id}`)[0] : null;
  let fileId: number | null = old?.file_id ?? null;
  let oldToDelete: number | null = null;
  if (up.id) {
    oldToDelete = fileId;
    fileId = up.id;
  } else if (formData.get("file__remove") === "on") {
    oldToDelete = fileId;
    fileId = null;
  }
  if (id) {
    await sql`UPDATE notices SET title = ${title}, body = ${body}, date = ${date}, is_public = ${isPublic}, pinned = ${pinned},
      file_id = ${fileId} WHERE id = ${id}`;
  } else {
    await sql`INSERT INTO notices (title, body, date, is_public, pinned, created_by, file_id)
      VALUES (${title}, ${body}, ${date}, ${isPublic}, ${pinned}, ${user.id}, ${fileId})`;
  }
  await deleteMedia(oldToDelete);
  revalidatePath("/notices");
  revalidatePath("/");
  redirect("/notices?msg=saved");
}

export async function deleteNoticeAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) {
    const [old] = await db()`DELETE FROM notices WHERE id = ${id} RETURNING file_id`;
    if (old) await deleteMedia(old.file_id);
  }
  revalidatePath("/notices");
  revalidatePath("/");
  redirect("/notices?msg=deleted");
}
