import { db } from "./db";

/** মূল প্রতিষ্ঠানের তথ্য (সেটিংস পেজ) */
export const SETTING_KEYS = ["school_name", "address", "phone", "email", "eiin", "established", "principal_name"] as const;

/** ওয়েবসাইটের তথ্য (ওয়েবসাইট → সাধারণ তথ্য) */
export const SITE_KEYS = [
  "logo",
  "tagline",
  "hero_text",
  "stat1_value",
  "stat1_label",
  "stat2_value",
  "stat2_label",
  "stat3_value",
  "stat3_label",
  "about_text",
  "about_image",
  "fee_title",
  "fee_text",
  "fee_button",
  "fee_url",
  "app_title",
  "app_text",
  "app_url",
  "app_qr",
  "footer_text",
  "phone2",
  "facebook",
  "youtube",
  "map_embed",
  "admission_open",
  "admission_note",
] as const;

/** যেগুলোতে ছবি আপলোড হয় (মান = media id) */
export const IMAGE_KEYS = ["logo", "about_image", "app_qr"] as const;

export type SettingKey = (typeof SETTING_KEYS)[number] | (typeof SITE_KEYS)[number];
export type Settings = Record<SettingKey, string>;
export const ALL_KEYS: SettingKey[] = [...SETTING_KEYS, ...SITE_KEYS];

export async function getSettings(): Promise<Settings> {
  const out = Object.fromEntries(ALL_KEYS.map((k) => [k, ""])) as Settings;
  try {
    const rows = await db()`SELECT key, value FROM settings`;
    for (const r of rows) if (r.key in out) out[r.key as SettingKey] = r.value;
  } catch {
    /* টেবিল এখনো তৈরি হয়নি */
  }
  return out;
}

export async function getSchoolName(): Promise<string> {
  return (await getSettings()).school_name;
}
