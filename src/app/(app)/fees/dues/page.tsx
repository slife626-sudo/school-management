import Link from "next/link";
import { db, num } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClasses } from "@/lib/data";
import { currentMonthBD, fmtMonth, fmtNum, money } from "@/lib/format";
import { FeeTabs } from "@/components/fee-tabs";
import { PrintButton } from "@/components/ui";

/** নির্বাচিত মাসে মাসিক ফি যারা দেয়নি তাদের তালিকা */
export default async function DuesPage({ searchParams }: { searchParams: Promise<{ month?: string; class_id?: string }> }) {
  await requireAdmin();
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(sp.month ?? "") ? sp.month! : currentMonthBD();
  const classId = parseInt(sp.class_id ?? "", 10) || null;

  const [classes, rows] = await Promise.all([
    getClasses(),
    db()`SELECT s.id, s.admission_no, s.name, s.roll, s.phone, c.name AS class_name, sec.name AS section_name,
          f.id AS fee_type_id, f.name AS fee_name, f.amount
        FROM students s
        JOIN fee_types f ON f.frequency = 'monthly' AND (f.class_id IS NULL OR f.class_id = s.class_id)
        LEFT JOIN classes c ON c.id = s.class_id
        LEFT JOIN sections sec ON sec.id = s.section_id
        WHERE s.status = 'active'
          AND to_char(s.admission_date, 'YYYY-MM') <= ${month}
          AND (${classId}::int IS NULL OR s.class_id = ${classId})
          AND NOT EXISTS (SELECT 1 FROM fee_payments p
            WHERE p.student_id = s.id AND p.fee_type_id = f.id AND p.month = ${month})
        ORDER BY c.sort_order NULLS LAST, sec.name NULLS LAST, s.roll NULLS LAST, s.name, f.name`,
  ]);

  // শিক্ষার্থী অনুযায়ী গ্রুপ
  const grouped = new Map<number, { s: (typeof rows)[number]; items: { name: string; amount: number }[] }>();
  for (const r of rows) {
    if (!grouped.has(r.id)) grouped.set(r.id, { s: r, items: [] });
    grouped.get(r.id)!.items.push({ name: r.fee_name, amount: num(r.amount) });
  }
  const list = [...grouped.values()];
  const totalDue = rows.reduce((a, r) => a + num(r.amount), 0);

  return (
    <div className="space-y-5">
      <h1 className="page-title no-print">{t("fees")}</h1>
      <FeeTabs t={t} active="dues" />

      <form className="no-print card grid items-end gap-3 sm:grid-cols-4">
        <div>
          <label className="label">{t("dueMonth")}</label>
          <input type="month" name="month" defaultValue={month} className="input" />
        </div>
        <div>
          <label className="label">{t("class")}</label>
          <select name="class_id" defaultValue={classId ?? ""} className="input">
            <option value="">{t("allClasses")}</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button className="btn-primary">{t("show")}</button>
        <PrintButton label={t("print")} />
      </form>

      <div className="card print-area overflow-x-auto">
        <div className="mb-3 flex flex-wrap justify-between gap-2">
          <h2 className="font-bold">{t("dues")} — {fmtMonth(month, lang)}</h2>
          <span className="text-sm">
            {t("students")}: <b>{fmtNum(list.length, lang)}</b> · {t("totalDue")}:{" "}
            <b className="text-red-600">{money(totalDue, lang)}</b>
          </span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>{t("admissionNo")}</th><th>{t("name")}</th><th>{t("class")}</th><th>{t("roll")}</th>
              <th>{t("phone")}</th><th>{t("feeType")}</th><th className="text-right">{t("dueAmount")}</th><th className="no-print"></th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={8} className="py-6 text-center text-slate-500">{t("noData")}</td></tr>}
            {list.map(({ s, items }) => (
              <tr key={s.id}>
                <td className="font-mono text-xs">{s.admission_no}</td>
                <td className="font-medium">{s.name}</td>
                <td>{s.class_name ?? "—"}{s.section_name ? ` (${s.section_name})` : ""}</td>
                <td>{s.roll ?? "—"}</td>
                <td>{s.phone || "—"}</td>
                <td className="text-xs">{items.map((i) => i.name).join(", ")}</td>
                <td className="text-right font-semibold text-red-600">
                  {money(items.reduce((a, i) => a + i.amount, 0), lang)}
                </td>
                <td className="no-print text-right">
                  <Link href={`/fees?student=${s.id}`} className="btn-primary btn-sm">{t("collectFee")}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
