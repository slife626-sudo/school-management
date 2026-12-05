import Link from "next/link";
import { db } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { fmtDate, fmtNum } from "@/lib/format";
import { PageHeader, PublicShell } from "@/components/public-shell";

export const dynamic = "force-dynamic";
const PER = 20;

export default async function PublicNoticeList({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await ensureSchema();
  const { lang, t } = await getI18n();
  const page = Math.max(1, parseInt((await searchParams).page ?? "1", 10) || 1);
  const rows = await db()`SELECT id, title, body, date::text AS date, pinned, file_id, count(*) OVER()::int AS total
    FROM notices WHERE is_public ORDER BY pinned DESC, date DESC, id DESC LIMIT ${PER} OFFSET ${(page - 1) * PER}`;
  const pages = Math.max(1, Math.ceil((rows[0]?.total ?? 0) / PER));
  return (
    <PublicShell>
      <PageHeader title={t("allNotices")} />
      <div className="mx-auto max-w-4xl space-y-3 px-4">
        {rows.length === 0 && <p className="text-center text-slate-500">{t("noData")}</p>}
        {rows.map((n) => (
          <Link key={n.id} href={`/notice/${n.id}`} className="flex gap-4 rounded-xl border border-slate-200 p-4 hover:border-teal-500 hover:shadow-md">
            <div className="w-20 shrink-0 rounded-lg bg-teal-50 p-2 text-center text-xs font-semibold text-teal-800">{fmtDate(n.date, lang)}</div>
            <div className="min-w-0">
              <div className="font-bold text-teal-900">{n.pinned && "📌 "}{n.title} {n.file_id && "📎"}</div>
              {n.body && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{n.body}</p>}
            </div>
          </Link>
        ))}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4 text-sm">
            {page > 1 && <Link href={`/notice?page=${page - 1}`} className="btn-secondary btn-sm">←</Link>}
            <span>{fmtNum(page, lang)} / {fmtNum(pages, lang)}</span>
            {page < pages && <Link href={`/notice?page=${page + 1}`} className="btn-secondary btn-sm">→</Link>}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
