import Link from "next/link";
import type { T } from "@/lib/i18n";

export function FeeTabs({ t, active }: { t: T; active: "collect" | "payments" | "dues" | "types" }) {
  const tabs = [
    { key: "collect", href: "/fees", label: `💳 ${t("collectFee")}` },
    { key: "payments", href: "/fees/payments", label: `📋 ${t("payments")}` },
    { key: "dues", href: "/fees/dues", label: `⏳ ${t("dues")}` },
    { key: "types", href: "/fees/types", label: `🏷️ ${t("feeTypes")}` },
  ];
  return (
    <div className="no-print flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={tab.key === active ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
