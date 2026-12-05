import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getSchoolName } from "@/lib/settings";
import { logoutAction } from "@/app/actions/auth";
import { NavLinks, MobileMenu, type NavItem } from "@/components/nav";
import { LangSwitch } from "@/components/lang-switch";
import { FlashMessages } from "@/components/flash";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { lang, t } = await getI18n();
  const schoolName = await getSchoolName();
  const isAdmin = user.role === "admin";

  const items: NavItem[] = [
    { href: "/dashboard", label: t("dashboard"), icon: "🏠" },
    { href: "/students", label: t("students"), icon: "🎓" },
    ...(isAdmin ? [{ href: "/teachers", label: t("teachers"), icon: "👩‍🏫" }] : []),
    ...(isAdmin ? [{ href: "/classes", label: t("classes"), icon: "📚" }] : []),
    { href: "/attendance", label: t("attendance"), icon: "📝" },
    { href: "/routine", label: t("routine"), icon: "🗓️" },
    { href: "/exams", label: t("exams"), icon: "📊" },
    { href: "/notices", label: t("notices"), icon: "📢" },
    ...(isAdmin
      ? [
          { href: "/fees", label: t("fees"), icon: "💳" },
          { href: "/accounts", label: t("accounts"), icon: "📒" },
          { href: "/website", label: t("website"), icon: "🌐" },
          { href: "/users", label: t("users"), icon: "👤" },
          { href: "/settings", label: t("settings"), icon: "⚙️" },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-slate-900 p-4 md:flex">
        <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-xl">🏫</span>
          <span className="text-sm font-bold leading-tight text-white">{schoolName || t("appName")}</span>
        </Link>
        <div className="flex-1 overflow-y-auto">
          <NavLinks items={items} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-3">
            <MobileMenu items={items} title={t("appName")} />
            <span className="hidden text-sm text-slate-500 md:inline">
              {t("welcome")}, <b className="text-slate-700">{user.name}</b>{" "}
              <span className="badge bg-brand-50 text-brand-700">{isAdmin ? t("admin") : t("teacher")}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LangSwitch lang={lang} />
            <Link href="/" target="_blank" className="btn-secondary btn-sm hidden sm:inline-flex">
              🌐 {t("publicSite")}
            </Link>
            <Link href="/account" className="btn-secondary btn-sm">
              {t("myAccount")}
            </Link>
            <form action={logoutAction}>
              <button className="btn-secondary btn-sm">{t("logout")}</button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <FlashMessages lang={lang} />
          {children}
        </main>
      </div>
    </div>
  );
}
