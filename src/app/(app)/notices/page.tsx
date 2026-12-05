import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { fmtDate, todayBD } from "@/lib/format";
import { deleteNoticeAction, saveNoticeAction } from "@/app/actions/extra";
import { ConfirmButton, SubmitButton } from "@/components/ui";
import { FileInput } from "@/components/image-input";
import { mediaUrl } from "@/lib/media";

export default async function NoticesPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const user = await requireUser();
  await ensureSchema();
  const { lang, t } = await getI18n();
  const isAdmin = user.role === "admin";
  const editId = parseInt((await searchParams).edit ?? "", 10) || null;

  const notices = await db()`SELECT id, title, body, date::text AS date, is_public, pinned, file_id FROM notices
    ORDER BY pinned DESC, date DESC, id DESC LIMIT 200`;
  const editing = editId ? notices.find((n) => n.id === editId) : null;

  return (
    <div className="space-y-5">
      <h1 className="page-title">📢 {t("notices")}</h1>

      {isAdmin && (
        <form action={saveNoticeAction} key={editing?.id ?? "new"} className="card space-y-4">
          <h2 className="font-bold">{editing ? t("editNotice") : `➕ ${t("addNotice")}`}</h2>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <div>
              <label className="label">{t("noticeTitle")} *</label>
              <input name="title" required defaultValue={editing?.title ?? ""} className="input" />
            </div>
            <div>
              <label className="label">{t("date")}</label>
              <input name="date" type="date" defaultValue={editing?.date ?? todayBD()} className="input" />
            </div>
          </div>
          <div>
            <label className="label">{t("noticeBody")}</label>
            <textarea name="body" rows={5} defaultValue={editing?.body ?? ""} className="input" />
          </div>
          <FileInput
            name="file"
            accept="application/pdf,image/*"
            label={t("attachment")}
            currentUrl={mediaUrl(editing?.file_id)}
            removeLabel={t("removeFile")}
          />
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="is_public" defaultChecked={editing ? editing.is_public : true} className="h-4 w-4" />
              🌐 {t("publicNotice")}
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="pinned" defaultChecked={editing?.pinned ?? false} className="h-4 w-4" />
              📌 {t("pinned")}
            </label>
          </div>
          <div className="flex gap-2">
            <SubmitButton>{t("save")}</SubmitButton>
            {editing && <Link href="/notices" className="btn-secondary">{t("cancel")}</Link>}
          </div>
        </form>
      )}

      <div className="space-y-3">
        {notices.length === 0 && <div className="card text-slate-500">{t("noData")}</div>}
        {notices.map((n) => (
          <article key={n.id} className={`card ${n.pinned ? "border-amber-300 bg-amber-50/40" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-bold">{n.pinned && "📌 "}{n.title}</h3>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{fmtDate(n.date, lang)}</span>
                  <span className={`badge ${n.is_public ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {n.is_public ? `🌐 ${t("publicSite")}` : t("internalOnly")}
                  </span>
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-1.5">
                  <Link href={`/notices?edit=${n.id}`} className="btn-secondary btn-sm">{t("edit")}</Link>
                  <form action={deleteNoticeAction}>
                    <input type="hidden" name="id" value={n.id} />
                    <ConfirmButton message={t("confirmDelete")}>{t("delete")}</ConfirmButton>
                  </form>
                </div>
              )}
            </div>
            {n.body && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{n.body}</p>}
            {n.file_id && (
              <a href={mediaUrl(n.file_id)} target="_blank" className="btn-secondary btn-sm mt-3">📎 {t("download")}</a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
