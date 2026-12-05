import Link from "next/link";
import { getI18n } from "@/lib/i18n";
import { getItems } from "@/lib/public-data";
import { mediaUrl } from "@/lib/media";
import { PageHeader, PublicShell } from "@/components/public-shell";

export const dynamic = "force-dynamic";

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { t } = await getI18n();
  const cat = (await searchParams).cat ?? "";
  const all = await getItems("photo", 1000);
  const albums = [...new Set(all.map((p) => p.category as string).filter(Boolean))];
  const photos = cat ? all.filter((p) => p.category === cat) : all;
  return (
    <PublicShell>
      <PageHeader title={t("gallery")} sub={cat || undefined} />
      <div className="mx-auto max-w-6xl px-4">
        {albums.length > 0 && (
          <div className="mb-6 flex flex-wrap justify-center gap-2">
            <Link href="/gallery" className={`rounded-full px-4 py-1.5 text-sm ${!cat ? "bg-teal-700 font-semibold text-white" : "bg-teal-50 text-teal-800"}`}>
              {t("all")}
            </Link>
            {albums.map((a) => (
              <Link
                key={a}
                href={`/gallery?cat=${encodeURIComponent(a)}`}
                className={`rounded-full px-4 py-1.5 text-sm ${cat === a ? "bg-teal-700 font-semibold text-white" : "bg-teal-50 text-teal-800"}`}
              >
                {a}
              </Link>
            ))}
          </div>
        )}
        {photos.length === 0 && <p className="text-center text-slate-500">{t("noData")}</p>}
        <div className="columns-2 gap-3 md:columns-3 lg:columns-4">
          {photos.map((p) => (
            <a key={p.id} href={mediaUrl(p.image_id)} target="_blank" className="mb-3 block break-inside-avoid overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(p.image_id)} alt={p.title} className="w-full transition hover:scale-105" loading="lazy" />
              {p.title && <div className="bg-slate-50 p-2 text-xs text-slate-600">{p.title}</div>}
            </a>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
