import Link from "next/link";
import { getI18n } from "@/lib/i18n";
import { getSiteData } from "@/lib/public-data";
import { mediaUrl } from "@/lib/media";
import { LangSwitch } from "./lang-switch";
import { FlashMessages } from "./flash";

/** পাবলিক ওয়েবসাইটের হেডার, মেনু ও ফুটার — সব তথ্য Admin প্যানেল থেকে আসে */
export async function PublicShell({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getI18n();
  const { settings: s, menuPages, affiliates, loggedIn } = await getSiteData();

  const aboutLinks = [
    ...menuPages.map((p) => ({ href: `/p/${p.slug}`, label: p.title as string })),
    { href: "/committee", label: t("committee") },
    { href: "/faculty", label: t("ourTeachers") },
  ];
  const galleryLinks = [
    { href: "/gallery", label: t("gallery") },
    { href: "/videos", label: t("videos") },
  ];
  const flat = [
    { href: "/notice", label: t("notices") },
    { href: "/publications", label: t("publications") },
    { href: "/result", label: t("resultSearch") },
    { href: "/contact", label: t("contact") },
  ];
  const admissionOpen = s.admission_open === "1";

  const Dropdown = ({ label, links }: { label: string; links: { href: string; label: string }[] }) => (
    <div className="group relative">
      <button type="button" className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800">
        {label} ▾
      </button>
      <div className="invisible absolute left-0 top-full z-50 min-w-52 rounded-lg border border-slate-100 bg-white p-1.5 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="block rounded-md px-3 py-2 text-sm hover:bg-teal-50 hover:text-teal-800">
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">
      {/* উপরের ছোট বার */}
      <div className="no-print bg-teal-900 text-xs text-teal-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <div className="flex flex-wrap gap-4">
            {s.phone && <a href={`tel:${s.phone}`}>📞 {s.phone}</a>}
            {s.email && <a href={`mailto:${s.email}`} className="hidden sm:inline">✉️ {s.email}</a>}
          </div>
          <div className="flex items-center gap-3">
            {s.facebook && <a href={s.facebook} target="_blank" rel="noopener">Facebook</a>}
            {s.youtube && <a href={s.youtube} target="_blank" rel="noopener">YouTube</a>}
            <Link href={loggedIn ? "/dashboard" : "/login"} className="font-semibold underline-offset-2 hover:underline">
              🔐 {loggedIn ? t("dashboard") : t("staffLogin")}
            </Link>
            <LangSwitch lang={lang} />
          </div>
        </div>
      </div>

      {/* হেডার */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            {s.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl(s.logo)} alt="logo" className="h-12 w-12 shrink-0 object-contain" />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-2xl">🏫</span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-bold leading-tight text-teal-900">{s.school_name}</span>
              {s.tagline && <span className="block truncate text-xs text-slate-500">{s.tagline}</span>}
            </span>
          </Link>

          <nav className="hidden items-center lg:flex">
            <Link href="/" className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800">
              {t("home")}
            </Link>
            <Dropdown label={t("aboutUs")} links={aboutLinks} />
            <Dropdown label={t("gallery")} links={galleryLinks} />
            {flat.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800">
                {l.label}
              </Link>
            ))}
            {admissionOpen && (
              <Link href="/admission" className="ml-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                {t("applyAdmission")}
              </Link>
            )}
          </nav>

          <details className="relative lg:hidden">
            <summary className="cursor-pointer list-none rounded-lg border border-slate-300 px-3 py-1.5 text-sm">☰ {t("menu")}</summary>
            <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
              {[{ href: "/", label: t("home") }, ...aboutLinks, ...galleryLinks, ...flat].map((l) => (
                <Link key={l.href} href={l.href} className="block rounded-md px-3 py-2 text-sm hover:bg-teal-50">
                  {l.label}
                </Link>
              ))}
              {admissionOpen && (
                <Link href="/admission" className="mt-1 block rounded-md bg-teal-700 px-3 py-2 text-center text-sm font-semibold text-white">
                  {t("applyAdmission")}
                </Link>
              )}
            </div>
          </details>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 pt-4">
          <FlashMessages lang={lang} />
        </div>
        {children}
      </main>

      {/* ফুটার */}
      <footer className="no-print mt-12 bg-gradient-to-br from-teal-900 to-teal-700 text-teal-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-3 flex items-center gap-2">
              {s.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaUrl(s.logo)} alt="" className="h-10 w-10 rounded bg-white object-contain p-0.5" />
              )}
              <span className="font-bold text-white">{s.school_name}</span>
            </div>
            {s.footer_text && <p className="text-sm leading-relaxed opacity-90">{s.footer_text}</p>}
            <div className="mt-3 flex gap-2 text-xs">
              {s.facebook && <a href={s.facebook} target="_blank" rel="noopener" className="rounded-full bg-white/15 px-3 py-1">Facebook</a>}
              {s.youtube && <a href={s.youtube} target="_blank" rel="noopener" className="rounded-full bg-white/15 px-3 py-1">YouTube</a>}
            </div>
          </div>
          <div>
            <h3 className="mb-3 font-bold text-white">{t("quickLinks2")}</h3>
            <ul className="space-y-1.5 text-sm opacity-90">
              {[...aboutLinks, ...flat, ...(admissionOpen ? [{ href: "/admission", label: t("applyAdmission") }] : [])].map((l) => (
                <li key={l.href}><Link href={l.href} className="hover:underline">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            {affiliates.length > 0 && (
              <>
                <h3 className="mb-3 font-bold text-white">{t("affiliates")}</h3>
                <ul className="space-y-1.5 text-sm opacity-90">
                  {affiliates.map((a, i) => (
                    <li key={i}>
                      {a.url ? <a href={a.url} target="_blank" rel="noopener" className="hover:underline">{a.title}</a> : a.title}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div>
            <h3 className="mb-3 font-bold text-white">{t("officeAddress")}</h3>
            <div className="space-y-1.5 text-sm opacity-90">
              {s.address && <p>📍 {s.address}</p>}
              {s.phone && <p>📞 {s.phone}</p>}
              {s.phone2 && <p>📞 {s.phone2}</p>}
              {s.email && <p>✉️ {s.email}</p>}
              {s.eiin && <p>EIIN: {s.eiin}</p>}
            </div>
            {s.map_embed && (
              <iframe src={s.map_embed} className="mt-3 h-32 w-full rounded-lg border-0" loading="lazy" title="map" />
            )}
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs opacity-80">
          © {new Date().getFullYear()} {s.school_name} — {t("allRights")}
        </div>
      </footer>
    </div>
  );
}

/** সেকশনের শিরোনাম + "আরও" বাটন */
export function SectionTitle({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <span className="hidden w-20 sm:block" />
      <h2 className="flex-1 text-center text-2xl font-bold text-teal-800">
        {title}
        <span className="mx-auto mt-2 block h-1 w-16 rounded-full bg-teal-600" />
      </h2>
      {href ? (
        <Link href={href} className="w-20 rounded-full border border-teal-600 px-3 py-1 text-center text-xs font-semibold text-teal-700 hover:bg-teal-50">
          {more} →
        </Link>
      ) : (
        <span className="hidden w-20 sm:block" />
      )}
    </div>
  );
}

export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-8 bg-gradient-to-r from-teal-800 to-teal-600 py-10 text-center text-white">
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      {sub && <p className="mt-1 opacity-90">{sub}</p>}
    </div>
  );
}
