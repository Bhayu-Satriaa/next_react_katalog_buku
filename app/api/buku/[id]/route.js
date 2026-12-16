import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PUT(request, { params }) {
    const { id } = await params;

    let isian;
    try {
        isian = await request.json();
    } catch {
        return NextResponse.json(
            { pesan: "Body harus JSON yang valid" },
            { status: 400 }
        );
    }

    const judul = typeof isian.judul === "string" ? isian.judul.trim() : "";
    const penulis = typeof isian.penulis === "string" ? isian.penulis.trim() : "";
    const tahunKosong =
        isian.tahun === "" || isian.tahun === null || isian.tahun === undefined;
    const hargaKosong =
        isian.harga === "" || isian.harga === null || isian.harga === undefined;
    const stokKosong =
        isian.stok === "" || isian.stok === null || isian.stok === undefined;
    const kategoriKosong =
        isian.kategori_id === "" ||
        isian.kategori_id === null ||
        isian.kategori_id === undefined;

    const tahun = tahunKosong ? NaN : Number(isian.tahun);
    const harga = hargaKosong ? NaN : Number(isian.harga);
    const stok = stokKosong ? NaN : Number(isian.stok);
    const kategori_id = kategoriKosong ? NaN : Number(isian.kategori_id);

    if (
        !judul ||
        !penulis ||
        !Number.isInteger(tahun) ||
        tahun < 1901 ||
        tahun > 2155 ||
        !Number.isFinite(harga) ||
        harga < 0 ||
        harga >= 100000000 ||
        !Number.isInteger(stok) ||
        stok < 0 ||
        !Number.isInteger(kategori_id) ||
        kategori_id <= 0
    ) {
        return NextResponse.json(
            {
                pesan:
                    "judul, penulis, tahun (1901-2155), harga (>= 0), stok (bilangan bulat >= 0), dan kategori wajib diisi dengan benar",
            },
            { status: 400 }
        );
    }

    try {
        const [hasil] = await pool.execute(
            "UPDATE buku SET judul = ?, penulis = ?, tahun = ?, harga = ?, stok = ?, kategori_id = ? WHERE id = ?",
            [judul, penulis, tahun, harga, stok, kategori_id, id]
        );

        if (hasil.affectedRows === 0) {
            return NextResponse.json(
                { pesan: "Buku tidak ditemukan" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            id: Number(id),
            judul,
            penulis,
            tahun,
            harga,
            stok,
            kategori_id,
        });
    } catch (galat) {
        if (galat.code === "ER_NO_REFERENCED_ROW_2") {
            return NextResponse.json(
                { pesan: "Kategori tidak valid" },
                { status: 400 }
            );
        }
        console.error(galat);
        return NextResponse.json({ pesan: "Gagal mengubah" }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    const { id } = await params;

    try {
        const [hasil] = await pool.execute(
            "DELETE FROM buku WHERE id = ?",
            [id]
        );

        if (hasil.affectedRows === 0) {
            return NextResponse.json(
                { pesan: "Buku tidak ditemukan" },
                { status: 404 }
            );
        }

        return new NextResponse(null, { status: 204 });
    } catch (galat) {
        console.error(galat);
        return NextResponse.json({ pesan: "Gagal menghapus" }, { status: 500 });
    }
}