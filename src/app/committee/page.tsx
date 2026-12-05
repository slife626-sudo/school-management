import { getI18n } from "@/lib/i18n";
import { getItems } from "@/lib/public-data";
import { PageHeader, PublicShell } from "@/components/public-shell";
import { Avatar } from "@/components/public-cards";

export const dynamic = "force-dynamic";

export default async function CommitteePage() {
  const { t } = await getI18n();
  const items = await getItems("committee");
  return (
    <PublicShell>
      <PageHeader title={t("committee")} />
      <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 && <p className="text-slate-500">{t("noData")}</p>}
        {items.map((c) => (
          <div key={c.id} className="rounded-2xl border border-slate-200 p-6 text-center shadow-sm">
            <Avatar id={c.image_id} name={c.title} className="mx-auto h-32 w-32 border-4 border-teal-100" />
            <div className="mt-3 text-lg font-bold">{c.title}</div>
            <div className="text-sm font-semibold text-teal-700">{c.subtitle}</div>
            {c.body && <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{c.body}</p>}
          </div>
        ))}
      </div>
    </PublicShell>
  );
}
