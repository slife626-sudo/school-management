import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n";
import { setupAction, isSetupDone } from "@/app/actions/auth";
import { FlashMessages } from "@/components/flash";
import { LangSwitch } from "@/components/lang-switch";
import { SubmitButton } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  if (await isSetupDone()) redirect("/login");
  const { lang, t } = await getI18n();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-slate-200 p-4">
      <div className="w-full max-w-md">
        <div className="mb-4 flex justify-end">
          <LangSwitch lang={lang} />
        </div>
        <div className="card">
          <h1 className="mb-1 text-lg font-bold">⚙️ {t("setupTitle")}</h1>
          <p className="mb-5 text-sm text-slate-500">{t("setupDesc")}</p>
          <FlashMessages lang={lang} />
          <form action={setupAction} className="space-y-4">
            <div>
              <label className="label">{t("schoolName")} *</label>
              <input name="school_name" required className="input" />
            </div>
            <div>
              <label className="label">{t("adminName")} *</label>
              <input name="name" required className="input" />
            </div>
            <div>
              <label className="label">{t("email")} *</label>
              <input name="email" type="email" required className="input" />
            </div>
            <div>
              <label className="label">{t("password")} *</label>
              <input name="password" type="password" minLength={6} required className="input" />
            </div>
            <SubmitButton className="btn-primary w-full">{t("startSetup")}</SubmitButton>
          </form>
        </div>
      </div>
    </div>
  );
}
