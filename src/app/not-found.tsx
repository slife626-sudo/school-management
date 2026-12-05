import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="card space-y-3 text-center">
        <div className="text-4xl">🔍</div>
        <h1 className="text-lg font-bold">পাওয়া যায়নি / Not found</h1>
        <Link href="/dashboard" className="btn-primary">ড্যাশবোর্ড / Dashboard</Link>
      </div>
    </div>
  );
}
