import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import FormEditBuku from "@/components/FormEditBuku";

export const dynamic = "force-dynamic";

export default async function HalamanEditBuku({ params }) {
  const { id } = await params;

  const [[rowsBuku], [rowsKategori]] = await Promise.all([
    pool.execute(
      `SELECT id, judul, penulis, tahun, harga, stok, kategori_id
       FROM buku
       WHERE id = ?`,
      [id]
    ),
    pool.query("SELECT id, nama FROM kategori ORDER BY id ASC"),
  ]);

  const buku = rowsBuku[0];
  if (!buku) notFound();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Buku</h1>
      <FormEditBuku
        key={buku.id}
        daftarKategori={rowsKategori}
        buku={buku}
      />
    </div>
  );
}
