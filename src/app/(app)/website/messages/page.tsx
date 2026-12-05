import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { fmtDate } from "@/lib/format";
import { deleteMessageAction, markMessageAction } from "@/app/actions/website";
import { ConfirmButton } from "@/components/ui";

export default async function MessagesPage() {
  await requireAdmin();
  await ensureSchema();
  const { lang, t } = await getI18n();
  const rows = await db()`SELECT *, created_at::date::text AS d FROM messages ORDER BY is_read, id DESC LIMIT 300`;
  return (
    <div className="space-y-5">
      <div>
        <Link href="/website" className="text-sm text-slate-500 hover:underline">← {t("website")}</Link>
        <h1 className="page-title">✉️ {t("messages")}</h1>
      </div>
      {rows.length === 0 && <div className="card text-slate-500">{t("noData")}</div>}
      {rows.map((m) => (
        <article key={m.id} className={`card ${m.is_read ? "opacity-70" : "border-brand-500"}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="font-bold">
                {!m.is_read && <span className="badge mr-2 bg-red-100 text-red-700">{t("unread")}</span>}
                {m.subject || "—"}
              </div>
              <div className="text-xs text-slate-500">
                {m.name}
                {m.phone && <> · <a href={`tel:${m.phone}`} className="link">{m.phone}</a></>}
                {m.email && <> · <a href={`mailto:${m.email}`} className="link">{m.email}</a></>}
                {" · "}{fmtDate(m.d, lang)}
              </div>
            </div>
            <div className="flex gap-1.5">
              <form action={markMessageAction}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="read" value={m.is_read ? "0" : "1"} />
                <button className="btn-secondary btn-sm">{m.is_read ? t("markUnread") : `✔ ${t("markRead")}`}</button>
              </form>
              <form action={deleteMessageAction}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
              </form>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm">{m.body}</p>
        </article>
      ))}
    </div>
  );
}
