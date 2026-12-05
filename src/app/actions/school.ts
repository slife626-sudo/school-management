"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/auth";
import { dateOrNull, intOrNull, numOr0, str, todayBD } from "@/lib/format";
import { ensureSchema } from "@/lib/migrate";
import { deleteMedia, saveUpload } from "@/lib/media";

function isUniqueViolation(e: unknown) {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "23505";
}

/** শাখাটি সত্যিই ওই ক্লাসের কিনা যাচাই */
async function validSection(classId: number | null, sectionId: number | null) {
  if (!classId || !sectionId) return null;
  const r = await db()`SELECT id FROM sections WHERE id = ${sectionId} AND class_id = ${classId}`;
  return r.length ? sectionId : null;
}

/* ───────────── শিক্ষার্থী ───────────── */

export async function saveStudentAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const name = str(formData.get("name"));
  const classId = intOrNull(formData.get("class_id"));
  if (!name || !classId) redirect(id ? `/students/${id}/edit?err=required` : "/students/new?err=required");

  const sectionId = await validSection(classId, intOrNull(formData.get("section_id")));
  let admissionNo = str(formData.get("admission_no"));
  if (!admissionNo) {
    const r = await sql`SELECT COALESCE(max(id),0) + 1 AS n FROM students`;
    admissionNo = `${todayBD().slice(0, 4)}${String(r[0].n).padStart(4, "0")}`;
  }
  const v = {
    father: str(formData.get("father_name")),
    mother: str(formData.get("mother_name")),
    dob: dateOrNull(formData.get("dob")),
    gender: str(formData.get("gender")),
    blood: str(formData.get("blood_group")),
    religion: str(formData.get("religion")),
    phone: str(formData.get("phone")),
    address: str(formData.get("address")),
    roll: intOrNull(formData.get("roll")),
    admissionDate: dateOrNull(formData.get("admission_date")) ?? todayBD(),
    status: str(formData.get("status")) === "inactive" ? "inactive" : "active",
  };

  let newId = id;
  let err = "";
  try {
    if (id) {
      await sql`UPDATE students SET admission_no = ${admissionNo}, name = ${name}, father_name = ${v.father},
        mother_name = ${v.mother}, dob = ${v.dob}, gender = ${v.gender}, blood_group = ${v.blood},
        religion = ${v.religion}, phone = ${v.phone}, address = ${v.address}, class_id = ${classId},
        section_id = ${sectionId}, roll = ${v.roll}, admission_date = ${v.admissionDate}, status = ${v.status}
        WHERE id = ${id}`;
    } else {
      const r = await sql`INSERT INTO students (admission_no, name, father_name, mother_name, dob, gender,
        blood_group, religion, phone, address, class_id, section_id, roll, admission_date, status)
        VALUES (${admissionNo}, ${name}, ${v.father}, ${v.mother}, ${v.dob}, ${v.gender}, ${v.blood},
        ${v.religion}, ${v.phone}, ${v.address}, ${classId}, ${sectionId}, ${v.roll}, ${v.admissionDate}, ${v.status})
        RETURNING id`;
      newId = r[0].id;
    }
  } catch (e) {
    if (isUniqueViolation(e)) err = "duplicateAdmission";
    else throw e;
  }
  if (err) redirect(id ? `/students/${id}/edit?err=${err}` : `/students/new?err=${err}`);
  revalidatePath("/students");
  redirect(`/students/${newId}?msg=saved`);
}

export async function deleteStudentAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM students WHERE id = ${id}`;
  revalidatePath("/students");
  redirect("/students?msg=deleted");
}

/* ───────────── শিক্ষক ───────────── */

export async function saveTeacherAction(formData: FormData) {
  await requireAdmin();
  await ensureSchema();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const name = str(formData.get("name"));
  const back = id ? `/teachers/${id}` : "/teachers/new";
  if (!name) redirect(`${back}?err=required`);
  const v = {
    designation: str(formData.get("designation")),
    phone: str(formData.get("phone")),
    email: str(formData.get("email")),
    subject: str(formData.get("subject")),
    qualification: str(formData.get("qualification")),
    joinDate: dateOrNull(formData.get("join_date")),
    salary: numOr0(formData.get("salary")),
    address: str(formData.get("address")),
    status: str(formData.get("status")) === "inactive" ? "inactive" : "active",
    showPublic: formData.get("show_public") === "on",
    publicOrder: intOrNull(formData.get("public_order")) ?? 0,
  };
  const up = await saveUpload(formData.get("photo"), { imageOnly: true });
  if (up.error) redirect(`${back}?err=${up.error}`);
  const old = id ? (await sql`SELECT photo_id FROM teachers WHERE id = ${id}`)[0] : null;
  let photoId: number | null = old?.photo_id ?? null;
  let oldToDelete: number | null = null;
  if (up.id) {
    oldToDelete = photoId;
    photoId = up.id;
  } else if (formData.get("photo__remove") === "on") {
    oldToDelete = photoId;
    photoId = null;
  }
  if (id) {
    await sql`UPDATE teachers SET name = ${name}, designation = ${v.designation}, phone = ${v.phone},
      email = ${v.email}, subject = ${v.subject}, qualification = ${v.qualification}, join_date = ${v.joinDate},
      salary = ${v.salary}, address = ${v.address}, status = ${v.status}, photo_id = ${photoId},
      show_public = ${v.showPublic}, public_order = ${v.publicOrder} WHERE id = ${id}`;
  } else {
    await sql`INSERT INTO teachers (name, designation, phone, email, subject, qualification, join_date, salary, address,
      status, photo_id, show_public, public_order)
      VALUES (${name}, ${v.designation}, ${v.phone}, ${v.email}, ${v.subject}, ${v.qualification}, ${v.joinDate},
      ${v.salary}, ${v.address}, ${v.status}, ${photoId}, ${v.showPublic}, ${v.publicOrder})`;
  }
  await deleteMedia(oldToDelete);
  revalidatePath("/teachers");
  revalidatePath("/", "layout");
  redirect("/teachers?msg=saved");
}

export async function deleteTeacherAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM teachers WHERE id = ${id}`;
  revalidatePath("/teachers");
  redirect("/teachers?msg=deleted");
}

