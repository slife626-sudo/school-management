import type { Row } from "@/lib/db";
import type { T } from "@/lib/i18n";
import { deletePeriodAction, savePeriodAction } from "@/app/actions/extra";
import { ConfirmButton } from "@/components/ui";

/** স্কুলের পিরিয়ড/সময়সূচি — সব ক্লাসের জন্য একই */
export function PeriodsEditor({ t, periods, back }: { t: T; periods: Row[]; back: string }) {
  const grid = "grid flex-1 grid-cols-2 gap-2 sm:grid-cols-[4rem_1fr_8rem_8rem_auto]";
  return (
    <div className="no-print card space-y-2">
      <h2 className="mb-2 font-bold">⏰ {t("periods")}</h2>
      <div className={`hidden px-1 text-xs text-slate-500 sm:grid ${grid.replace("flex-1 ", "")} sm:pr-9`}>
        <span>{t("sortOrder")}</span><span>{t("periodName")}</span><span>{t("startTime")}</span><span>{t("endTime")}</span><span />
      </div>
      {periods.map((p) => (
        <div key={p.id} className="flex items-center gap-2">
          <form action={savePeriodAction} className={grid}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="back" value={back} />
            <input name="sort_order" type="number" defaultValue={p.sort_order} className="input" />
            <input name="name" defaultValue={p.name} className="input" />
            <input name="start_time" type="time" defaultValue={p.start_time} className="input" />
            <input name="end_time" type="time" defaultValue={p.end_time} className="input" />
            <button className="btn-secondary btn-sm">{t("save")}</button>
          </form>
          <form action={deletePeriodAction}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="back" value={back} />
            <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
          </form>
        </div>
      ))}
      <form action={savePeriodAction} className={`${grid} sm:pr-9`}>
        <input type="hidden" name="back" value={back} />
        <input name="sort_order" type="number" defaultValue={periods.length + 1} className="input" />
        <input name="name" required placeholder={`${t("period")} ${periods.length + 1}`} className="input" />
        <input name="start_time" type="time" className="input" />
        <input name="end_time" type="time" className="input" />
        <button className="btn-primary btn-sm">➕ {t("addPeriod")}</button>
      </form>
    </div>
  );
}
