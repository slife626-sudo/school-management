import { getI18n } from "@/lib/i18n";
import { getItems } from "@/lib/public-data";
import { PageHeader, PublicShell } from "@/components/public-shell";
import { PublicationCard } from "@/components/public-cards";

export const dynamic = "force-dynamic";

export default async function PublicationsPage() {
  const { t } = await getI18n();
  const items = await getItems("publication");
  return (
    <PublicShell>
      <PageHeader title={t("publications")} />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 md:grid-cols-4">
        {items.length === 0 && <p className="text-slate-500">{t("noData")}</p>}
        {items.map((p) => <PublicationCard key={p.id} p={p} label={t("download")} />)}
      </div>
    </PublicShell>
  );
}
