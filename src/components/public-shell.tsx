import Link from "next/link";
import type { Lang, T } from "@/lib/i18n";
import type { Settings } from "@/lib/settings";
import { LangSwitch } from "./lang-switch";

/** পাবলিক ওয়েবসাইটের হেডার ও ফুটার */
export function PublicShell({
  t,
  lang,
  settings,
  loggedIn,
  children,
}: {
  t: T;
  lang: Lang;
  settings: Settings;
  loggedIn: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-xl">🏫</span>
            <span className="font-bold leading-tight">{settings.school_name || t("appName")}</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/" className="btn-secondary btn-sm">{t("home")}</Link>
            <Link href="/result" className="btn-secondary btn-sm">📊 {t("resultSearch")}</Link>
            <Link href={loggedIn ? "/dashboard" : "/login"} className="btn-primary btn-sm">
              {loggedIn ? t("dashboard") : `🔐 ${t("staffLogin")}`}
            </Link>
            <LangSwitch lang={lang} />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
      <footer className="no-print border-t border-slate-200 bg-white py-5 text-center text-sm text-slate-500">
        <div className="font-semibold text-slate-700">{settings.school_name}</div>
        {settings.address && <div>{settings.address}</div>}
        <div>
          {[settings.phone && `📞 ${settings.phone}`, settings.email && `✉️ ${settings.email}`].filter(Boolean).join(" · ")}
        </div>
      </footer>
    </div>
  );
}
