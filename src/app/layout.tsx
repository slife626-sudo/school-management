import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import { getLang } from "@/lib/i18n";
import "./globals.css";

const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
});

export const metadata: Metadata = {
  title: "School Management System",
  description: "স্কুল ম্যানেজমেন্ট সিস্টেম — শিক্ষার্থী, হাজিরা, পরীক্ষা, ফি ও হিসাব",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={hind.variable}>
      <body className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">{children}</body>
    </html>
  );
}
