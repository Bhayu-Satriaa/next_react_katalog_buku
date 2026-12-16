import Link from "next/link";
import { notFound } from "next/navigation";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HalamanDetailKategori({ params }) {
  const { id } = await params;

  const [[hasilKategori], [daftarBuku]] = await Promise.all([
    pool.execute("SELECT id, nama FROM kategori WHERE id = ?", [id]),
    pool.execute(
      "SELECT id, judul, penulis FROM buku WHERE kategori_id = ? ORDER BY judul ASC",
      [id]
    ),
  ]);

  const kategori = hasilKategori[0];
  if (!kategori) notFound();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Kategori: {kategori.nama}</h1>
      <div className="rounded-xl bg-white p-4 shadow-sm">
        {daftarBuku.length === 0 ? (
          <p className="text-slate-600">Belum ada buku di kategori ini.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {daftarBuku.map((buku) => (
              <li key={buku.id} className="py-2">
                <Link
                  href={`/buku/${buku.id}`}
                  className="font-medium text-indigo-700 hover:underline"
                >
                  {buku.judul}
                </Link>{" "}
                <span className="text-slate-600">— {buku.penulis}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Link
        href="/kategori"
        className="mt-4 inline-block text-slate-600 hover:underline"
      >
        ← Kembali ke daftar kategori
      </Link>
    </div>
  );
}
