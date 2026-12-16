// app/layout.js — kerangka yang sama untuk semua halaman
import Link from "next/link";
import "./globals.css";
export const metadata = {
  title: "Katalog Buku",
  description: "Aplikasi CRUD buku dan kategori dengan Next.js dan MySQL",
};
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <header className="bg-indigo-700 text-white">
          <nav className="mx-auto flex max-w-4xl items-center gap-6 px-4 py-3">
            <Link href="/" className="text-lg font-bold">
              Katalog Buku
            </Link>
            <Link href="/buku" className="hover:underline">
              Buku
            </Link>
            <Link href="/kategori" className="hover:underline">
              Kategori
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}