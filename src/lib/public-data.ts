import { db, type Row } from "./db";
import { ensureSchema } from "./migrate";
import { getSettings, type Settings } from "./settings";
import { getSession } from "./auth";

export type SiteData = {
  settings: Settings;
  menuPages: Row[];
  affiliates: Row[];
  loggedIn: boolean;
};

/** পাবলিক সাইটের হেডার/ফুটারের জন্য দরকারি তথ্য */
export async function getSiteData(): Promise<SiteData> {
  await ensureSchema();
  const sql = db();
  const [settings, menuPages, affiliates, session] = await Promise.all([
    getSettings(),
    sql`SELECT title, slug FROM site_items WHERE kind = 'page' AND active AND flag ORDER BY sort_order, id`,
    sql`SELECT title, url, image_id FROM site_items WHERE kind = 'affiliate' AND active ORDER BY sort_order, id`,
    getSession(),
  ]);
  return { settings, menuPages, affiliates, loggedIn: !!session };
}

export async function getItems(kind: string, limit = 200): Promise<Row[]> {
  return db()`SELECT * FROM site_items WHERE kind = ${kind} AND active ORDER BY sort_order, id DESC LIMIT ${limit}`;
}
