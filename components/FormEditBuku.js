"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function FormEditBuku({ daftarKategori, buku }) {
  const router = useRouter();
  const [isian, setIsian] = useState({
    judul: buku.judul,
    penulis: buku.penulis,
    tahun: String(buku.tahun),
    harga: String(buku.harga),
    stok: String(buku.stok ?? 0),
    kategori_id: String(buku.kategori_id),
  });
  const [pesan, setPesan] = useState("");
  const [simpan, setSimpan] = useState(false);

  function ubah(e) {
    setIsian({ ...isian, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setSimpan(true);
    setPesan("");

    try {
      const res = await fetch(`/api/buku/${buku.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: isian.judul,
          penulis: isian.penulis,
          tahun: Number(isian.tahun),
          harga: Number(isian.harga),
          stok: Number(isian.stok),
          kategori_id: Number(isian.kategori_id),
        }),
      });

      const data = await res.json();
      setSimpan(false);

      if (!res.ok) {
        setPesan(data.pesan || "Gagal memperbarui buku");
        return;
      }

      router.push("/buku");
      router.refresh();
    } catch {
      setSimpan(false);
      setPesan("Terjadi kesalahan jaringan");
    }
  }

  return (
    <form
      onSubmit={kirim}
      className="max-w-xl rounded-xl bg-white p-6 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-slate-800">
        Ubah Buku
      </h2>
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Judul Buku
          </label>
          <input
            name="judul"
            value={isian.judul}
            onChange={ubah}
            placeholder="Judul buku"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Penulis
          </label>
          <input
            name="penulis"
            value={isian.penulis}
            onChange={ubah}
            placeholder="Penulis"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Tahun Terbit
          </label>
          <input
            type="number"
            name="tahun"
            value={isian.tahun}
            onChange={ubah}
            placeholder="Tahun"
            min={1901}
            max={2155}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Harga (Rp)
          </label>
          <input
            type="number"
            name="harga"
            value={isian.harga}
            onChange={ubah}
            placeholder="Harga (Rp)"
            min={0}
            step="0.01"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Stok
          </label>
          <input
            type="number"
            name="stok"
            value={isian.stok}
            onChange={ubah}
            placeholder="Stok"
            min={0}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Kategori
          </label>
          <select
            name="kategori_id"
            value={isian.kategori_id}
            onChange={ubah}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">Pilih kategori</option>
            {daftarKategori.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <button
          type="submit"
          disabled={simpan}
          className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800 disabled:opacity-50"
        >
          {simpan ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
        <Link
          href="/buku"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
        >
          Batal
        </Link>
        {pesan && <p className="text-sm text-red-600">{pesan}</p>}
      </div>
    </form>
  );
}
