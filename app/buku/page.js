import Link from "next/link";
import { pool } from "@/lib/db";
import TabelBuku from "@/components/TabelBuku";

export const dynamic = "force-dynamic";

export default async function HalamanBuku() {
  const [rowsBuku] = await pool.query(`
    SELECT b.id, b.judul, b.penulis, b.tahun, b.harga, b.stok, b.kategori_id,
           k.nama AS nama_kategori
    FROM buku b
    JOIN kategori k ON b.kategori_id = k.id
    ORDER BY b.id ASC
  `);

  const buku = rowsBuku.map((b) => ({
    ...b,
    kategori: { nama: b.nama_kategori },
  }));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Buku</h1>
        <Link
          href="/buku/tambah"
          className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800"
        >
          + Tambah Buku
        </Link>
      </div>
      <TabelBuku daftarBuku={buku} />
    </div>
  );
}
