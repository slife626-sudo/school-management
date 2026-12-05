import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { ensureSchema } from "@/lib/migrate";
import { fmtDate, fmtYear } from "@/lib/format";
import { isSetupDone } from "@/app/actions/auth";
import { PublicShell } from "@/components/public-shell";

export const dynamic = "force-dynamic";

/** পাবলিক হোমপেজ — লগইন ছাড়াই সবাই দেখতে পারে */
export default async function PublicHome() {
  if (!(await isSetupDone())) redirect("/setup");
  await ensureSchema();
  const { lang, t } = await getI18n();
  const sql = db();
  const [settings, session, notices, exams] = await Promise.all([
    getSettings(),
    getSession(),
    sql`SELECT id, title, body, date::text AS date, pinned FROM notices WHERE is_public = true
        ORDER BY pinned DESC, date DESC, id DESC LIMIT 10`,
    sql`SELECT id, name, year FROM exams WHERE published = true ORDER BY year DESC, id DESC LIMIT 6`,
  ]);

  return (
    <PublicShell t={t} lang={lang} settings={settings} loggedIn={!!session}>
      <section className="mb-6 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-700 p-6 text-white shadow-md md:p-10">
        <h1 className="text-2xl font-bold md:text-3xl">{settings.school_name}</h1>
        {settings.address && <p className="mt-1 opacity-90">{settings.address}</p>}
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {settings.eiin && <span className="rounded-full bg-white/15 px-3 py-1">EIIN: {settings.eiin}</span>}
          {settings.established && (
            <span className="rounded-full bg-white/15 px-3 py-1">{t("established")}: {settings.established}</span>
          )}
          {settings.principal_name && (
            <span className="rounded-full bg-white/15 px-3 py-1">{t("principal")}: {settings.principal_name}</span>
          )}
        </div>
        <Link href="/result" className="mt-5 inline-flex rounded-lg bg-white px-5 py-2.5 font-semibold text-brand-700 hover:bg-brand-50">
          📊 {t("resultSearch")} →
        </Link>
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <section className="card md:col-span-2">
          <h2 className="mb-3 text-lg font-bold">📢 {t("notices")}</h2>
          {notices.length === 0 ? (
            <p className="text-sm text-slate-500">{t("noData")}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {notices.map((n) => (
                <li key={n.id} className="py-3">
                  <Link href={`/notice/${n.id}`} className="group block">
                    <div className="font-semibold group-hover:text-brand-600">{n.pinned && "📌 "}{n.title}</div>
                    <div className="text-xs text-slate-500">{fmtDate(n.date, lang)}</div>
                    {n.body && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{n.body}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card h-fit">
          <h2 className="mb-3 text-lg font-bold">🏆 {t("publishedResults")}</h2>
          {exams.length === 0 ? (
            <p className="text-sm text-slate-500">{t("noPublishedExam")}</p>
          ) : (
            <ul className="space-y-2">
              {exams.map((e) => (
                <li key={e.id}>
                  <Link href={`/result?exam_id=${e.id}`} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm hover:bg-brand-50">
                    <span>{e.name} {fmtYear(e.year, lang)}</span>
                    <span className="text-brand-600">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