/* ───────────── ক্লাস / শাখা / বিষয় ───────────── */

export async function saveClassAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const name = str(formData.get("name"));
  const order = intOrNull(formData.get("sort_order")) ?? 0;
  if (!name) redirect("/classes?err=required");
  if (id) await sql`UPDATE classes SET name = ${name}, sort_order = ${order} WHERE id = ${id}`;
  else await sql`INSERT INTO classes (name, sort_order) VALUES (${name}, ${order})`;
  revalidatePath("/classes");
  redirect("/classes?msg=saved");
}

export async function deleteClassAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM classes WHERE id = ${id}`;
  revalidatePath("/classes");
  redirect("/classes?msg=deleted");
}

export async function saveSectionAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const classId = intOrNull(formData.get("class_id"));
  const name = str(formData.get("name"));
  const teacherId = intOrNull(formData.get("class_teacher_id"));
  if (!name || (!id && !classId)) redirect("/classes?err=required");
  if (id) await sql`UPDATE sections SET name = ${name}, class_teacher_id = ${teacherId} WHERE id = ${id}`;
  else await sql`INSERT INTO sections (class_id, name, class_teacher_id) VALUES (${classId}, ${name}, ${teacherId})`;
  revalidatePath("/classes");
  redirect(`/classes?msg=saved#class-${classId ?? ""}`);
}

export async function deleteSectionAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM sections WHERE id = ${id}`;
  revalidatePath("/classes");
  redirect("/classes?msg=deleted");
}

export async function saveSubjectAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const classId = intOrNull(formData.get("class_id"));
  const name = str(formData.get("name"));
  const code = str(formData.get("code"));
  const full = intOrNull(formData.get("full_marks")) ?? 100;
  const pass = intOrNull(formData.get("pass_marks")) ?? 33;
  const order = intOrNull(formData.get("sort_order")) ?? 0;
  if (!name || (!id && !classId) || full <= 0 || pass < 0 || pass > full) redirect("/classes?err=required");
  if (id) {
    await sql`UPDATE subjects SET name = ${name}, code = ${code}, full_marks = ${full}, pass_marks = ${pass},
      sort_order = ${order} WHERE id = ${id}`;
  } else {
    await sql`INSERT INTO subjects (class_id, name, code, full_marks, pass_marks, sort_order)
      VALUES (${classId}, ${name}, ${code}, ${full}, ${pass}, ${order})`;
  }
  revalidatePath("/classes");
  redirect(`/classes?msg=saved#class-${classId ?? ""}`);
}

export async function deleteSubjectAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM subjects WHERE id = ${id}`;
  revalidatePath("/classes");
  redirect("/classes?msg=deleted");
}

/* ───────────── হাজিরা ───────────── */

const ATT = new Set(["present", "absent", "late", "leave"]);

export async function saveAttendanceAction(formData: FormData) {
  const user = await requireUser();
  const sql = db();
  const date = dateOrNull(formData.get("date"));
  const classId = intOrNull(formData.get("class_id"));
  const sectionId = intOrNull(formData.get("section_id"));
  const ids = str(formData.get("student_ids"))
    .split(",")
    .map((x) => parseInt(x, 10))
    .filter((n) => Number.isFinite(n));
  const back = `/attendance?class_id=${classId ?? ""}&section_id=${sectionId ?? ""}&date=${date ?? ""}`;
  if (!date || !classId) redirect(back + "&err=required");

  const queries = [];
  for (const sid of ids) {
    const st = str(formData.get(`s_${sid}`));
    if (!ATT.has(st)) continue;
    queries.push(sql`INSERT INTO attendance (student_id, date, status, marked_by)
      VALUES (${sid}, ${date}, ${st}, ${user.id})
      ON CONFLICT (student_id, date) DO UPDATE SET status = EXCLUDED.status, marked_by = EXCLUDED.marked_by`);
  }
  if (queries.length) await sql.transaction(queries);
  revalidatePath("/attendance");
  redirect(back + "&msg=saved");
}
