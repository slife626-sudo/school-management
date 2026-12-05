import { db, num } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { getClasses } from "@/lib/data";
import { money } from "@/lib/format";
import { deleteFeeTypeAction, saveFeeTypeAction } from "@/app/actions/finance";
import { FeeTabs } from "@/components/fee-tabs";
import { ConfirmButton } from "@/components/ui";

export default async function FeeTypesPage() {
  await requireAdmin();
  const { lang, t } = await getI18n();
  const [types, classes] = await Promise.all([
    db()`SELECT f.*, c.name AS class_name FROM fee_types f LEFT JOIN classes c ON c.id = f.class_id
      ORDER BY f.frequency, c.sort_order NULLS FIRST, f.name`,
    getClasses(),
  ]);

  const classSelect = (def: number | null) => (
    <select name="class_id" defaultValue={def ?? ""} className="input">
      <option value="">{t("allClasses")}</option>
      {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );

  return (
    <div className="space-y-5">
      <h1 className="page-title">{t("fees")}</h1>
      <FeeTabs t={t} active="types" />

      <form action={saveFeeTypeAction} className="card grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="label">{t("feeName")} *</label>
          <input name="name" required className="input" placeholder="যেমন: মাসিক বেতন / Tuition" />
        </div>
        <div>
          <label className="label">{t("amount")} *</label>
          <input name="amount" type="number" min={0} step="0.01" required className="input" />
        </div>
        <div>
          <label className="label">{t("frequency")}</label>
          <select name="frequency" className="input" defaultValue="monthly">
            <option value="monthly">{t("monthly")}</option>
            <option value="one_time">{t("oneTime")}</option>
          </select>
        </div>
        <div>
          <label className="label">{t("class")}</label>
          {classSelect(null)}
        </div>
        <button className="btn-primary">➕ {t("addFeeType")}</button>
      </form>

      <div className="card space-y-2">
        {types.length === 0 && <p className="text-slate-500">{t("noData")}</p>}
        {types.map((f) => (
          <div key={f.id} className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2">
            <form action={saveFeeTypeAction} className="grid flex-1 grid-cols-2 gap-2 lg:grid-cols-5">
              <input type="hidden" name="id" value={f.id} />
              <input name="name" defaultValue={f.name} className="input" />
              <input name="amount" type="number" min={0} step="0.01" defaultValue={num(f.amount)} className="input" title={money(num(f.amount), lang)} />
              <select name="frequency" defaultValue={f.frequency} className="input">
                <option value="monthly">{t("monthly")}</option>
                <option value="one_time">{t("oneTime")}</option>
              </select>
              {classSelect(f.class_id)}
              <button className="btn-secondary btn-sm">{t("save")}</button>
            </form>
            <form action={deleteFeeTypeAction}>
              <input type="hidden" name="id" value={f.id} />
              <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
