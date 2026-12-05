import { db } from "./db";

export const SETTING_KEYS = ["school_name", "address", "phone", "email", "eiin", "established", "principal_name"] as const;
export type Settings = Record<(typeof SETTING_KEYS)[number], string>;

export async function getSettings(): Promise<Settings> {
  const out = Object.fromEntries(SETTING_KEYS.map((k) => [k, ""])) as Settings;
  try {
    const rows = await db()`SELECT key, value FROM settings`;
    for (const r of rows) if (r.key in out) out[r.key as keyof Settings] = r.value;
  } catch {
    /* টেবিল এখনো তৈরি হয়নি */
  }
  return out;
}

export async function getSchoolName(): Promise<string> {
  return (await getSettings()).school_name;
}
