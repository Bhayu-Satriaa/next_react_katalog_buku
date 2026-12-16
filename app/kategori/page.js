import Link from "next/link";
import { pool } from "@/lib/db";
import TombolHapus from "@/components/TombolHapus";

export const dynamic = "force-dynamic";

export default async function HalamanKategori() {
  const [rows] = await pool.query(`
    SELECT k.id, k.nama, COUNT(b.id) AS jumlah_buku
    FROM kategori k
    LEFT JOIN buku b ON b.kategori_id = k.id
    GROUP BY k.id, k.nama
    ORDER BY k.id ASC
  `);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kategori</h1>
        <Link
          href="/kategori/tambah"
          className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800"
        >
          + Tambah Kategori
        </Link>
      </div>
      <table className="w-full bg-white text-left shadow-sm">
        <thead className="bg-slate-100">
          <tr>
            <th className="px-4 py-2">No</th>
            <th className="px-4 py-2">Nama</th>
            <th className="px-4 py-2 text-right">Jumlah buku</th>
            <th className="px-4 py-2">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((k, urutan) => (
            <tr key={k.id} className="border-t border-slate-200">
              <td className="px-4 py-2">{urutan + 1}</td>
              <td className="px-4 py-2">
                <Link
                  href={`/kategori/${k.id}`}
                  className="font-medium text-indigo-700 hover:underline"
                >
                  {k.nama}
                </Link>
              </td>
              <td className="px-4 py-2 text-right">{k.jumlah_buku}</td>
              <td className="px-4 py-2">
                <div className="flex items-center gap-3">
                  <Link
                    href={`/kategori/${k.id}/edit`}
                    className="text-indigo-700 hover:underline"
                  >
                    Edit
                  </Link>
                  <TombolHapus
                    id={k.id}
                    judul={k.nama}
                    endpoint="/api/kategori"
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-slate-600">
        Total: {rows.length} kategori
      </p>
    </div>
  );
}
