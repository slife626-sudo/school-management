import { mediaUrl } from "@/lib/media";

export function Avatar({ id, name, className = "" }: { id: number | null; name: string; className?: string }) {
  return id ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={mediaUrl(id)} alt={name} className={`shrink-0 rounded-full object-cover ${className}`} loading="lazy" />
  ) : (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-teal-100 text-2xl font-bold text-teal-700 ${className}`}>
      {name?.slice(0, 1)}
    </span>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function TeacherCard({ tc }: { tc: any }) {
  return (
    <div className="group relative overflow-hidden rounded-xl bg-slate-200 shadow-sm">
      {tc.photo_id ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaUrl(tc.photo_id)} alt={tc.name} className="aspect-[3/4] w-full object-cover transition group-hover:scale-105" loading="lazy" />
      ) : (
        <div className="flex aspect-[3/4] w-full items-center justify-center bg-gradient-to-b from-slate-200 to-slate-300 text-6xl">👤</div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-3 pt-10 text-white">
        <div className="text-[10px] uppercase tracking-wide opacity-80">{tc.designation}</div>
        <div className="text-sm font-bold leading-tight">{tc.name}</div>
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function PublicationCard({ p, label }: { p: any; label: string }) {
  const href = p.file_id ? mediaUrl(p.file_id) : p.url;
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      {p.image_id ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaUrl(p.image_id)} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex aspect-[3/4] items-center justify-center bg-slate-100 text-5xl">📘</div>
      )}
      <div className="flex flex-1 flex-col justify-between gap-2 p-3">
        <div className="text-center text-sm font-semibold">{p.title}</div>
        {href && (
          <a href={href} target="_blank" rel="noopener" className="rounded-md bg-teal-700 py-1.5 text-center text-xs font-semibold text-white hover:bg-teal-800">
            ⬇ {label}
          </a>
        )}
      </div>
    </div>
  );
}
