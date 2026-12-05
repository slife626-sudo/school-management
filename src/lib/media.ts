import { db } from "./db";

export const MAX_UPLOAD = 4 * 1024 * 1024; // Vercel-এর সীমা ~৪.৫MB
const ALLOWED = /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/;

export type UploadResult = { id: number | null; error?: "fileTooLarge" | "fileType" };

/** ফর্মের ফাইল ডাটাবেসে রাখে; ফাইল না দিলে id = null */
export async function saveUpload(file: FormDataEntryValue | null, opts: { imageOnly?: boolean } = {}): Promise<UploadResult> {
  if (!file || typeof file === "string" || file.size === 0) return { id: null };
  if (file.size > MAX_UPLOAD) return { id: null, error: "fileTooLarge" };
  const mime = file.type || "application/octet-stream";
  if (!ALLOWED.test(mime) || (opts.imageOnly && !mime.startsWith("image/"))) return { id: null, error: "fileType" };
  const hex = Buffer.from(await file.arrayBuffer()).toString("hex");
  const [r] = await db()`INSERT INTO media (name, mime, size, data)
    VALUES (${file.name.slice(0, 200)}, ${mime}, ${file.size}, decode(${hex}, 'hex')) RETURNING id`;
  return { id: r.id as number };
}

/** আর ব্যবহার হচ্ছে না এমন ফাইল মুছে জায়গা খালি করে */
export async function deleteMedia(...ids: (number | null | undefined)[]) {
  const list = ids.filter((x): x is number => typeof x === "number" && x > 0);
  if (list.length) await db()`DELETE FROM media WHERE id = ANY(${list})`;
}

export function mediaUrl(id: number | string | null | undefined) {
  return id ? `/media/${id}` : "";
}
