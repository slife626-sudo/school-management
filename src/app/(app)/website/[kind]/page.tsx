import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";
import { ensureSchema } from "@/lib/migrate";
import { mediaUrl } from "@/lib/media";
import { getKind, L } from "@/lib/site-kinds";
import { youtubeId, youtubeThumb } from "@/lib/youtube";
import { deleteItemAction, saveItemAction } from "@/app/actions/website";
import { FileInput } from "@/components/image-input";
import { ConfirmButton, SubmitButton } from "@/components/ui";

/** স্লাইডার, পেজ, পরিচালনা পরিষদ, ভিডিও, প্রকাশনা, গ্যালারি, অঙ্গপ্রতিষ্ঠান — সবার জন্য একটি পেজ */
export default async function SiteItemsPage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ edit?: string; new?: string }>;
}) {
  await requireAdmin();
  await ensureSchema();
  const { lang, t } = await getI18n();
  const cfg = getKind((await params).kind);
  if (!cfg) notFound();
  const sp = await searchParams;
  const editId = parseInt(sp.edit ?? "", 10) || null;
  const showForm = !!editId || sp.new === "1";

  const items = await db()`SELECT * FROM site_items WHERE kind = ${cfg.kind} ORDER BY sort_order, id DESC`;
  const editing = editId ? items.find((i) => i.id === editId) : null;
  const e = editing ?? {};
  const categories = cfg.kind === "photo" ? [...new Set(items.map((i) => i.category as string).filter(Boolean))] : [];

  const publicLink = (i: (typeof items)[number]) =>
    cfg.kind === "page" ? `/p/${i.slug}` : cfg.publicPath ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/website" className="text-sm text-slate-500 hover:underline">← {t("website")}</Link>
          <h1 className="page-title">{cfg.icon} {L(lang, cfg.label)}</h1>
          <p className="text-sm text-slate-500">{L(lang, cfg.desc)}</p>
        </div>
        {!showForm && (
          <Link href={`/website/${cfg.kind}?new=1`} className="btn-primary">➕ {t("addNew")}</Link>
        )}
      </div>

      {showForm && (
        <form action={saveItemAction} key={editing?.id ?? "new"} className="card space-y-4 border-brand-500">
          <h2 className="font-bold">{editing ? t("edit") : `➕ ${t("addNew")}`}</h2>
          <input type="hidden" name="kind" value={cfg.kind} />
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-4 sm:grid-cols-2">
            {cfg.fields.map((f) => (
              <div key={f.name} className={f.textarea ? "sm:col-span-2" : ""}>
                <label className="label">{L(lang, f.label)}{f.required ? " *" : ""}</label>
                {f.textarea ? (
                  <textarea
                    name={f.name}
                    rows={f.textarea}
                    required={f.required}
                    defaultValue={e[f.name] ?? ""}
                    placeholder={f.placeholder ? L(lang, f.placeholder) : undefined}
                    className="input"
                  />
                ) : (
                  <input
                    name={f.name}
                    required={f.required}
                    defaultValue={e[f.name] ?? ""}
                    placeholder={f.placeholder ? L(lang, f.placeholder) : undefined}
                    list={f.name === "category" ? "cats" : undefined}
                    className="input"
                  />
                )}
                {f.hint && <p className="mt-1 text-xs text-slate-500">{L(lang, f.hint)}</p>}
              </div>
            ))}
            {categories.length > 0 && (
              <datalist id="cats">
                {categories.map((c) => <option key={c} value={c} />)}
              </datalist>
            )}
            {cfg.image && (
              <FileInput
                name="image"
                accept="image/*"
                label={L(lang, cfg.image.label)}
                required={cfg.image.required}
                maxSize={cfg.image.maxSize}
                currentUrl={mediaUrl(e.image_id)}
                removeLabel={cfg.image.required ? undefined : t("removeFile")}
              />
            )}
            {cfg.file && (
              <FileInput
                name="file"
                accept="application/pdf"
                label={L(lang, cfg.file.label)}
                currentUrl={mediaUrl(e.file_id)}
                removeLabel={t("removeFile")}
              />
            )}
            <div>
              <label className="label">{t("sortOrder")}</label>
              <input name="sort_order" type="number" defaultValue={e.sort_order ?? items.length + 1} className="input w-28" />
            </div>
            <div className="flex flex-col justify-end gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="active" defaultChecked={editing ? editing.active : true} className="h-4 w-4" />
                🌐 {t("showActive")}
              </label>
              {cfg.flag && (
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="flag" defaultChecked={editing ? editing.flag : !!cfg.defaultFlag} className="h-4 w-4" />
                  {L(lang, cfg.flag.label)}
                </label>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <SubmitButton>💾 {t("save")}</SubmitButton>
            <Link href={`/website/${cfg.kind}`} className="btn-secondary">{t("cancel")}</Link>
          </div>
        </form>
      )}

      <div className={cfg.kind === "photo" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" : "space-y-2"}>
        {items.length === 0 && <div className="card text-slate-500">{t("noData")}</div>}
        {items.map((i) => {
          const vid = cfg.kind === "video" ? youtubeId(i.url) : null;
          const thumb = i.image_id ? mediaUrl(i.image_id) : vid ? youtubeThumb(vid) : null;
          const link = publicLink(i);
          if (cfg.kind === "photo") {
            return (
              <div key={i.id} className={`card overflow-hidden p-0 ${i.active ? "" : "opacity-50"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb ?? ""} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
                <div className="space-y-1 p-2 text-xs">
                  <div className="truncate font-medium">{i.title || "—"}</div>
                  {i.category && <span className="badge bg-brand-50 text-brand-700">{i.category}</span>}
                  <div className="flex gap-1 pt-1">
                    <Link href={`/website/photo?edit=${i.id}`} className="btn-secondary btn-sm">{t("edit")}</Link>
                    <form action={deleteItemAction}>
                      <input type="hidden" name="id" value={i.id} />
                      <input type="hidden" name="kind" value={cfg.kind} />
                      <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
                    </form>
                  </div>
                </div>
              </div>
            );
          }
          return (
            <div key={i.id} className={`card flex items-center gap-3 p-3 ${i.id === editId ? "ring-2 ring-brand-500" : ""}`}>
              <span className="w-8 text-center text-xs text-slate-400">{i.sort_order}</span>
              {thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover" loading="lazy" />
              ) : (
                <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xl">{cfg.icon}</span>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{i.title}</div>
                <div className="truncate text-xs text-slate-500">
                  {[i.subtitle, cfg.kind === "page" ? `/p/${i.slug}` : "", i.file_id ? "📎 PDF" : "", i.url && cfg.kind !== "video" ? i.url : ""]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              {!i.active && <span className="badge bg-slate-200 text-slate-600">{t("hidden")}</span>}
              {cfg.flag && i.flag && <span className="badge bg-brand-50 text-brand-700">{t("menu")}</span>}
              <div className="flex shrink-0 gap-1">
                {link && i.active && (
                  <Link href={link} target="_blank" className="btn-secondary btn-sm">↗</Link>
                )}
                <Link href={`/website/${cfg.kind}?edit=${i.id}`} className="btn-secondary btn-sm">{t("edit")}</Link>
                <form action={deleteItemAction}>
                  <input type="hidden" name="id" value={i.id} />
                  <input type="hidden" name="kind" value={cfg.kind} />
                  <ConfirmButton message={t("confirmDelete")}>✕</ConfirmButton>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
