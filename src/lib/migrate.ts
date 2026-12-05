import { db } from "./db";
import { EXTRA_STATEMENTS } from "./schema";

let ready: Promise<void> | null = null;

/** নতুন ফিচারের টেবিল না থাকলে তৈরি করে (প্রতি সার্ভার চালুতে একবার) */
export function ensureSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const sql = db();
      for (const stmt of EXTRA_STATEMENTS) {
        try {
          await sql.query(stmt);
        } catch (e) {
          // একসাথে দুটি রিকোয়েস্ট একই টেবিল বানাতে গেলে এই ত্রুটি আসতে পারে — উপেক্ষা করা নিরাপদ
          const code = (e as { code?: string }).code;
          if (code !== "42P07" && code !== "23505" && code !== "42701") throw e;
        }
      }
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}
