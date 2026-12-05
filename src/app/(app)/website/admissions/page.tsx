import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n, type TKey } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { mediaUrl } from "@/lib/media";
import { fmtDate } from "@/lib/format";
import { admitApplicationAction, deleteAdmissionAction, setAdmissionStatusAction } from "@/app/actions/website";
import { ConfirmButton } from "@/components/ui";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-emerald-100 text-emerald-800",
  rejected: "bg-slate-200 text-slate-600",
};

export default async function AdmissionsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  await ensureSchema();
  const { lang, t } = await getI18n();
  const st = (await searchParams).status ?? "pending";
  const status = ["pending", "accepted", "rejected", "all"].includes(st) ? st : "pending";
  const rows = await db()`SELECT a.*, a.dob::text AS dob, a.created_at::date::text AS applied, c.name AS class_name
    FROM admissions a LEFT JOIN classes c ON c.id = a.class_id
    WHERE (${status}::text = 'all' OR a.status = ${status}) ORDER BY a.id DESC LIMIT 300`;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/website" className="text-sm text-slate-500 hover:underline">← {t("website")}</Link>
        <h1 className="page-title">📝 {t("admissions")}</h1>
        <p className="text-sm text-slate-500">
          {t("admissionsDesc")} — <Link href="/admission" target="_blank" className="link">/admission ↗</Link>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["pending", "accepted", "rejected", "all"] as const).map((s) => (
          <Link key={s} href={`/website/admissions?status=${s}`} className={s === status ? "btn-primary btn-sm" : "btn-secondary btn-sm"}>
            {t(s as TKey)}
          </Link>
        ))}
      </div>
      {rows.length === 0 && <div className="card text-slate-500">{t("noData")}</div>}
      <div className="space-y-3">
        {rows.map((a) => (
          <div key={a.id} className="card flex flex-col gap-4 sm:flex-row">
            {a.photo_id ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl(a.photo_id)} alt="" className="h-24 w-20 shrink-0 rounded-lg object-cover" />
            ) : (
              <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-3xl">👤</div>
            )}
            <div className="min-w-0 flex-1 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-bold">{a.student_name}</span>
                <span className={`badge ${STATUS_STYLE[a.status] ?? ""}`}>{t(a.status as TKey)}</span>
                <span className="text-xs text-slate-500">#{a.id} · {fmtDate(a.applied, lang)}</span>
              </div>
              <div className="mt-1 grid gap-x-6 gap-y-0.5 text-slate-600 md:grid-cols-2">
                <div>{t("desiredClass")}: <b>{a.class_name ?? "—"}</b></div>
                <div>{t("guardianPhone")}: <a href={`tel:${a.phone}`} className="link">{a.phone}</a></div>
                <div>{t("fatherName")}: {a.father_name || "—"}</div>
                <div>{t("motherName")}: {a.mother_name || "—"}</div>
                <div>{t("dob")}: {fmtDate(a.dob, lang)}</div>
                <div>{t("gender")}: {a.gender ? t(a.gender as TKey) : "—"}</div>
                <div>{t("previousSchool")}: {a.previous_school || "—"}</div>
                <div>{t("address")}: {a.address || "—"}</div>
              </div>
              {a.note && <p className="mt-1 text-slate-600">{t("note")}: {a.note}</p>}
            </div>
            <div className="flex shrink-0 flex-wrap items-start gap-1.5 sm:w-44 sm:flex-col">
              {a.student_id ? (
                <Link href={`/students/${a.student_id}`} className="btn-secondary btn-sm">✅ {t("admitted")} →</Link>
              ) : (
                <form action={admitApplicationAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className="btn-primary btn-sm">🎓 {t("admit")}</button>
                </form>
              )}
              {a.status !== "rejected" && !a.student_id && (
                <form action={setAdmissionStatusAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="rejected" />
                  <button className="btn-secondary btn-sm">{t("rejected")}</button>
                </form>
              )}
              {a.status === "rejected" && (
                <form action={setAdmissionStatusAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="pending" />
                  <button className="btn-secondary btn-sm">{t("pending")}</button>
                </form>
              )}
              <form action={deleteAdmissionAction}>
                <input type="hidden" name="id" value={a.id} />
                <ConfirmButton message={t("confirmDelete")}>{t("delete")}</ConfirmButton>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
