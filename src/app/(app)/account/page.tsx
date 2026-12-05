import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { changePasswordAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui";

export default async function AccountPage() {
  const user = await requireUser();
  const { t } = await getI18n();
  return (
    <div className="max-w-md space-y-6">
      <h1 className="page-title">{t("myAccount")}</h1>
      <div className="card space-y-1 text-sm">
        <div><b>{t("name")}:</b> {user.name}</div>
        <div><b>{t("email")}:</b> {user.email}</div>
        <div><b>{t("role")}:</b> {user.role === "admin" ? t("admin") : t("teacher")}</div>
      </div>
      <form action={changePasswordAction} className="card space-y-4">
        <h2 className="font-bold">{t("changePassword")}</h2>
        <div>
          <label className="label">{t("currentPassword")}</label>
          <input type="password" name="current" required className="input" />
        </div>
        <div>
          <label className="label">{t("password")}</label>
          <input type="password" name="password" minLength={6} required className="input" />
        </div>
        <SubmitButton>{t("save")}</SubmitButton>
      </form>
    </div>
  );
}
