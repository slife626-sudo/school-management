import Link from "next/link";
import { getI18n } from "@/lib/i18n";
import { getItems } from "@/lib/public-data";
import { youtubeId, youtubeThumb } from "@/lib/youtube";
import { PageHeader, PublicShell } from "@/components/public-shell";

export const dynamic = "force-dynamic";

export default async function VideosPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { t } = await getI18n();
  const items = (await getItems("video"))
    .map((v) => ({ id: v.id as number, title: v.title as string, vid: youtubeId(v.url) }))
    .filter((v) => v.vid);
  const want = (await searchParams).v;
  const current = items.find((v) => v.vid === want) ?? items[0];
  return (
    <PublicShell>
      <PageHeader title={t("videos")} />
      <div className="mx-auto max-w-6xl space-y-6 px-4">
        {!current && <p className="text-center text-slate-500">{t("noData")}</p>}
        {current && (
          <div className="mx-auto max-w-4xl">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${current.vid}`}
              title={current.title}
              className="aspect-video w-full rounded-2xl shadow-lg"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <h2 className="mt-3 text-lg font-bold">{current.title}</h2>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((v) => (
            <Link key={v.id} href={`/videos?v=${v.vid}`} className={`overflow-hidden rounded-xl border ${v.vid === current?.vid ? "border-teal-600 ring-2 ring-teal-200" : "border-slate-200"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={youtubeThumb(v.vid!)} alt="" className="aspect-video w-full object-cover" loading="lazy" />
              <div className="truncate p-2 text-sm font-semibold">▶ {v.title}</div>
            </Link>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
