import type { Lang } from "./i18n";

export type Pair = readonly [string, string];
export const L = (lang: Lang, p: Pair) => (lang === "en" ? p[1] : p[0]);

export type TextField = {
  name: "title" | "subtitle" | "body" | "url" | "category" | "slug";
  label: Pair;
  required?: boolean;
  textarea?: number; // সারির সংখ্যা
  placeholder?: Pair;
  hint?: Pair;
};

export type KindConfig = {
  kind: string;
  label: Pair;
  desc: Pair;
  icon: string;
  fields: TextField[];
  image?: { label: Pair; required?: boolean; maxSize?: number };
  file?: { label: Pair };
  flag?: { label: Pair };
  publicPath?: string;
  defaultFlag?: boolean;
};

/** ওয়েবসাইটের সব ধরনের কনটেন্ট — একই Admin পেজ দিয়ে পরিচালিত হয় */
export const KINDS: KindConfig[] = [
  {
    kind: "slide",
    label: ["হোম স্লাইডার", "Home slider"],
    desc: ["হোমপেজের উপরের বড় ছবি ও লেখা", "Big images and text at the top of the home page"],
    icon: "🖼️",
    fields: [
      { name: "title", label: ["শিরোনাম", "Heading"], required: true },
      { name: "body", label: ["ছোট বিবরণ", "Short text"], textarea: 3 },
      { name: "subtitle", label: ["বাটনের লেখা", "Button text"], placeholder: ["যেমন: আরও জানুন", "e.g. Learn more"] },
      { name: "url", label: ["বাটনের লিংক", "Button link"], placeholder: ["/p/about বা https://...", "/p/about or https://..."] },
    ],
    image: { label: ["ছবি (চওড়া, যেমন ১৬০০×৯০০)", "Image (wide, e.g. 1600×900)"], required: true, maxSize: 1800 },
    publicPath: "/",
  },
  {
    kind: "page",
    label: ["পেজ সমূহ", "Pages"],
    desc: ["আমাদের সম্পর্কে, ইতিহাস, লক্ষ্য-উদ্দেশ্য ইত্যাদি পেজ", "About us, history, mission and other pages"],
    icon: "📄",
    fields: [
      { name: "title", label: ["পেজের নাম", "Page title"], required: true },
      {
        name: "slug",
        label: ["লিংকের নাম (ইংরেজিতে)", "Link name (English)"],
        placeholder: ["যেমন: about", "e.g. about"],
        hint: [
          "'about' নামে পেজ বানালে হোমপেজের পরিচিতি অংশের 'আরও পড়ুন' বাটন এখানে আসবে",
          "A page named 'about' is linked from the home page intro",
        ],
      },
      { name: "body", label: ["পেজের লেখা", "Page content"], textarea: 14 },
    ],
    image: { label: ["ছবি (ঐচ্ছিক)", "Image (optional)"] },
    flag: { label: ["উপরের মেনুতে দেখান", "Show in top menu"] },
    defaultFlag: true,
    publicPath: "/p",
  },
  {
    kind: "committee",
    label: ["পরিচালনা পরিষদ", "Governing body"],
    desc: ["সভাপতি, সদস্যদের নাম, পদবি ও ছবি", "Chairman and members with photos"],
    icon: "🏛️",
    fields: [
      { name: "title", label: ["নাম", "Name"], required: true },
      { name: "subtitle", label: ["পদবি", "Designation"], placeholder: ["যেমন: সভাপতি", "e.g. Chairman"] },
      { name: "body", label: ["পরিচিতি (ঐচ্ছিক)", "Bio (optional)"], textarea: 3 },
    ],
    image: { label: ["ছবি", "Photo"], maxSize: 600 },
    publicPath: "/committee",
  },
  {
    kind: "video",
    label: ["ভিডিও গ্যালারি", "Video gallery"],
    desc: ["YouTube ভিডিওর লিংক", "YouTube video links"],
    icon: "🎬",
    fields: [
      { name: "title", label: ["ভিডিওর নাম", "Video title"], required: true },
      {
        name: "url",
        label: ["YouTube লিংক", "YouTube link"],
        required: true,
        placeholder: ["https://www.youtube.com/watch?v=...", "https://www.youtube.com/watch?v=..."],
      },
    ],
    publicPath: "/videos",
  },
  {
    kind: "publication",
    label: ["প্রকাশনা / ডাউনলোড", "Publications / Downloads"],
    desc: ["প্রসপেক্টাস, ম্যাগাজিন, ফর্ম ইত্যাদি PDF", "Prospectus, magazine, forms (PDF)"],
    icon: "📚",
    fields: [
      { name: "title", label: ["নাম", "Title"], required: true },
      {
        name: "url",
        label: ["অথবা বাইরের লিংক (Google Drive ইত্যাদি)", "Or external link (Google Drive etc.)"],
        hint: ["PDF ৪ MB-এর বড় হলে Google Drive লিংক দিন", "For PDFs over 4 MB use a Google Drive link"],
      },
    ],
    image: { label: ["প্রচ্ছদ ছবি (ঐচ্ছিক)", "Cover image (optional)"], maxSize: 800 },
    file: { label: ["PDF ফাইল (সর্বোচ্চ ৪ MB)", "PDF file (max 4 MB)"] },
    publicPath: "/publications",
  },
  {
    kind: "photo",
    label: ["ফটো গ্যালারি", "Photo gallery"],
    desc: ["ছবি ও অ্যালবাম (যেমন: বালক শাখা, বালিকা শাখা)", "Photos grouped into albums"],
    icon: "📷",
    fields: [
      { name: "title", label: ["ছবির ক্যাপশন", "Caption"] },
      {
        name: "category",
        label: ["অ্যালবাম / বিভাগ", "Album / category"],
        placeholder: ["যেমন: ক্যাম্পাস, বার্ষিক অনুষ্ঠান", "e.g. Campus, Annual event"],
      },
    ],
    image: { label: ["ছবি", "Photo"], required: true },
    publicPath: "/gallery",
  },
  {
    kind: "affiliate",
    label: ["অঙ্গপ্রতিষ্ঠান / সহযোগী", "Affiliates / Partners"],
    desc: ["শাখা, অঙ্গপ্রতিষ্ঠান বা সহযোগী প্রতিষ্ঠানের লোগো ও লিংক", "Branches or partner institutions"],
    icon: "🤝",
    fields: [
      { name: "title", label: ["প্রতিষ্ঠানের নাম", "Name"], required: true },
      { name: "subtitle", label: ["ছোট বিবরণ", "Short description"] },
      { name: "url", label: ["ওয়েবসাইট / ফেসবুক লিংক", "Website / Facebook link"] },
    ],
    image: { label: ["লোগো", "Logo"], maxSize: 400 },
  },
];

export function getKind(kind: string) {
  return KINDS.find((k) => k.kind === kind) ?? null;
}

/** ইংরেজি অক্ষর, সংখ্যা ও হাইফেন দিয়ে লিংকের নাম */
export function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** লিংক নিরাপদ কিনা (javascript: ইত্যাদি বাদ) */
export function safeUrl(u: string) {
  const s = u.trim();
  if (!s) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^(mailto|tel):/i.test(s)) return s;
  return "https://" + s.replace(/^\/+/, "");
}
