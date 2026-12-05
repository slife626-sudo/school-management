import Link from "next/link";
import { notFound } from "next/navigation";
import { db, num } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n, type TKey } from "@/lib/i18n";
import { fmtDate, fmtMonth, fmtNum, fmtYear, money, todayBD } from "@/lib/format";
import { deleteStudentAction } from "@/app/actions/school";
import { ConfirmButton, PrintButton } from "@/components/ui";

export default async function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { lang, t } = await getI18n();
  const id = parseInt((await params).id, 10);
  if (!id) notFound();
  const sql = db();
  const year = todayBD().slice(0, 4);

  const rows = await sql`SELECT s.*, s.dob::text AS dob, s.admission_date::text AS admission_date,
      c.name AS class_name, sec.name AS section_name
    FROM students s LEFT JOIN classes c ON c.id = s.class_id LEFT JOIN sections sec ON sec.id = s.section_id
    WHERE s.id = ${id}`;
  const s = rows[0];
  if (!s) notFound();

  const [att, fees, exams] = await Promise.all([
    sql`SELECT status, count(*)::int AS c FROM attendance
        WHERE student_id = ${id} AND to_char(date,'YYYY') = ${year} GROUP BY status`,
    user.role === "admin"
      ? sql`SELECT id, receipt_no, fee_name, month, paid, paid_date::text AS paid_date FROM fee_payments
          WHERE student_id = ${id} ORDER BY paid_date DESC, id DESC LIMIT 50`
      : Promise.resolve([]),
    sql`SELECT DISTINCT e.id, e.name, e.year FROM marks m JOIN exams e ON e.id = m.exam_id
        WHERE m.student_id = ${id} ORDER BY e.year DESC, e.id DESC`,
  ]);
  const attMap = Object.fromEntries(att.map((r) => [r.status, r.c as number]));
  const attTotal = att.reduce((a, r) => a + (r.c as number), 0);
  const presentish = (attMap.present ?? 0) + (attMap.late ?? 0);

  const info: [TKey, string][] = [
    ["admissionNo", s.admission_no],
    ["class", `${s.class_name ?? "—"}${s.section_name ? ` (${s.section_name})` : ""}`],
    ["roll", s.roll ?? "—"],
    ["fatherName", s.father_name || "—"],
    ["motherName", s.mother_name || "—"],
    ["dob", fmtDate(s.dob, lang)],
    ["gender", s.gender ? t(s.gender as TKey) : "—"],
    ["bloodGroup", s.blood_group || "—"],
    ["religion", s.religion || "—"],
    ["guardianPhone", s.phone || "—"],
    ["admissionDate", fmtDate(s.admission_date, lang)],
    ["status", s.status === "active" ? t("active") : t("inactive")],
    ["address", s.address || "—"],
  ];

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{t("studentProfile")}</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/students" className="btn-secondary">← {t("back")}</Link>
          <PrintButton label={t("print")} />
          {user.role === "admin" && (
            <>
              <Link href={`/fees?student=${s.id}`} className="btn-secondary">💳 {t("collectFee")}</Link>
              <Link href={`/students/${s.id}/edit`} className="btn-primary">{t("edit")}</Link>
              <form action={deleteStudentAction}>
                <input type="hidden" name="id" value={s.id} />
                <ConfirmButton message={t("confirmDelete")} className="btn-danger">{t("delete")}</ConfirmButton>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="card print-area">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">
            {s.name.slice(0, 1)}
          </div>
          <div>
            <div className="text-xl font-bold">{s.name}</div>
            <div className="text-sm text-slate-500">{t("admissionNo")}: {s.admission_no}</div>
          </div>
        </div>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {info.map(([k, v]) => (
            <div key={k} className={k === "address" ? "sm:col-span-2 lg:col-span-3" : ""}>
              <dt className="text-xs text-slate-500">{t(k)}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-bold">{t("attendanceSummary")}</h2>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {(["present", "absent", "late", "leave"] as const).map((k) => (
              <div key={k} className="rounded-lg bg-slate-50 p-3 text-center">
                <div className="text-xs text-slate-500">{t(k)}</div>
                <div className="text-lg font-bold">{fmtNum(attMap[k] ?? 0, lang)}</div>
              </div>
            ))}
          </div>
          {attTotal > 0 && (
            <p className="mt-3 text-sm">
              {t("percentage")}: <b>{fmtNum(Math.round((presentish / attTotal) * 100), lang)}%</b>
            </p>
          )}
        </div>

        <div className="card">
          <h2 className="mb-3 font-bold">{t("results")}</h2>
          {exams.length === 0 ? (
            <p className="text-sm text-slate-500">{t("noData")}</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {exams.map((e) => (
                <li key={e.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span>{e.name} — {fmtYear(e.year, lang)}</span>
                  <Link href={`/exams/${e.id}/marksheet/${s.id}`} className="link">{t("marksheet")} →</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {user.role === "admin" && (
        <div className="card overflow-x-auto">
          <h2 className="mb-3 font-bold">{t("feeHistory")}</h2>
          {fees.length === 0 ? (
            <p className="text-sm text-slate-500">{t("noData")}</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>{t("receiptNo")}</th><th>{t("feeType")}</th><th>{t("month")}</th>
                  <th>{t("date")}</th><th className="text-right">{t("paid")}</th><th></th>
                </tr>
              </thead>
              <tbody>
                {fees.map((f) => (
                  <tr key={f.id}>
                    <td className="font-mono text-xs">{f.receipt_no}</td>
                    <td>{f.fee_name}</td>
                    <td>{f.month ? fmtMonth(f.month, lang) : "—"}</td>
                    <td>{fmtDate(f.paid_date, lang)}</td>
                    <td className="text-right font-semibold">{money(num(f.paid), lang)}</td>
                    <td className="text-right"><Link href={`/fees/receipt/${f.id}`} className="link text-xs">{t("receipt")}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
