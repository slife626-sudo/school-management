import { db, num } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { currentMonthBD, fmtDate, fmtMonth, money, todayBD } from "@/lib/format";
import { deleteExpenseAction, deleteIncomeAction, saveExpenseAction, saveIncomeAction } from "@/app/actions/finance";
import { ConfirmButton, PrintButton } from "@/components/ui";

export default async function AccountsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireAdmin();
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(sp.month ?? "") ? sp.month! : currentMonthBD();
  const year = month.slice(0, 4);
  const sql = db();

  const [expenses, incomes, yearly] = await Promise.all([
    sql`SELECT id, title, category, amount, date::text AS date, note FROM expenses
        WHERE to_char(date,'YYYY-MM') = ${month} ORDER BY date DESC, id DESC`,
    sql`SELECT id, title, amount, date::text AS date, note FROM other_income
        WHERE to_char(date,'YYYY-MM') = ${month} ORDER BY date DESC, id DESC`,
    sql`SELECT m.ym,
          (SELECT COALESCE(sum(paid),0) FROM fee_payments WHERE to_char(paid_date,'YYYY-MM') = m.ym) AS fee,
          (SELECT COALESCE(sum(amount),0) FROM other_income WHERE to_char(date,'YYYY-MM') = m.ym) AS other,
          (SELECT COALESCE(sum(amount),0) FROM expenses WHERE to_char(date,'YYYY-MM') = m.ym) AS expense
        FROM (SELECT ${year}::text || '-' || lpad(g::text, 2, '0') AS ym FROM generate_series(1,12) g) m
        ORDER BY m.ym`,
  ]);
  const cur = yearly.find((y) => y.ym === month);
  const fee = num(cur?.fee), other = num(cur?.other), expense = num(cur?.expense);
  const yt = yearly.reduce(
    (a, y) => ({ fee: a.fee + num(y.fee), other: a.other + num(y.other), expense: a.expense + num(y.expense) }),
    { fee: 0, other: 0, expense: 0 },
  );
  const defDate = month === currentMonthBD() ? todayBD() : `${month}-01`;

  const stat = (label: string, v: number, cls: string) => (
    <div className="card">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-xl font-bold ${cls}`}>{money(v, lang)}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <h1 className="page-title">{t("accounts")}</h1>
        <form className="flex gap-2">
          <input type="month" name="month" defaultValue={month} className="input" />
          <button className="btn-primary">{t("show")}</button>
          <PrintButton label={t("print")} />
        </form>
      </div>

      <h2 className="font-bold">{t("summary")} — {fmtMonth(month, lang)}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stat(t("feeIncome"), fee, "text-emerald-700")}
        {stat(t("otherIncome"), other, "text-emerald-700")}
        {stat(t("expense"), expense, "text-red-600")}
        {stat(t("balance"), fee + other - expense, fee + other - expense >= 0 ? "text-brand-700" : "text-red-600")}
      </div>

      <div className="no-print grid gap-6 lg:grid-cols-2">
        <form action={saveExpenseAction} className="card space-y-3">
          <h3 className="font-bold text-red-700">➖ {t("addExpense")}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="title" required placeholder={`${t("title")} *`} className="input" />
            <input name="category" placeholder={`${t("category")} (বেতন, বিদ্যুৎ, ভাড়া...)`} className="input" list="exp-cats" />
            <input name="amount" type="number" min={0} step="0.01" required placeholder={`${t("amount")} *`} className="input" />
            <input name="date" type="date" defaultValue={defDate} className="input" />
            <input name="note" placeholder={t("note")} className="input sm:col-span-2" />
          </div>
          <datalist id="exp-cats">
            {["শিক্ষক বেতন", "বিদ্যুৎ বিল", "বাড়ি ভাড়া", "স্টেশনারি", "রক্ষণাবেক্ষণ", "পরীক্ষা খরচ", "অন্যান্য"].map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <button className="btn-danger">{t("addExpense")}</button>
        </form>
        <form action={saveIncomeAction} className="card space-y-3">
          <h3 className="font-bold text-emerald-700">➕ {t("addIncome")}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="title" required placeholder={`${t("title")} *`} className="input" />
            <input name="amount" type="number" min={0} step="0.01" required placeholder={`${t("amount")} *`} className="input" />
            <input name="date" type="date" defaultValue={defDate} className="input" />
            <input name="note" placeholder={t("note")} className="input" />
          </div>
          <button className="btn-primary">{t("addIncome")}</button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[
          { title: t("expenses"), rows: expenses, del: deleteExpenseAction, cls: "text-red-600" },
          { title: t("otherIncome"), rows: incomes, del: deleteIncomeAction, cls: "text-emerald-700" },
        ].map((block) => (
          <div key={block.title} className="card overflow-x-auto">
            <h3 className="mb-3 font-bold">{block.title}</h3>
            <table className="table">
              <tbody>
                {block.rows.length === 0 && <tr><td className="py-4 text-center text-slate-500">{t("noData")}</td></tr>}
                {block.rows.map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap text-xs">{fmtDate(r.date, lang)}</td>
                    <td>
                      <div className="font-medium">{r.title}</div>
                      <div className="text-xs text-slate-500">{[r.category, r.note].filter(Boolean).join(" · ")}</div>
                    </td>
                    <td className={`text-right font-semibold ${block.cls}`}>{money(num(r.amount), lang)}</td>
                    <td className="no-print text-right">
                      <form action={block.del}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <h3 className="mb-3 font-bold">{t("summary")} — {year}</h3>
        <table className="table">
          <thead>
            <tr>
              <th>{t("month")}</th><th className="text-right">{t("feeIncome")}</th><th className="text-right">{t("otherIncome")}</th>
              <th className="text-right">{t("expense")}</th><th className="text-right">{t("balance")}</th>
            </tr>
          </thead>
          <tbody>
            {yearly.map((y) => {
              const b = num(y.fee) + num(y.other) - num(y.expense);
              return (
                <tr key={y.ym} className={y.ym === month ? "bg-brand-50" : ""}>
                  <td>{fmtMonth(y.ym, lang)}</td>
                  <td className="text-right">{money(num(y.fee), lang)}</td>
                  <td className="text-right">{money(num(y.other), lang)}</td>
                  <td className="text-right">{money(num(y.expense), lang)}</td>
                  <td className={`text-right font-semibold ${b < 0 ? "text-red-600" : ""}`}>{money(b, lang)}</td>
                </tr>
              );
            })}
            <tr className="font-bold">
              <td>{t("total")}</td>
              <td className="text-right">{money(yt.fee, lang)}</td>
              <td className="text-right">{money(yt.other, lang)}</td>
              <td className="text-right">{money(yt.expense, lang)}</td>
              <td className="text-right">{money(yt.fee + yt.other - yt.expense, lang)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
