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

  const nama = typeof isian.nama === "string" ? isian.nama.trim() : "";

  if (!nama) {
    return NextResponse.json(
      { pesan: "Nama kategori wajib diisi." },
      { status: 400 }
    );
  }
  if (nama.length < 3) {
    return NextResponse.json(
      { pesan: "Nama kategori minimal 3 karakter." },
      { status: 400 }
    );
  }
  if (nama.length > 50) {
    return NextResponse.json(
      { pesan: "Nama kategori maksimal 50 karakter." },
      { status: 400 }
    );
  }

  try {
    const [hasil] = await pool.execute(
      "UPDATE kategori SET nama = ? WHERE id = ?",
      [nama, id]
    );

    if (hasil.affectedRows === 0) {
      return NextResponse.json(
        { pesan: "Kategori tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ id: Number(id), nama });
  } catch (galat) {
    if (galat.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { pesan: `Kategori "${nama}" sudah ada.` },
        { status: 409 }
      );
    }
    console.error(galat);
    return NextResponse.json(
      { pesan: "Gagal mengubah kategori" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const { id } = await params;

  try {
    const [hasil] = await pool.execute(
      "DELETE FROM kategori WHERE id = ?",
      [id]
    );

    if (hasil.affectedRows === 0) {
      return NextResponse.json(
        { pesan: "Kategori tidak ditemukan" },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (galat) {
    if (galat.code === "ER_ROW_IS_REFERENCED_2") {
      return NextResponse.json(
        { pesan: "Masih dipakai buku, tidak bisa dihapus." },
        { status: 409 }
      );
    }
    console.error(galat);
    return NextResponse.json(
      { pesan: "Gagal menghapus kategori" },
      { status: 500 }
    );
  }
}
