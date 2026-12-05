import Link from "next/link";
import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n";
import { getSession } from "@/lib/auth";
import { loginAction, isSetupDone } from "@/app/actions/auth";
import { FlashMessages } from "@/components/flash";
import { LangSwitch } from "@/components/lang-switch";
import { SubmitButton } from "@/components/ui";
import { getSchoolName } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/dashboard");
  if (!(await isSetupDone())) redirect("/setup");
  const { lang, t } = await getI18n();
  const schoolName = await getSchoolName();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-slate-200 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex justify-end">
          <LangSwitch lang={lang} />
        </div>
        <div className="card">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-3xl">🏫</div>
            <h1 className="text-lg font-bold">{schoolName || t("appName")}</h1>
            <p className="text-sm text-slate-500">{t("loginTitle")}</p>
          </div>
          <FlashMessages lang={lang} />
          <form action={loginAction} className="space-y-4">
            <div>
              <label className="label">{t("email")}</label>
              <input name="email" type="email" required className="input" autoComplete="username" />
            </div>
            <div>
              <label className="label">{t("password")}</label>
              <input name="password" type="password" required className="input" autoComplete="current-password" />
            </div>
            <SubmitButton className="btn-primary w-full">{t("login")}</SubmitButton>
          </form>
          <div className="mt-4 text-center text-sm">
            <Link href="/" className="link">← 🌐 {t("publicSite")}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
