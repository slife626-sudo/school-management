import { setLangAction } from "@/app/actions/auth";
import type { Lang } from "@/lib/i18n";

export function LangSwitch({ lang }: { lang: Lang }) {
  return (
    <form action={setLangAction} className="inline-flex overflow-hidden rounded-lg border border-slate-300 text-xs">
      <button
        name="lang"
        value="bn"
        className={`px-2.5 py-1.5 font-semibold ${lang === "bn" ? "bg-brand-600 text-white" : "bg-white text-slate-600"}`}
      >
        বাংলা
      </button>
      <button
        name="lang"
        value="en"
        className={`px-2.5 py-1.5 font-semibold ${lang === "en" ? "bg-brand-600 text-white" : "bg-white text-slate-600"}`}
      >
        EN
      </button>
    </form>
  );
}
