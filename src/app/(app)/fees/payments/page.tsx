import Link from "next/link";
import { db, num } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n, type TKey } from "@/lib/i18n";
import { getClasses } from "@/lib/data";
import { currentMonthBD, fmtDate, fmtMonth, money, todayBD } from "@/lib/format";
import { deletePaymentAction } from "@/app/actions/finance";
import { FeeTabs } from "@/components/fee-tabs";
import { ConfirmButton, PrintButton } from "@/components/ui";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; class_id?: string }>;
}) {
  await requireAdmin();
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const isDate = (s?: string) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? "");
  const from = isDate(sp.from) ? sp.from! : `${currentMonthBD()}-01`;
  const to = isDate(sp.to) ? sp.to! : todayBD();
  const classId = parseInt(sp.class_id ?? "", 10) || null;

  const [classes, rows] = await Promise.all([
    getClasses(),
    db()`SELECT p.id, p.receipt_no, p.fee_name, p.month, p.amount, p.discount, p.paid, p.method,
        p.paid_date::text AS paid_date, s.name, s.admission_no, c.name AS class_name
      FROM fee_payments p JOIN students s ON s.id = p.student_id LEFT JOIN classes c ON c.id = s.class_id
      WHERE p.paid_date BETWEEN ${from} AND ${to} AND (${classId}::int IS NULL OR s.class_id = ${classId})
      ORDER BY p.paid_date DESC, p.id DESC LIMIT 1000`,
  ]);
  const total = rows.reduce((a, r) => a + num(r.paid), 0);
  const totalDiscount = rows.reduce((a, r) => a + num(r.discount), 0);

  return (
    <div className="space-y-5">
      <h1 className="page-title no-print">{t("fees")}</h1>
      <FeeTabs t={t} active="payments" />

      <form className="no-print card grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="label">{t("from")}</label>
          <input type="date" name="from" defaultValue={from} className="input" />
        </div>
        <div>
          <label className="label">{t("to")}</label>
          <input type="date" name="to" defaultValue={to} className="input" />
        </div>
        <div>
          <label className="label">{t("class")}</label>
          <select name="class_id" defaultValue={classId ?? ""} className="input">
            <option value="">{t("allClasses")}</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button className="btn-primary">{t("filter")}</button>
        <PrintButton label={t("print")} />
      </form>

      <div className="card print-area overflow-x-auto">
        <div className="mb-3 flex flex-wrap justify-between gap-2 text-sm">
          <span>{fmtDate(from, lang)} — {fmtDate(to, lang)}</span>
          <span>
            {t("discount")}: <b>{money(totalDiscount, lang)}</b> · {t("total")}: <b className="text-emerald-700">{money(total, lang)}</b>
          </span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>{t("receiptNo")}</th><th>{t("date")}</th><th>{t("student")}</th><th>{t("feeType")}</th>
              <th>{t("method")}</th><th className="text-right">{t("paid")}</th><th className="no-print"></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-slate-500">{t("noData")}</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.receipt_no}</td>
                <td className="whitespace-nowrap">{fmtDate(r.paid_date, lang)}</td>
                <td>
                  <div className="font-medium">{r.name}</div>
                  <div className="text-xs text-slate-500">{r.admission_no} · {r.class_name ?? ""}</div>
                </td>
                <td>{r.fee_name}{r.month ? ` (${fmtMonth(r.month, lang)})` : ""}</td>
                <td>{t(r.method as TKey)}</td>
                <td className="text-right font-semibold">{money(num(r.paid), lang)}</td>
                <td className="no-print whitespace-nowrap text-right">
                  <Link href={`/fees/receipt/${r.id}`} className="btn-secondary btn-sm">{t("receipt")}</Link>
                  <form action={deletePaymentAction} className="ml-1 inline">
                    <input type="hidden" name="id" value={r.id} />
                    <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
