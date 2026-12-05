import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ensureSchema } from "@/lib/migrate";
import { mediaUrl } from "@/lib/media";
import { PageHeader, PublicShell } from "@/components/public-shell";

export const dynamic = "force-dynamic";

export default async function CustomPage({ params }: { params: Promise<{ slug: string }> }) {
  await ensureSchema();
  const slug = (await params).slug;
  const [p] = await db()`SELECT title, body, image_id FROM site_items WHERE kind = 'page' AND active AND slug = ${slug} LIMIT 1`;
  if (!p) notFound();
  return (
    <PublicShell>
      <PageHeader title={p.title} />
      <article className="mx-auto max-w-4xl px-4">
        {p.image_id && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(p.image_id)} alt="" className="mb-6 max-h-[28rem] w-full rounded-2xl object-cover shadow" />
        )}
        <div className="whitespace-pre-line text-[17px] leading-relaxed text-slate-700">{p.body}</div>
      </article>
    </PublicShell>
  );
}
