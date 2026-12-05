"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type Slide = { img: string; title: string; body: string; btn: string; url: string };

export function HeroSlider({ slides, stats, tagline }: { slides: Slide[]; stats: { v: string; l: string }[]; tagline: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [slides.length]);
  const s = slides[i];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-teal-50">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
        <div key={i} className="animate-[fadeIn_.6s_ease]">
          {tagline && (
            <span className="mb-3 inline-block rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">✦ {tagline}</span>
          )}
          <h1 className="text-3xl font-bold leading-tight text-teal-900 md:text-4xl">{s.title}</h1>
          {s.body && <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-600">{s.body}</p>}
          {s.btn && s.url && (
            <Link href={s.url} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800">
              {s.btn} →
            </Link>
          )}
          {stats.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-6">
              {stats.map((st) => (
                <div key={st.l} className="flex items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-teal-700">★</span>
                  <div>
                    <div className="text-xl font-bold text-teal-900">{st.v}</div>
                    <div className="text-xs text-slate-500">{st.l}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="relative">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-3xl bg-teal-200/60" />
          <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full border-8 border-teal-100" />
          {s.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s.img} src={s.img} alt={s.title} className="relative aspect-[4/3] w-full rounded-3xl border-8 border-white object-cover shadow-xl" />
          ) : (
            <div className="relative flex aspect-[4/3] w-full items-center justify-center rounded-3xl border-8 border-white bg-teal-100 text-7xl shadow-xl">🏫</div>
          )}
        </div>
      </div>
      {slides.length > 1 && (
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 pb-6">
          <div className="flex gap-1.5">
            {slides.map((_, k) => (
              <button
                key={k}
                type="button"
                aria-label={`slide ${k + 1}`}
                onClick={() => setI(k)}
                className={`h-1.5 rounded-full transition-all ${k === i ? "w-8 bg-teal-700" : "w-3 bg-teal-200"}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setI((i - 1 + slides.length) % slides.length)} className="h-9 w-9 rounded-full border border-teal-200 bg-white">‹</button>
            <button type="button" onClick={() => setI((i + 1) % slides.length)} className="h-9 w-9 rounded-full border border-teal-200 bg-white">›</button>
          </div>
        </div>
      )}
    </section>
  );
}
