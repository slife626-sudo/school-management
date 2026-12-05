import { db } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = parseInt((await params).id, 10);
  if (!id) return new Response("Not found", { status: 404 });
  const [m] = await db()`SELECT name, mime, encode(data, 'base64') AS b64 FROM media WHERE id = ${id}`;
  if (!m) return new Response("Not found", { status: 404 });
  const bytes = Buffer.from(m.b64 as string, "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": m.mime,
      "Content-Length": String(bytes.length),
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(m.name || `file-${id}`)}`,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
