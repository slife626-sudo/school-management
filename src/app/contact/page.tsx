import { getI18n } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { submitContactAction } from "@/app/actions/website";
import { PageHeader, PublicShell } from "@/components/public-shell";
import { SubmitButton } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { t } = await getI18n();
  const s = await getSettings();
  const info = [
    s.address && { icon: "📍", label: t("address"), value: s.address },
    s.phone && { icon: "📞", label: t("phone"), value: [s.phone, s.phone2].filter(Boolean).join(", ") },
    s.email && { icon: "✉️", label: t("email"), value: s.email },
    s.eiin && { icon: "🏫", label: "EIIN", value: s.eiin },
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  return (
    <PublicShell>
      <PageHeader title={t("contact")} sub={s.school_name} />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-2">
        <div className="space-y-4">
          {info.map((i) => (
            <div key={i.label} className="flex gap-4 rounded-xl border border-slate-200 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xl">{i.icon}</span>
              <div>
                <div className="text-xs text-slate-500">{i.label}</div>
                <div className="font-semibold">{i.value}</div>
              </div>
            </div>
          ))}
          {s.map_embed && (
            <iframe src={s.map_embed} className="h-72 w-full rounded-xl border-0 shadow" loading="lazy" title="map" />
          )}
        </div>
        <form action={submitContactAction} className="card space-y-4">
          <h2 className="text-lg font-bold text-teal-800">✉️ {t("sendMessage")}</h2>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{t("name")} *</label>
              <input name="name" required maxLength={200} className="input" />
            </div>
            <div>
              <label className="label">{t("phone")}</label>
              <input name="phone" type="tel" maxLength={30} className="input" />
            </div>
            <div>
              <label className="label">{t("email")}</label>
              <input name="email" type="email" maxLength={200} className="input" />
            </div>
            <div>
              <label className="label">{t("subjectLine")}</label>
              <input name="subject" maxLength={200} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("message")} *</label>
              <textarea name="body" rows={6} required maxLength={3000} className="input" />
            </div>
          </div>
          <SubmitButton className="btn w-full bg-teal-700 text-white hover:bg-teal-800">{t("sendMessage")}</SubmitButton>
        </form>
      </div>
    </PublicShell>
  );
}
