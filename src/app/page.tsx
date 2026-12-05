import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { ensureSchema } from "@/lib/migrate";
import { getItems } from "@/lib/public-data";
import { mediaUrl } from "@/lib/media";
import { youtubeId, youtubeThumb } from "@/lib/youtube";
import { fmtDate, fmtYear } from "@/lib/format";
import { isSetupDone } from "@/app/actions/auth";
import { PublicShell, SectionTitle } from "@/components/public-shell";
import { HeroSlider } from "@/components/hero-slider";
import { Avatar, PublicationCard, TeacherCard } from "@/components/public-cards";

export const dynamic = "force-dynamic";

/** পাবলিক হোমপেজ — প্রতিটি অংশ Admin প্যানেল থেকে নিয়ন্ত্রিত; খালি অংশ লুকানো থাকে */
export default async function PublicHome() {
  if (!(await isSetupDone())) redirect("/setup");
  await ensureSchema();
  const { lang, t } = await getI18n();
  const sql = db();
  const [s, slides, committee, videos, pubs, photos, affiliates, notices, teachers, exams, aboutPage] = await Promise.all([
    getSettings(),
    getItems("slide", 10),
    getItems("committee", 6),
    getItems("video", 6),
    getItems("publication", 4),
    getItems("photo", 8),
    getItems("affiliate", 12),
    sql`SELECT id, title, body, date::text AS date, pinned FROM notices WHERE is_public
        ORDER BY pinned DESC, date DESC, id DESC LIMIT 6`,
    sql`SELECT id, name, designation, photo_id FROM teachers WHERE show_public AND status = 'active'
        ORDER BY public_order, id LIMIT 8`,
    sql`SELECT id, name, year FROM exams WHERE published ORDER BY year DESC, id DESC LIMIT 4`,
    sql`SELECT slug FROM site_items WHERE kind = 'page' AND active AND slug = 'about' LIMIT 1`,
  ]);
  const albums = [...new Set(photos.map((p) => p.category as string).filter(Boolean))];
  const stats = [1, 2, 3]
    .map((n) => ({ v: s[`stat${n}_value` as "stat1_value"], l: s[`stat${n}_label` as "stat1_label"] }))
    .filter((x) => x.v);
  const heroSlides = slides.length
    ? slides.map((sl) => ({ img: mediaUrl(sl.image_id), title: sl.title, body: sl.body, btn: sl.subtitle, url: sl.url }))
    : [
        {
          img: mediaUrl(s.about_image),
          title: s.school_name,
          body: s.hero_text,
          btn: s.admission_open === "1" ? t("applyAdmission") : t("resultSearch"),
          url: s.admission_open === "1" ? "/admission" : "/result",
        },
      ];

  return (
    <PublicShell>
      <HeroSlider slides={heroSlides} stats={stats} tagline={s.tagline} />

      {/* পরিচিতি */}
      {s.about_text && (
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2">
          {s.about_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(s.about_image)} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lg" loading="lazy" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-teal-50 text-7xl">🏫</div>
          )}
          <div>
            <h2 className="mb-4 text-2xl font-bold text-teal-800">{t("about")}</h2>
            <p className="line-clamp-[12] whitespace-pre-line leading-relaxed text-slate-600">{s.about_text}</p>
            {aboutPage.length > 0 && (
              <Link href="/p/about" className="mt-5 inline-block rounded-lg border border-teal-600 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50">
                {t("readMore")} →
              </Link>
            )}
          </div>
        </section>
      )}

      {/* অনলাইন ফি পেমেন্ট */}
      {s.fee_url && (
        <section className="bg-gradient-to-r from-teal-800 to-teal-600 py-12">
          <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-5 rounded-2xl bg-white p-6 shadow-xl md:flex-row md:p-8">
            <div>
              <h2 className="text-xl font-bold text-teal-900">💳 {s.fee_title || t("feeOnline")}</h2>
              {s.fee_text && <p className="mt-1 text-sm text-slate-600">{s.fee_text}</p>}
            </div>
            <a href={s.fee_url} target="_blank" rel="noopener" className="shrink-0 rounded-full bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">
              {s.fee_button || t("feeOnline")} →
            </a>
          </div>
        </section>
      )}

      {/* নোটিশ */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle title={t("notices")} href="/notice" more={t("more")} />
        {notices.length === 0 ? (
          <p className="text-center text-slate-500">{t("noData")}</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {notices.map((n) => (
              <Link key={n.id} href={`/notice/${n.id}`} className="rounded-xl border border-slate-200 p-4 transition hover:border-teal-500 hover:shadow-md">
                <div className="text-xs text-slate-500">{fmtDate(n.date, lang)}</div>
                <div className="mt-1 font-bold text-teal-800">{n.pinned && "📌 "}{n.title}</div>
                {n.body && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{n.body}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* প্রকাশিত রেজাল্ট */}
      {exams.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-6">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-teal-50 p-5">
            <span className="font-bold text-teal-900">🏆 {t("publishedResults")}:</span>
            {exams.map((e) => (
              <Link key={e.id} href={`/result?exam_id=${e.id}`} className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-teal-700 shadow-sm hover:bg-teal-100">
                {e.name} {fmtYear(e.year, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* পরিচালনা পরিষদ */}
      {committee.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle title={t("committee")} href="/committee" more={t("more")} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {committee.map((c) => (
              <div key={c.id} className="flex items-center gap-4 rounded-xl border border-slate-200 p-4">
                <Avatar id={c.image_id} name={c.title} className="h-20 w-20" />
                <div>
                  <div className="font-bold">{c.title}</div>
                  <div className="text-sm text-teal-700">{c.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* শিক্ষকবৃন্দ */}
      {teachers.length > 0 && (
        <section className="bg-slate-50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle title={t("ourTeachers")} href="/faculty" more={t("more")} />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {teachers.map((tc) => <TeacherCard key={tc.id} tc={tc} />)}
            </div>
          </div>
        </section>
      )}

      {/* ভিডিও */}
      {videos.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle title={t("videos")} href="/videos" more={t("more")} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => {
              const vid = youtubeId(v.url);
              if (!vid) return null;
              return (
                <Link key={v.id} href={`/videos?v=${vid}`} className="group overflow-hidden rounded-xl border border-slate-200">
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={youtubeThumb(vid)} alt="" className="aspect-video w-full object-cover" loading="lazy" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-xl text-teal-700 shadow-lg transition group-hover:scale-110">▶</span>
                    </span>
                  </div>
                  <div className="truncate p-3 text-sm font-semibold">{v.title}</div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* প্রকাশনা */}
      {pubs.length > 0 && (
        <section className="bg-slate-50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle title={t("publications")} href="/publications" more={t("more")} />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {pubs.map((p) => <PublicationCard key={p.id} p={p} label={t("download")} />)}
            </div>
          </div>
        </section>
      )}

      {/* মোবাইল অ্যাপ */}
      {s.app_url && (
        <section className="bg-gradient-to-br from-teal-800 to-teal-600 py-14 text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 px-4 md:flex-row">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold">📱 {s.app_title || t("downloadApp")}</h2>
              {s.app_text && <p className="mt-3 whitespace-pre-line opacity-90">{s.app_text}</p>}
              <a href={s.app_url} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-semibold">
                ▶ {t("getOnPlay")}
              </a>
            </div>
            {s.app_qr && (
              <div className="rounded-2xl bg-white p-4 text-center text-slate-700 shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(s.app_qr)} alt="QR" className="h-36 w-36 object-contain" />
                <div className="mt-2 text-xs">{t("scanQr")}</div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ফটো গ্যালারি */}
      {photos.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle title={t("gallery")} href="/gallery" more={t("more")} />
          {albums.length > 0 && (
            <div className="mb-5 flex flex-wrap justify-center gap-2">
              <Link href="/gallery" className="rounded-full bg-teal-700 px-4 py-1.5 text-sm font-semibold text-white">{t("all")}</Link>
              {albums.map((a) => (
                <Link key={a} href={`/gallery?cat=${encodeURIComponent(a)}`} className="rounded-full bg-teal-50 px-4 py-1.5 text-sm text-teal-800 hover:bg-teal-100">
                  {a}
                </Link>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {photos.map((p) => (
              <a key={p.id} href={mediaUrl(p.image_id)} target="_blank" className="group relative overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(p.image_id)} alt={p.title} className="aspect-[4/3] w-full object-cover transition group-hover:scale-105" loading="lazy" />
                {p.title && (
                  <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent p-2 text-xs text-white">{p.title}</span>
                )}
              </a>
            ))}
          </div>
        </section>
      )}

      {/* অঙ্গপ্রতিষ্ঠান */}
      {affiliates.length > 0 && (
        <section className="bg-slate-50 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle title={t("affiliates")} />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {affiliates.map((a) => {
                const inner = (
                  <>
                    <Avatar id={a.image_id} name={a.title} className="mx-auto h-16 w-16" />
                    <div className="mt-2 text-sm font-semibold">{a.title}</div>
                    {a.subtitle && <div className="text-xs text-slate-500">{a.subtitle}</div>}
                  </>
                );
                return a.url ? (
                  <a key={a.id} href={a.url} target="_blank" rel="noopener" className="rounded-xl bg-white p-4 text-center shadow-sm hover:shadow-md">{inner}</a>
                ) : (
                  <div key={a.id} className="rounded-xl bg-white p-4 text-center shadow-sm">{inner}</div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
