import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { getSettings, type SettingKey } from "@/lib/settings";
import { mediaUrl } from "@/lib/media";
import { L, type Pair } from "@/lib/site-kinds";
import { saveSiteSettingsAction } from "@/app/actions/website";
import { FileInput } from "@/components/image-input";
import { SubmitButton } from "@/components/ui";

type F = { k: SettingKey; label: Pair; type?: "textarea" | "image" | "checkbox"; rows?: number; ph?: Pair; wide?: boolean };

const SECTIONS: { title: Pair; hint?: Pair; fields: F[] }[] = [
  {
    title: ["লোগো ও হেডার", "Logo & header"],
    fields: [
      { k: "logo", label: ["লোগো", "Logo"], type: "image" },
      { k: "tagline", label: ["ট্যাগলাইন (নামের উপরে ছোট লেখা)", "Tagline"], ph: ["যেমন: আধুনিক ও নৈতিক শিক্ষার প্রতিষ্ঠান", "e.g. Excellence in education"] },
      {
        k: "hero_text",
        label: ["হোমপেজের মূল বিবরণ (স্লাইডার না থাকলে দেখায়)", "Home intro text (shown when there are no slides)"],
        type: "textarea",
        rows: 3,
        wide: true,
      },
    ],
  },
  {
    title: ["পরিসংখ্যান (হোমপেজে)", "Statistics (home page)"],
    hint: ["যেমন: ১৯৯২ — প্রতিষ্ঠাকাল, ৩৫০০+ — শিক্ষার্থী, ১৪৫+ — শিক্ষক", "e.g. 1992 — Founded, 3500+ — Students"],
    fields: [
      { k: "stat1_value", label: ["সংখ্যা ১", "Value 1"] },
      { k: "stat1_label", label: ["লেবেল ১", "Label 1"] },
      { k: "stat2_value", label: ["সংখ্যা ২", "Value 2"] },
      { k: "stat2_label", label: ["লেবেল ২", "Label 2"] },
      { k: "stat3_value", label: ["সংখ্যা ৩", "Value 3"] },
      { k: "stat3_label", label: ["লেবেল ৩", "Label 3"] },
    ],
  },
  {
    title: ["পরিচিতি অংশ", "About section"],
    fields: [
      { k: "about_image", label: ["পরিচিতির ছবি", "About image"], type: "image" },
      { k: "about_text", label: ["পরিচিতি", "About text"], type: "textarea", rows: 8, wide: true },
    ],
  },
  {
    title: ["অনলাইন ফি পেমেন্ট অংশ", "Online fee payment section"],
    hint: [
      "আপনার বিকাশ/নগদ মার্চেন্ট পেমেন্ট পেজ বা SSLCommerz লিংক দিন। লিংক না দিলে এই অংশ লুকানো থাকবে।",
      "Link to your bKash/Nagad merchant or SSLCommerz page. Hidden if empty.",
    ],
    fields: [
      { k: "fee_title", label: ["শিরোনাম", "Title"], ph: ["অনলাইন ফি পেমেন্ট সেকশন", "Online fee payment"] },
      { k: "fee_button", label: ["বাটনের লেখা", "Button text"], ph: ["অনলাইন পেমেন্ট করুন", "Pay online"] },
      { k: "fee_text", label: ["বিবরণ", "Description"], type: "textarea", rows: 2, wide: true },
      { k: "fee_url", label: ["পেমেন্ট লিংক", "Payment link"], ph: ["https://...", "https://..."], wide: true },
    ],
  },
  {
    title: ["অনলাইন ভর্তি", "Online admission"],
    fields: [
      { k: "admission_open", label: ["ওয়েবসাইটে ভর্তি আবেদন চালু রাখুন", "Accept online applications"], type: "checkbox", wide: true },
      { k: "admission_note", label: ["ভর্তি সংক্রান্ত নির্দেশনা", "Admission instructions"], type: "textarea", rows: 3, wide: true },
    ],
  },
  {
    title: ["মোবাইল অ্যাপ অংশ", "Mobile app section"],
    hint: ["Google Play লিংক না দিলে এই অংশ লুকানো থাকবে", "Hidden if the Google Play link is empty"],
    fields: [
      { k: "app_title", label: ["শিরোনাম", "Title"] },
      { k: "app_url", label: ["Google Play লিংক", "Google Play link"] },
      { k: "app_text", label: ["বিবরণ", "Description"], type: "textarea", rows: 3, wide: true },
      { k: "app_qr", label: ["QR কোড ছবি", "QR code image"], type: "image" },
    ],
  },
  {
    title: ["ফুটার ও যোগাযোগ", "Footer & contact"],
    hint: [
      "ঠিকানা, ফোন, ইমেইল 'সেটিংস' পেজ থেকে আসে। ম্যাপের জন্য Google Maps → Share → Embed a map থেকে কোড পেস্ট করুন।",
      "Address/phone/email come from Settings. For the map paste the Google Maps embed code.",
    ],
    fields: [
      { k: "footer_text", label: ["ফুটারের ছোট পরিচিতি", "Footer short text"], type: "textarea", rows: 3, wide: true },
      { k: "phone2", label: ["দ্বিতীয় ফোন নম্বর", "Second phone"] },
      { k: "facebook", label: ["ফেসবুক পেজ লিংক", "Facebook page link"] },
      { k: "youtube", label: ["YouTube চ্যানেল লিংক", "YouTube channel link"] },
      { k: "map_embed", label: ["Google Map embed কোড", "Google Map embed code"], type: "textarea", rows: 2, wide: true },
    ],
  },
];

export default async function WebsiteGeneralPage() {
  await requireAdmin();
  await ensureSchema();
  const { lang, t } = await getI18n();
  const s = await getSettings();

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <Link href="/website" className="text-sm text-slate-500 hover:underline">← {t("website")}</Link>
        <h1 className="page-title">⚙️ {t("generalInfo")}</h1>
        <p className="text-sm text-slate-500">
          {t("schoolInfo")}: <Link href="/settings" className="link">{t("settings")} →</Link>
        </p>
      </div>
      <form action={saveSiteSettingsAction} className="space-y-5">
        {SECTIONS.map((sec) => (
          <section key={sec.title[0]} className="card space-y-4">
            <div>
              <h2 className="font-bold">{L(lang, sec.title)}</h2>
              {sec.hint && <p className="text-xs text-slate-500">{L(lang, sec.hint)}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {sec.fields.map((f) => (
                <div key={f.k} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>
                  {f.type === "image" ? (
                    <FileInput
                      name={f.k}
                      label={L(lang, f.label)}
                      maxSize={f.k === "about_image" ? 1400 : 600}
                      currentUrl={mediaUrl(s[f.k])}
                      removeLabel={t("removeFile")}
                    />
                  ) : f.type === "checkbox" ? (
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <input type="checkbox" name={f.k} defaultChecked={s[f.k] === "1"} className="h-4 w-4" />
                      {L(lang, f.label)}
                    </label>
                  ) : (
                    <>
                      <label className="label">{L(lang, f.label)}</label>
                      {f.type === "textarea" ? (
                        <textarea name={f.k} rows={f.rows ?? 3} defaultValue={s[f.k]} className="input" />
                      ) : (
                        <input name={f.k} defaultValue={s[f.k]} placeholder={f.ph ? L(lang, f.ph) : undefined} className="input" />
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
        <div className="sticky bottom-0 -mx-1 bg-slate-100/90 px-1 py-3 backdrop-blur">
          <SubmitButton>💾 {t("save")}</SubmitButton>
        </div>
      </form>
    </div>
  );
}
