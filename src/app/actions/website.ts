"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ensureSchema } from "@/lib/migrate";
import { deleteMedia, saveUpload } from "@/lib/media";
import { getKind, safeUrl, slugify } from "@/lib/site-kinds";
import { IMAGE_KEYS, SITE_KEYS } from "@/lib/settings";
import { youtubeId } from "@/lib/youtube";
import { dateOrNull, intOrNull, str, todayBD } from "@/lib/format";

function refreshSite() {
  revalidatePath("/", "layout");
}

/* ───────────── সাধারণ কনটেন্ট (স্লাইডার, পেজ, ভিডিও…) ───────────── */

export async function saveItemAction(formData: FormData) {
  await requireAdmin();
  await ensureSchema();
  const sql = db();
  const kind = str(formData.get("kind"));
  const cfg = getKind(kind);
  if (!cfg) redirect("/website");
  const id = intOrNull(formData.get("id"));
  const base = `/website/${kind}`;
  const back = id ? `${base}?edit=${id}` : `${base}?new=1`;

  const v = {
    title: str(formData.get("title")),
    subtitle: str(formData.get("subtitle")),
    body: str(formData.get("body")),
    url: safeUrl(str(formData.get("url"))),
    category: str(formData.get("category")),
    slug: slugify(str(formData.get("slug"))),
  };
  for (const f of cfg.fields) if (f.required && !v[f.name]) redirect(`${back}&err=required`);
  if (kind === "video" && !youtubeId(v.url)) redirect(`${back}&err=invalidYoutube`);

  const sortOrder = intOrNull(formData.get("sort_order")) ?? 0;
  const active = formData.get("active") === "on";
  const flag = formData.get("flag") === "on";

  const old = id ? (await sql`SELECT image_id, file_id FROM site_items WHERE id = ${id} AND kind = ${kind}`)[0] : null;
  if (id && !old) redirect(base);

  const img = await saveUpload(formData.get("image"), { imageOnly: true });
  if (img.error) redirect(`${back}&err=${img.error}`);
  const file = await saveUpload(formData.get("file"));
  if (file.error) redirect(`${back}&err=${file.error}`);

  let imageId: number | null = old?.image_id ?? null;
  let fileId: number | null = old?.file_id ?? null;
  const toDelete: (number | null)[] = [];
  if (img.id) {
    toDelete.push(imageId);
    imageId = img.id;
  } else if (formData.get("image__remove") === "on") {
    toDelete.push(imageId);
    imageId = null;
  }
  if (file.id) {
    toDelete.push(fileId);
    fileId = file.id;
  } else if (formData.get("file__remove") === "on") {
    toDelete.push(fileId);
    fileId = null;
  }
  if (cfg.image?.required && !imageId) redirect(`${back}&err=imageRequired`);

  if (id) {
    await sql`UPDATE site_items SET title = ${v.title}, subtitle = ${v.subtitle}, body = ${v.body}, url = ${v.url},
      category = ${v.category}, slug = ${v.slug}, image_id = ${imageId}, file_id = ${fileId}, flag = ${flag},
      sort_order = ${sortOrder}, active = ${active} WHERE id = ${id}`;
  } else {
    const [r] = await sql`INSERT INTO site_items (kind, title, subtitle, body, url, category, slug, image_id, file_id, flag, sort_order, active)
      VALUES (${kind}, ${v.title}, ${v.subtitle}, ${v.body}, ${v.url}, ${v.category}, ${v.slug}, ${imageId}, ${fileId},
        ${flag}, ${sortOrder}, ${active}) RETURNING id`;
    if (kind === "page" && !v.slug) await sql`UPDATE site_items SET slug = ${"page-" + r.id} WHERE id = ${r.id}`;
  }
  if (kind === "page" && id && !v.slug) await sql`UPDATE site_items SET slug = ${"page-" + id} WHERE id = ${id}`;
  await deleteMedia(...toDelete);
  refreshSite();
  redirect(`${base}?msg=saved`);
}

export async function deleteItemAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const kind = str(formData.get("kind"));
  if (id) {
    const [old] = await sql`DELETE FROM site_items WHERE id = ${id} RETURNING image_id, file_id`;
    if (old) await deleteMedia(old.image_id, old.file_id);
  }
  refreshSite();
  redirect(`/website/${kind}?msg=deleted`);
}

/* ───────────── ওয়েবসাইটের সাধারণ তথ্য ───────────── */

