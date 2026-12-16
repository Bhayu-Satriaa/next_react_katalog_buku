import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import FormEditKategori from "@/components/FormEditKategori";

export const dynamic = "force-dynamic";

export default async function HalamanEditKategori({ params }) {
  const { id } = await params;

  const [rows] = await pool.execute(
    "SELECT id, nama FROM kategori WHERE id = ?",
    [id]
  );

  const kategori = rows[0];
  if (!kategori) notFound();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Kategori</h1>
      <FormEditKategori key={kategori.id} kategori={kategori} />
    </div>
  );
}
