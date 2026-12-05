"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { intOrNull, str } from "@/lib/format";
import { SETTING_KEYS } from "@/lib/settings";

export async function saveUserAction(formData: FormData) {
  const me = await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const name = str(formData.get("name"));
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  const role = str(formData.get("role")) === "admin" ? "admin" : "teacher";
  const teacherId = role === "teacher" ? intOrNull(formData.get("teacher_id")) : null;
  const active = str(formData.get("active")) !== "0";
  if (!name || !email) redirect("/users?err=required");
  if ((!id && password.length < 6) || (id && password && password.length < 6)) redirect("/users?err=passwordMin");
  // নিজেকে নিষ্ক্রিয় বা অ্যাডমিন থেকে সরানো যাবে না
  const safeRole = id === me.id ? "admin" : role;
  const safeActive = id === me.id ? true : active;

  let err = "";
  try {
    if (id) {
      await sql`UPDATE users SET name = ${name}, email = ${email}, role = ${safeRole}, teacher_id = ${teacherId},
        active = ${safeActive} WHERE id = ${id}`;
      if (password) {
        const hash = await bcrypt.hash(password, 10);
        await sql`UPDATE users SET password_hash = ${hash} WHERE id = ${id}`;
      }
    } else {
      const hash = await bcrypt.hash(password, 10);
      await sql`INSERT INTO users (name, email, password_hash, role, teacher_id)
        VALUES (${name}, ${email}, ${hash}, ${role}, ${teacherId})`;
    }
  } catch (e) {
    if ((e as { code?: string }).code === "23505") err = "duplicateEmail";
    else throw e;
  }
  if (err) redirect(`/users?err=${err}`);
  revalidatePath("/users");
  redirect("/users?msg=saved");
}

export async function deleteUserAction(formData: FormData) {
  const me = await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id === me.id) redirect("/users?err=cannotDeleteSelf");
  if (id) await db()`DELETE FROM users WHERE id = ${id}`;
  revalidatePath("/users");
  redirect("/users?msg=deleted");
}

export async function saveSettingsAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  // শুধু ফর্মে থাকা ঘরগুলো হালনাগাদ হবে
  const keys = SETTING_KEYS.filter((k) => formData.has(k));
  if (keys.length) {
    await sql.transaction(
      keys.map(
        (k) => sql`INSERT INTO settings (key, value) VALUES (${k}, ${str(formData.get(k))})
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      ),
    );
  }
  revalidatePath("/", "layout");
  redirect("/settings?msg=saved");
}
