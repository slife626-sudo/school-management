"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="card max-w-lg space-y-3">
        <h1 className="text-lg font-bold text-red-700">⚠️ সমস্যা হয়েছে / Something went wrong</h1>
        <p className="text-sm text-slate-600">
          ডাটাবেস সংযোগ বা সেটিংসে সমস্যা হতে পারে। Vercel-এ <code>DATABASE_URL</code> ও <code>AUTH_SECRET</code> ঠিকমতো
          দেওয়া আছে কিনা দেখুন, তারপর আবার চেষ্টা করুন।
        </p>
        {error.digest && <p className="font-mono text-xs text-slate-400">Error ID: {error.digest}</p>}
        <button className="btn-primary" onClick={() => reset()}>
          আবার চেষ্টা করুন / Retry
        </button>
      </div>
    </div>
  );
}
