import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { KINDS, L } from "@/lib/site-kinds";
import { fmtNum } from "@/lib/format";

export default async function WebsiteHub() {
  await requireAdmin();
  await ensureSchema();
  const { lang, t } = await getI18n();
  const sql = db();
  const [counts, adm, msg, tch, ntc] = await Promise.all([
    sql`SELECT kind, count(*)::int AS c FROM site_items GROUP BY kind`,
    sql`SELECT count(*) FILTER (WHERE status = 'pending')::int AS p, count(*)::int AS c FROM admissions`,
    sql`SELECT count(*) FILTER (WHERE NOT is_read)::int AS u, count(*)::int AS c FROM messages`,
    sql`SELECT count(*)::int AS c FROM teachers WHERE show_public AND status = 'active'`,
    sql`SELECT count(*)::int AS c FROM notices WHERE is_public`,
  ]);
  const cmap = new Map(counts.map((r) => [r.kind as string, r.c as number]));

  const cards = [
    { href: "/website/general", icon: "⚙️", title: t("generalInfo"), desc: t("generalInfoDesc"), badge: "" },
    ...KINDS.map((k) => ({
      href: `/website/${k.kind}`,
      icon: k.icon,
      title: L(lang, k.label),
      desc: L(lang, k.desc),
      badge: `${fmtNum(cmap.get(k.kind) ?? 0, lang)} ${t("items")}`,
    })),
    { href: "/notices", icon: "📢", title: t("notices"), desc: t("publicNotice"), badge: `${fmtNum(ntc[0].c, lang)} ${t("items")}` },
    { href: "/teachers", icon: "👩‍🏫", title: t("ourTeachers"), desc: t("showOnWebsite"), badge: `${fmtNum(tch[0].c, lang)} ${t("items")}` },
    {
      href: "/website/admissions",
      icon: "📝",
      title: t("admissions"),
      desc: t("admissionsDesc"),
      badge: adm[0].p ? `${fmtNum(adm[0].p, lang)} ${t("pending")}` : `${fmtNum(adm[0].c, lang)} ${t("items")}`,
      hot: adm[0].p > 0,
    },
    {
      href: "/website/messages",
      icon: "✉️",
      title: t("messages"),
      desc: t("messagesDesc"),
      badge: msg[0].u ? `${fmtNum(msg[0].u, lang)} ${t("unread")}` : `${fmtNum(msg[0].c, lang)} ${t("items")}`,
      hot: msg[0].u > 0,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">🌐 {t("website")}</h1>
          <p className="text-sm text-slate-500">{t("websiteDesc")}</p>
        </div>
        <Link href="/" target="_blank" className="btn-secondary">{t("viewOnSite")} ↗</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card flex gap-4 transition hover:border-brand-500 hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl">{c.icon}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-bold">{c.title}</h2>
                {c.badge && (
                  <span className={`badge shrink-0 ${"hot" in c && c.hot ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}`}>
                    {c.badge}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-slate-500">{c.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
