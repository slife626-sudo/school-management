import Link from "next/link";
import { notFound } from "next/navigation";
import { db, num } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n, type Lang, type T, type TKey } from "@/lib/i18n";
import { getSettings, type Settings } from "@/lib/settings";
import { fmtDate, fmtMonth, money } from "@/lib/format";
import { PrintButton } from "@/components/ui";
import type { Row } from "@/lib/db";

function ReceiptCopy({ p, s, t, lang, copy }: { p: Row; s: Settings; t: T; lang: Lang; copy: string }) {
  return (
    <div className="card print-area border-2 border-dashed border-slate-300">
      <div className="mb-3 flex items-start justify-between border-b border-slate-300 pb-3">
        <div>
          <div className="text-lg font-bold">{s.school_name}</div>
          {s.address && <div className="text-xs">{s.address}</div>}
          {s.phone && <div className="text-xs">{t("phone")}: {s.phone}</div>}
        </div>
        <div className="text-right">
          <div className="rounded bg-slate-800 px-3 py-1 text-sm font-bold text-white">{t("moneyReceipt")}</div>
          <div className="mt-1 text-[10px] text-slate-500">{copy}</div>
        </div>
      </div>
      <div className="mb-3 grid grid-cols-2 gap-1 text-sm">
        <div>{t("receiptNo")}: <b className="font-mono">{p.receipt_no}</b></div>
        <div className="text-right">{t("date")}: <b>{fmtDate(p.paid_date, lang)}</b></div>
        <div>{t("name")}: <b>{p.name}</b></div>
        <div className="text-right">{t("admissionNo")}: {p.admission_no}</div>
        <div>{t("class")}: {p.class_name ?? "—"}{p.section_name ? ` (${p.section_name})` : ""}</div>
        <div className="text-right">{t("roll")}: {p.roll ?? "—"}</div>
      </div>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-300 px-2 py-1 text-left">{t("feeType")}</th>
            <th className="border border-slate-300 px-2 py-1 text-right">{t("amount")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-slate-300 px-2 py-1">
              {p.fee_name}{p.month ? ` — ${fmtMonth(p.month, lang)}` : ""}
            </td>
            <td className="border border-slate-300 px-2 py-1 text-right">{money(num(p.amount), lang)}</td>
          </tr>
          {num(p.discount) > 0 && (
            <tr>
              <td className="border border-slate-300 px-2 py-1">{t("discount")}</td>
              <td className="border border-slate-300 px-2 py-1 text-right">− {money(num(p.discount), lang)}</td>
            </tr>
          )}
          <tr className="font-bold">
            <td className="border border-slate-300 px-2 py-1">{t("paid")} ({t(p.method as TKey)})</td>
            <td className="border border-slate-300 px-2 py-1 text-right">{money(num(p.paid), lang)}</td>
          </tr>
        </tbody>
      </table>
      {p.note && <p className="mt-2 text-xs">{t("note")}: {p.note}</p>}
      <div className="mt-8 flex items-end justify-between text-xs">
        <span className="text-slate-500">{t("inWords")}</span>
        <span className="border-t border-slate-500 px-4 pt-1">{t("receivedBy")}: {p.received_by_name ?? ""}</span>
      </div>
    </div>
  );
}

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { lang, t } = await getI18n();
  const id = parseInt((await params).id, 10);
  if (!id) notFound();
  const [p] = await db()`SELECT p.*, p.paid_date::text AS paid_date, s.name, s.admission_no, s.roll,
      c.name AS class_name, sec.name AS section_name, u.name AS received_by_name
    FROM fee_payments p JOIN students s ON s.id = p.student_id
    LEFT JOIN classes c ON c.id = s.class_id LEFT JOIN sections sec ON sec.id = s.section_id
    LEFT JOIN users u ON u.id = p.received_by
    WHERE p.id = ${id}`;
  if (!p) notFound();
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="no-print flex flex-wrap gap-2">
        <Link href={`/fees?student=${p.student_id}`} className="btn-secondary">← {t("back")}</Link>
        <PrintButton label={t("print")} />
      </div>
      <ReceiptCopy p={p} s={settings} t={t} lang={lang} copy={lang === "bn" ? "শিক্ষার্থীর কপি" : "Student copy"} />
      <div className="hidden border-t border-dashed border-slate-400 print:block" />
      <ReceiptCopy p={p} s={settings} t={t} lang={lang} copy={lang === "bn" ? "অফিস কপি" : "Office copy"} />
    </div>
  );
}
