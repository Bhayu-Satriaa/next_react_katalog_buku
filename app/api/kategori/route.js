import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [rows] = await pool.query(`
      SELECT k.id, k.nama, COUNT(b.id) AS jumlah_buku
      FROM kategori k
      LEFT JOIN buku b ON b.kategori_id = k.id
      GROUP BY k.id, k.nama
      ORDER BY k.id ASC
    `);
    return NextResponse.json(rows);
  } catch (galat) {
    console.error(galat);
    return NextResponse.json(
      { pesan: "Gagal mengambil data kategori" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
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
      "INSERT INTO kategori (nama) VALUES (?)",
      [nama]
    );
    return NextResponse.json({ id: hasil.insertId, nama }, { status: 201 });
  } catch (galat) {
    if (galat.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { pesan: `Kategori "${nama}" sudah ada.` },
        { status: 409 }
      );
    }
    console.error(galat);
    return NextResponse.json(
      { pesan: "Gagal menyimpan kategori" },
      { status: 500 }
    );
  }
}
