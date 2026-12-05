import Link from "next/link";
import { db, num } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { currentMonthBD, fmtMonth, todayBD } from "@/lib/format";
import { collectFeeAction } from "@/app/actions/finance";
import { FeeTabs } from "@/components/fee-tabs";
import { FeeFields } from "@/components/fee-fields";
import { SubmitButton } from "@/components/ui";

export default async function FeesPage({ searchParams }: { searchParams: Promise<{ q?: string; student?: string }> }) {
  await requireAdmin();
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const studentId = parseInt(sp.student ?? "", 10) || null;
  const sql = db();
  const year = todayBD().slice(0, 4);

  const matches = q
    ? await sql`SELECT s.id, s.admission_no, s.name, s.roll, s.phone, c.name AS class_name, sec.name AS section_name
        FROM students s LEFT JOIN classes c ON c.id = s.class_id LEFT JOIN sections sec ON sec.id = s.section_id
        WHERE s.status = 'active' AND (s.admission_no ILIKE ${q + "%"} OR s.name ILIKE ${"%" + q + "%"} OR s.phone ILIKE ${"%" + q + "%"})
        ORDER BY s.name LIMIT 20`
    : [];

  const student = studentId
    ? (
        await sql`SELECT s.id, s.admission_no, s.name, s.roll, s.class_id, c.name AS class_name, sec.name AS section_name
          FROM students s LEFT JOIN classes c ON c.id = s.class_id LEFT JOIN sections sec ON sec.id = s.section_id
          WHERE s.id = ${studentId}`
      )[0]
    : null;

  const feeTypes = student
    ? (
        await sql`SELECT id, name, amount, frequency FROM fee_types
          WHERE class_id IS NULL OR class_id = ${student.class_id} ORDER BY frequency, name`
      ).map((f) => ({ id: f.id as number, name: f.name as string, amount: num(f.amount), frequency: f.frequency as string }))
    : [];
  const paidRows = student
    ? await sql`SELECT fee_type_id, month FROM fee_payments WHERE student_id = ${student.id} AND month LIKE ${year + "-%"}`
    : [];
  const paidKeys = paidRows.map((r) => `${r.fee_type_id}-${r.month}`);
  const monthlyTypes = feeTypes.filter((f) => f.frequency === "monthly");
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const nowMonth = currentMonthBD();

  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("fees")}</h1>
      <FeeTabs t={t} active="collect" />

      <form className="card flex gap-2">
        <input name="q" defaultValue={q} placeholder={t("findStudent")} className="input" autoFocus={!student} />
        <button className="btn-primary">{t("search")}</button>
      </form>

      {q && (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <tbody>
              {matches.length === 0 && <tr><td className="py-6 text-center text-slate-500">{t("noData")}</td></tr>}
              {matches.map((m) => (
                <tr key={m.id}>
                  <td className="font-mono text-xs">{m.admission_no}</td>
                  <td className="font-medium">{m.name}</td>
                  <td>{m.class_name}{m.section_name ? ` (${m.section_name})` : ""} — {t("roll")}: {m.roll ?? "—"}</td>
                  <td>{m.phone}</td>
                  <td className="text-right">
                    <Link href={`/fees?student=${m.id}`} className="btn-primary btn-sm">{t("select")}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!student && !q && <p className="text-sm text-slate-500">{t("selectStudentFirst")}</p>}

      {student && (
        <div className="grid gap-5 lg:grid-cols-5">
          <form action={collectFeeAction} className="card space-y-4 lg:col-span-3">
            <input type="hidden" name="student_id" value={student.id} />
            <div className="rounded-lg bg-brand-50 p-3 text-sm">
              <div className="text-base font-bold">{student.name}</div>
              <div className="text-slate-600">
                {t("admissionNo")}: {student.admission_no} · {t("class")}: {student.class_name ?? "—"}
                {student.section_name ? ` (${student.section_name})` : ""} · {t("roll")}: {student.roll ?? "—"}
              </div>
            </div>
            {feeTypes.length === 0 ? (
              <p className="text-sm text-amber-700">
                ⚠️ {t("noFeeTypes")} — <Link href="/fees/types" className="link">{t("feeTypes")}</Link>
              </p>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FeeFields
                    feeTypes={feeTypes}
                    paidKeys={paidKeys}
                    defaultMonth={nowMonth}
                    labels={{
                      feeType: t("feeType"),
                      month: t("month"),
                      amount: t("amount"),
                      discount: t("discount"),
                      payable: t("payable"),
                      select: t("select"),
                      alreadyPaid: t("alreadyPaid"),
                    }}
                  />
                  <div>
                    <label className="label">{t("method")}</label>
                    <select name="method" className="input" defaultValue="cash">
                      <option value="cash">{t("cash")}</option>
                      <option value="bkash">{t("bkash")}</option>
                      <option value="nagad">{t("nagad")}</option>
                      <option value="bank">{t("bank")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">{t("date")}</label>
                    <input type="date" name="paid_date" defaultValue={todayBD()} className="input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">{t("note")}</label>
                    <input name="note" className="input" />
                  </div>
                </div>
                <SubmitButton>💰 {t("collectFee")}</SubmitButton>
              </>
            )}
          </form>

          {monthlyTypes.length > 0 && (
            <div className="card lg:col-span-2">
              <h2 className="mb-3 font-bold">{t("monthly")} — {year}</h2>
              {monthlyTypes.map((f) => (
                <div key={f.id} className="mb-4">
                  <div className="mb-1.5 text-sm font-semibold">{f.name}</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {months.map((m) => {
                      const ok = paidKeys.includes(`${f.id}-${m}`);
                      const due = !ok && m <= nowMonth;
                      return (
                        <div
                          key={m}
                          className={`rounded px-1 py-1 text-center text-[11px] ${
                            ok ? "bg-emerald-100 text-emerald-800" : due ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          {fmtMonth(m, lang).split(" ")[0]} {ok ? "✓" : due ? "✕" : ""}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
