import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { ensureSchema } from "@/lib/migrate";
import { fmtDate } from "@/lib/format";
import { PublicShell } from "@/components/public-shell";
import { PrintButton } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PublicNoticePage({ params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const id = parseInt((await params).id, 10);
  if (!id) notFound();
  const { lang, t } = await getI18n();
  const [settings, session, rows] = await Promise.all([
    getSettings(),
    getSession(),
    db()`SELECT id, title, body, date::text AS date FROM notices WHERE id = ${id} AND is_public = true`,
  ]);
  const n = rows[0];
  if (!n) notFound();
  return (
    <PublicShell t={t} lang={lang} settings={settings} loggedIn={!!session}>
      <div className="no-print mb-4 flex gap-2">
        <Link href="/" className="btn-secondary">← {t("back")}</Link>
        <PrintButton label={t("print")} />
      </div>
      <article className="card print-area">
        <div className="mb-4 border-b border-slate-200 pb-3 text-center">
          <div className="text-lg font-bold">{settings.school_name}</div>
          {settings.address && <div className="text-xs">{settings.address}</div>}
        </div>
        <div className="mb-1 text-right text-sm text-slate-500">{t("date")}: {fmtDate(n.date, lang)}</div>
        <h1 className="mb-4 text-xl font-bold">{t("notice")}: {n.title}</h1>
        <p className="whitespace-pre-wrap leading-relaxed">{n.body}</p>
        <div className="mt-14 text-right text-sm">
          <span className="border-t border-slate-500 px-6 pt-1">
            {t("principal")}{settings.principal_name ? ` (${settings.principal_name})` : ""}
          </span>
        </div>
      </article>
    </PublicShell>
  );
}
