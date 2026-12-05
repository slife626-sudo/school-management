import Link from "next/link";
import { db, num } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { currentMonthBD, fmtDate, fmtNum, money, todayBD } from "@/lib/format";

export default async function DashboardPage() {
  const user = await requireUser();
  const { lang, t } = await getI18n();
  const sql = db();
  const today = todayBD();
  const month = currentMonthBD();
  const isAdmin = user.role === "admin";
  await ensureSchema();

  const [stu, tea, att, col, exp, byClass, recent, notices] = await Promise.all([
    sql`SELECT count(*)::int AS c FROM students WHERE status = 'active'`,
    sql`SELECT count(*)::int AS c FROM teachers WHERE status = 'active'`,
    sql`SELECT count(*)::int AS marked,
          count(*) FILTER (WHERE status IN ('present','late'))::int AS present
        FROM attendance WHERE date = ${today}`,
    sql`SELECT COALESCE(sum(paid),0) AS s FROM fee_payments WHERE to_char(paid_date,'YYYY-MM') = ${month}`,
    sql`SELECT COALESCE(sum(amount),0) AS s FROM expenses WHERE to_char(date,'YYYY-MM') = ${month}`,
    sql`SELECT c.name, count(s.id)::int AS c FROM classes c
        LEFT JOIN students s ON s.class_id = c.id AND s.status = 'active'
        GROUP BY c.id ORDER BY c.sort_order, c.id`,
    isAdmin
      ? sql`SELECT p.id, p.receipt_no, p.fee_name, p.paid, p.paid_date::text AS paid_date, s.name
          FROM fee_payments p JOIN students s ON s.id = p.student_id
          ORDER BY p.id DESC LIMIT 8`
      : Promise.resolve([]),
    sql`SELECT id, title, date::text AS date, pinned FROM notices ORDER BY pinned DESC, date DESC, id DESC LIMIT 5`,
  ]);

  const marked = att[0].marked as number;
  const present = att[0].present as number;
  const maxClass = Math.max(1, ...byClass.map((r) => r.c as number));

  const stats = [
    { label: t("totalStudents"), value: fmtNum(stu[0].c, lang), icon: "🎓", color: "bg-blue-50 text-blue-700" },
    { label: t("totalTeachers"), value: fmtNum(tea[0].c, lang), icon: "👩‍🏫", color: "bg-violet-50 text-violet-700" },
    {
      label: t("todayAttendance"),
      value: marked ? `${fmtNum(present, lang)} / ${fmtNum(marked, lang)}` : t("notMarked"),
      icon: "📝",
      color: "bg-emerald-50 text-emerald-700",
    },
    ...(isAdmin
      ? [
          { label: t("monthCollection"), value: money(num(col[0].s), lang), icon: "💰", color: "bg-amber-50 text-amber-700" },
          { label: t("monthExpense"), value: money(num(exp[0].s), lang), icon: "🧾", color: "bg-rose-50 text-rose-700" },
        ]
      : []),
  ];

  const quick = [
    { href: "/attendance", label: t("takeAttendance"), icon: "📝" },
    { href: "/exams", label: t("enterMarks"), icon: "✍️" },
    ...(isAdmin
      ? [
          { href: "/students/new", label: t("newStudent"), icon: "➕" },
          { href: "/fees", label: t("collectFee"), icon: "💳" },
          { href: "/notices", label: t("addNotice"), icon: "📢" },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <h1 className="page-title">{t("dashboard")}</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center gap-4">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${s.color}`}>{s.icon}</span>
            <div className="min-w-0">
              <div className="text-xs text-slate-500">{s.label}</div>
              <div className="truncate text-lg font-bold">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {quick.map((q) => (
          <Link key={q.href} href={q.href} className="btn-secondary">
            {q.icon} {q.label}
          </Link>
        ))}
      </div>

      {notices.length > 0 && (
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">📢 {t("latestNotices")}</h2>
            <Link href="/notices" className="link text-sm">{t("viewAll")} →</Link>
          </div>
          <ul className="divide-y divide-slate-100 text-sm">
            {notices.map((n) => (
              <li key={n.id} className="flex items-center justify-between gap-3 py-2">
                <span className="font-medium">{n.pinned && "📌 "}{n.title}</span>
                <span className="shrink-0 text-xs text-slate-500">{fmtDate(n.date, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 font-bold">{t("classWiseStudents")}</h2>
          {byClass.length === 0 && <p className="text-sm text-slate-500">{t("noData")}</p>}
          <div className="space-y-2.5">
            {byClass.map((r) => (
              <div key={r.name} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 truncate">{r.name}</span>
                <div className="h-3 flex-1 rounded-full bg-slate-100">
                  <div className="h-3 rounded-full bg-brand-500" style={{ width: `${(r.c / maxClass) * 100}%` }} />
                </div>
                <span className="w-10 text-right font-semibold">{fmtNum(r.c, lang)}</span>
              </div>
            ))}
          </div>
        </div>

        {isAdmin && (
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">{t("recentPayments")}</h2>
              <Link href="/fees/payments" className="link text-sm">{t("view")} →</Link>
            </div>
            {recent.length === 0 ? (
              <p className="text-sm text-slate-500">{t("noData")}</p>
            ) : (
              <table className="table">
                <tbody>
                  {recent.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-slate-500">{p.fee_name} · {fmtDate(p.paid_date, lang)}</div>
                      </td>
                      <td className="text-right font-semibold">{money(num(p.paid), lang)}</td>
                      <td className="text-right">
                        <Link href={`/fees/receipt/${p.id}`} className="link text-xs">{t("receipt")}</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
