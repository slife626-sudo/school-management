"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { SCHEMA_STATEMENTS } from "@/lib/schema";
import { createSessionToken, requireUser, SESSION_COOKIE } from "@/lib/auth";
import { str } from "@/lib/format";

async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function loginAction(formData: FormData) {
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  if (!email || !password) redirect("/login?err=required");

  const sql = db();
  const rows = await sql`SELECT id, name, email, password_hash, role, teacher_id
    FROM users WHERE lower(email) = ${email} AND active = true LIMIT 1`;
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash))) redirect("/login?err=invalidLogin");

  const token = await createSessionToken({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    teacherId: u.teacher_id,
  });
  await setSessionCookie(token);
  redirect("/dashboard");
}

export async function logoutAction() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/login");
}

export async function isSetupDone(): Promise<boolean> {
  const sql = db();
  const t = await sql`SELECT to_regclass('public.users') AS t`;
  if (!t[0]?.t) return false;
  const c = await sql`SELECT count(*)::int AS c FROM users`;
  return (c[0]?.c ?? 0) > 0;
}

export async function setupAction(formData: FormData) {
  if (await isSetupDone()) redirect("/login?err=setupDone");

  const schoolName = str(formData.get("school_name"));
  const name = str(formData.get("name"));
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  if (!schoolName || !name || !email) redirect("/setup?err=required");
  if (password.length < 6) redirect("/setup?err=passwordMin");

  const sql = db();
  for (const stmt of SCHEMA_STATEMENTS) {
    await sql.query(stmt);
  }
  // আবার যাচাই (একই সময়ে দুইবার সেটআপ ঠেকাতে)
  const c = await sql`SELECT count(*)::int AS c FROM users`;
  if ((c[0]?.c ?? 0) > 0) redirect("/login?err=setupDone");

  const hash = await bcrypt.hash(password, 10);
  await sql`INSERT INTO settings (key, value) VALUES ('school_name', ${schoolName})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  const ins = await sql`INSERT INTO users (name, email, password_hash, role)
    VALUES (${name}, ${email}, ${hash}, 'admin') RETURNING id`;

  const token = await createSessionToken({ id: ins[0].id, name, email, role: "admin", teacherId: null });
  await setSessionCookie(token);
  redirect("/dashboard?msg=saved");
}

export async function setLangAction(formData: FormData) {
  const lang = str(formData.get("lang")) === "en" ? "en" : "bn";
  const jar = await cookies();
  jar.set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

export async function changePasswordAction(formData: FormData) {
  const me = await requireUser();
  const current = str(formData.get("current"));
  const next = str(formData.get("password"));
  if (next.length < 6) redirect("/account?err=passwordMin");
  const sql = db();
  const rows = await sql`SELECT password_hash FROM users WHERE id = ${me.id}`;
  if (!rows[0] || !(await bcrypt.compare(current, rows[0].password_hash))) redirect("/account?err=wrongPassword");
  const hash = await bcrypt.hash(next, 10);
  await sql`UPDATE users SET password_hash = ${hash} WHERE id = ${me.id}`;
  redirect("/account?msg=saved");
}