export async function saveSiteSettingsAction(formData: FormData) {
  await requireAdmin();
  await ensureSchema();
  const sql = db();
  const current = Object.fromEntries(
    (await sql`SELECT key, value FROM settings`).map((r) => [r.key as string, r.value as string]),
  );
  const values: Record<string, string> = {};
  const toDelete: number[] = [];

  for (const k of SITE_KEYS) {
    if ((IMAGE_KEYS as readonly string[]).includes(k)) {
      const up = await saveUpload(formData.get(k), { imageOnly: true });
      if (up.error) redirect(`/website/general?err=${up.error}`);
      const oldId = parseInt(current[k] ?? "", 10);
      if (up.id) {
        values[k] = String(up.id);
        if (oldId) toDelete.push(oldId);
      } else if (formData.get(`${k}__remove`) === "on") {
        values[k] = "";
        if (oldId) toDelete.push(oldId);
      }
    } else if (k === "admission_open") {
      values[k] = formData.get(k) === "on" ? "1" : "";
    } else if (formData.has(k)) {
      let val = str(formData.get(k));
      if (k === "fee_url" || k === "app_url" || k === "facebook" || k === "youtube") val = safeUrl(val);
      if (k === "map_embed") {
        // কেউ পুরো <iframe> কোড পেস্ট করলে শুধু src অংশ রাখা
        const m = val.match(/src=["']([^"']+)["']/);
        val = m ? m[1] : val;
        if (val && !/^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(val)) val = "";
      }
      values[k] = val;
    }
  }
  const entries = Object.entries(values);
  if (entries.length) {
    await sql.transaction(
      entries.map(
        ([k, v]) => sql`INSERT INTO settings (key, value) VALUES (${k}, ${v}) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      ),
    );
  }
  await deleteMedia(...toDelete);
  refreshSite();
  redirect("/website/general?msg=saved");
}

/* ───────────── অনলাইন ভর্তি আবেদন ───────────── */

export async function submitAdmissionAction(formData: FormData) {
  await ensureSchema();
  if (str(formData.get("website"))) redirect("/admission?msg=applied"); // স্প্যাম-বট ফাঁদ
  const name = str(formData.get("student_name")).slice(0, 200);
  const phone = str(formData.get("phone")).slice(0, 30);
  if (!name || !phone) redirect("/admission?err=required");
  const photo = await saveUpload(formData.get("photo"), { imageOnly: true });
  if (photo.error) redirect(`/admission?err=${photo.error}`);
  const classId = intOrNull(formData.get("class_id"));
  await db()`INSERT INTO admissions (student_name, father_name, mother_name, dob, gender, phone, address, class_id,
      previous_school, note, photo_id)
    VALUES (${name}, ${str(formData.get("father_name")).slice(0, 200)}, ${str(formData.get("mother_name")).slice(0, 200)},
      ${dateOrNull(formData.get("dob"))}, ${str(formData.get("gender")).slice(0, 20)}, ${phone},
      ${str(formData.get("address")).slice(0, 500)}, ${classId}, ${str(formData.get("previous_school")).slice(0, 200)},
      ${str(formData.get("note")).slice(0, 1000)}, ${photo.id})`;
  redirect("/admission?msg=applied");
}

export async function setAdmissionStatusAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  const status = str(formData.get("status"));
  if (id && ["pending", "rejected", "accepted"].includes(status)) {
    await db()`UPDATE admissions SET status = ${status} WHERE id = ${id}`;
  }
  revalidatePath("/website/admissions");
  redirect("/website/admissions?msg=saved");
}

/** আবেদন থেকে সরাসরি শিক্ষার্থী হিসেবে ভর্তি */
export async function admitApplicationAction(formData: FormData) {
  await requireAdmin();
  const sql = db();
  const id = intOrNull(formData.get("id"));
  const [a] = id ? await sql`SELECT *, dob::text AS dob FROM admissions WHERE id = ${id} AND student_id IS NULL` : [];
  if (!a) redirect("/website/admissions");
  const [n] = await sql`SELECT COALESCE(max(id),0) + 1 AS n FROM students`;
  const admissionNo = `${todayBD().slice(0, 4)}${String(n.n).padStart(4, "0")}`;
  const [s] = await sql`INSERT INTO students (admission_no, name, father_name, mother_name, dob, gender, phone, address, class_id)
    VALUES (${admissionNo}, ${a.student_name}, ${a.father_name}, ${a.mother_name}, ${a.dob}, ${a.gender}, ${a.phone},
      ${a.address}, ${a.class_id}) RETURNING id`;
  await sql`UPDATE admissions SET status = 'accepted', student_id = ${s.id} WHERE id = ${id}`;
  revalidatePath("/students");
  redirect(`/students/${s.id}/edit?msg=saved`);
}

export async function deleteAdmissionAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) {
    const [old] = await db()`DELETE FROM admissions WHERE id = ${id} RETURNING photo_id`;
    if (old) await deleteMedia(old.photo_id);
  }
  revalidatePath("/website/admissions");
  redirect("/website/admissions?msg=deleted");
}

/* ───────────── যোগাযোগ বার্তা ───────────── */

export async function submitContactAction(formData: FormData) {
  await ensureSchema();
  if (str(formData.get("website"))) redirect("/contact?msg=messageSent");
  const name = str(formData.get("name")).slice(0, 200);
  const body = str(formData.get("body")).slice(0, 3000);
  if (!name || !body) redirect("/contact?err=required");
  await db()`INSERT INTO messages (name, phone, email, subject, body)
    VALUES (${name}, ${str(formData.get("phone")).slice(0, 30)}, ${str(formData.get("email")).slice(0, 200)},
      ${str(formData.get("subject")).slice(0, 200)}, ${body})`;
  redirect("/contact?msg=messageSent");
}

export async function markMessageAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  const read = str(formData.get("read")) === "1";
  if (id) await db()`UPDATE messages SET is_read = ${read} WHERE id = ${id}`;
  revalidatePath("/website/messages");
  redirect("/website/messages");
}

export async function deleteMessageAction(formData: FormData) {
  await requireAdmin();
  const id = intOrNull(formData.get("id"));
  if (id) await db()`DELETE FROM messages WHERE id = ${id}`;
  revalidatePath("/website/messages");
  redirect("/website/messages?msg=deleted");
}
