import { pool } from "@/lib/db";
import FormTambahBuku from "@/components/FormTambahBuku";

export const dynamic = "force-dynamic";

export default async function HalamanTambahBuku() {
  const [rowsKategori] = await pool.query(
    "SELECT id, nama FROM kategori ORDER BY id ASC"
  );

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Buku</h1>
      <FormTambahBuku daftarKategori={rowsKategori} />
    </div>
  );
}
