import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">All Tech IT Solution Pune E-Commerce Scaffold</h1>
      <p className="max-w-3xl text-slate-700">
        This scaffold includes Next.js + TypeScript + Tailwind, Supabase database migrations, seed data,
        and secure implementation notes for product verification and admin-led order workflows.
      </p>
      <div className="flex gap-3">
        <Link href="/shop" className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Browse Shop
        </Link>
        <Link href="/admin" className="rounded-md border border-slate-300 px-4 py-2 hover:bg-slate-100">
          Open Admin
        </Link>
      </div>
    </section>
  );
}
