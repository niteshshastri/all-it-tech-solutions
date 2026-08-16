import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "All Tech IT Solution Pune",
  description: "Production-ready e-commerce scaffold powered by Next.js and Supabase.",
};

const navItems = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/admin", label: "Admin" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
            <p className="text-sm font-semibold tracking-wide uppercase">All Tech IT Solution Pune</p>
            <nav className="flex items-center gap-5 text-sm">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="hover:text-blue-600">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
