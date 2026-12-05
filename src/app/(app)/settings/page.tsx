import { requireAdmin } from "@/lib/auth";
import { getI18n, type TKey } from "@/lib/i18n";
import { getSettings, SETTING_KEYS } from "@/lib/settings";
import { saveSettingsAction } from "@/app/actions/admin";
import { SubmitButton } from "@/components/ui";

const LABELS: Record<(typeof SETTING_KEYS)[number], TKey> = {
  school_name: "schoolName",
  address: "address",
  phone: "phone",
  email: "email",
  eiin: "eiin",
  established: "established",
  principal_name: "principalName",
};

export default async function SettingsPage() {
  await requireAdmin();
  const { t } = await getI18n();
  const s = await getSettings();
  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="page-title">{t("settings")}</h1>
      <form action={saveSettingsAction} className="card space-y-4">
        <h2 className="font-bold">{t("schoolInfo")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {SETTING_KEYS.map((k) => (
            <div key={k} className={k === "school_name" || k === "address" ? "sm:col-span-2" : ""}>
              <label className="label">{t(LABELS[k])}</label>
              <input name={k} defaultValue={s[k]} required={k === "school_name"} className="input" />
            </div>
          ))}
        </div>
        <SubmitButton>{t("save")}</SubmitButton>
      </form>
    </div>
  );
}
