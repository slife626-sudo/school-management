"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { dateOrNull, intOrNull, numOr0, str, todayBD } from "@/lib/format";

/* ───────────── ফি-র ধরন ───────────── */

export async function saveFeeTypeAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const name = str(formData.get("name"));
  const amount = numOr0(formData.get("amount"));
  const frequency = str(formData.get("frequency")) === "one_time" ? "one_time" : "monthly";
  const classId = intOrNull(formData.get("class_id"));
  if (!name) redirect("/fees/types?err=required");
  if (id) {
    await sql`UPDATE fee_types SET name = ${name}, amount = ${amount}, frequency = ${frequency}, class_id = ${classId}
      WHERE id = ${id}`;
  } else {
    await sql`INSERT INTO fee_types (name, amount, frequency, class_id) VALUES (${name}, ${amount}, ${frequency}, ${classId})`;
  }
  revalidatePath("/fees");
  redirect("/fees/types?msg=saved");
}

export async function deleteFeeTypeAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM fee_types WHERE id = ${id}`;
  revalidatePath("/fees");
  redirect("/fees/types?msg=deleted");
}

/* ───────────── ফি আদায় ───────────── */

export async function collectFeeAction(formData: FormData) {
  const user = await requireAdmin();
  const sql = db();
  const studentId = intOrNull(formData.get("student_id"));
  const feeTypeId = intOrNull(formData.get("fee_type_id"));
  const back = `/fees?student=${studentId ?? ""}`;
  if (!studentId || !feeTypeId) redirect(back + "&err=required");

  const [ft] = await sql`SELECT id, name, frequency FROM fee_types WHERE id = ${feeTypeId}`;
  if (!ft) redirect(back + "&err=required");

  const monthRaw = str(formData.get("month"));
  const month = ft.frequency === "monthly" && /^\d{4}-\d{2}$/.test(monthRaw) ? monthRaw : "";
  if (ft.frequency === "monthly" && !month) redirect(back + "&err=required");

  const amount = numOr0(formData.get("amount"));
  const discount = Math.min(numOr0(formData.get("discount")), amount);
  const paid = Math.max(0, amount - discount);
  const method = str(formData.get("method")) || "cash";
  const note = str(formData.get("note"));
  const paidDate = dateOrNull(formData.get("paid_date")) ?? todayBD();
  if (amount <= 0) redirect(back + "&err=required");

  // একই মাসের একই ফি দুইবার নেওয়া ঠেকানো
  const dup = month
    ? await sql`SELECT 1 FROM fee_payments WHERE student_id = ${studentId} AND fee_type_id = ${feeTypeId} AND month = ${month}`
    : [];
  if (dup.length) redirect(back + "&err=alreadyPaid");

  let newId = 0;
  for (let attempt = 0; attempt < 3 && !newId; attempt++) {
    const [n] = await sql`SELECT COALESCE(max(id),0) + 1 + ${attempt}::int AS n FROM fee_payments`;
    const receiptNo = `R${paidDate.slice(0, 4)}-${String(n.n).padStart(5, "0")}`;
    try {
      const [r] = await sql`INSERT INTO fee_payments
        (receipt_no, student_id, fee_type_id, fee_name, month, amount, discount, paid, method, note, paid_date, received_by)
        VALUES (${receiptNo}, ${studentId}, ${feeTypeId}, ${ft.name}, ${month}, ${amount}, ${discount}, ${paid},
          ${method}, ${note}, ${paidDate}, ${user.id})
        RETURNING id`;
      newId = r.id;
    } catch (e) {
      if ((e as { code?: string }).code !== "23505") throw e;
    }
  }
  if (!newId) redirect(back + "&err=errorGeneric");
  revalidatePath("/fees");
  redirect(`/fees/receipt/${newId}?msg=saved`);
}

export async function deletePaymentAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM fee_payments WHERE id = ${id}`;
  revalidatePath("/fees");
  redirect("/fees/payments?msg=deleted");
}

/* ───────────── আয়-ব্যয় ───────────── */

export async function saveExpenseAction(formData: FormData) {
  const user = await requireAdmin();
  const title = str(formData.get("title"));
  const amount = numOr0(formData.get("amount"));
  const category = str(formData.get("category"));
  const date = dateOrNull(formData.get("date")) ?? todayBD();
  const note = str(formData.get("note"));
  if (!title || amount <= 0) redirect("/accounts?err=required");
  await db()`INSERT INTO expenses (title, category, amount, date, note, created_by)
    VALUES (${title}, ${category}, ${amount}, ${date}, ${note}, ${user.id})`;
  revalidatePath("/accounts");
  redirect(`/accounts?month=${date.slice(0, 7)}&msg=saved`);
}

export async function deleteExpenseAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM expenses WHERE id = ${id}`;
  revalidatePath("/accounts");
  redirect("/accounts?msg=deleted");
}

export async function saveIncomeAction(formData: FormData) {
  const user = await requireAdmin();
  const title = str(formData.get("title"));
  const amount = numOr0(formData.get("amount"));
  const date = dateOrNull(formData.get("date")) ?? todayBD();
  const note = str(formData.get("note"));
  if (!title || amount <= 0) redirect("/accounts?err=required");
  await db()`INSERT INTO other_income (title, amount, date, note, created_by)
    VALUES (${title}, ${amount}, ${date}, ${note}, ${user.id})`;
  revalidatePath("/accounts");
  redirect(`/accounts?month=${date.slice(0, 7)}&msg=saved`);
}

export async function deleteIncomeAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM other_income WHERE id = ${id}`;
  revalidatePath("/accounts");
  redirect("/accounts?msg=deleted");
}

