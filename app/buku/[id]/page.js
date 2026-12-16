import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import { formatRupiah } from "@/lib/format";
import Memuat from "@/components/Memuat";

export default function HalamanDetailBuku({ params }) {
    return (
        <div className="max-w-lg">
            <Suspense fallback={<Memuat />}>
                <DetailBuku params={params} />
            </Suspense>
        </div>
    );
}

async function DetailBuku({ params }) {
    const { id } = await params;
    const [rows] = await pool.execute(
        `SELECT b.id, b.judul, b.penulis, b.tahun, b.harga, b.stok,
                k.nama AS nama_kategori
         FROM buku b
         JOIN kategori k ON b.kategori_id = k.id
         WHERE b.id = ?`,
        [id]
    );

    const buku = rows[0];
    if (!buku) notFound();

    return (
        <>
            <h1 className="text-2xl font-bold">{buku.judul}</h1>
            <dl className="mt-4 grid grid-cols-3 gap-y-2 rounded-xl bg-white p-4 shadow-sm">
                <dt className="text-slate-500">Penulis</dt>
                <dd className="col-span-2">{buku.penulis}</dd>
                <dt className="text-slate-500">Tahun terbit</dt>
                <dd className="col-span-2">{buku.tahun}</dd>
                <dt className="text-slate-500">Kategori</dt>
                <dd className="col-span-2">{buku.nama_kategori}</dd>
                <dt className="text-slate-500">Harga</dt>
                <dd className="col-span-2">{formatRupiah(buku.harga)}</dd>
                <dt className="text-slate-500">Stok</dt>
                <dd className="col-span-2">{buku.stok}</dd>
            </dl>
            <Link href="/buku" className="mt-4 inline-block text-slate-600 hover:underline">
                Kembali
            </Link>
        </>
    );
}