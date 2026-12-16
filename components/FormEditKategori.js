"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function FormEditKategori({ kategori }) {
  const router = useRouter();
  const [nama, setNama] = useState(kategori.nama);
  const [pesan, setPesan] = useState("");
  const [simpan, setSimpan] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setSimpan(true);
    setPesan("");

    try {
      const res = await fetch(`/api/kategori/${kategori.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama }),
      });

      const data = await res.json();
      setSimpan(false);

      if (!res.ok) {
        setPesan(data.pesan || "Gagal memperbarui kategori");
        return;
      }

      router.push("/kategori");
      router.refresh();
    } catch {
      setSimpan(false);
      setPesan("Terjadi kesalahan jaringan");
    }
  }

  return (
    <form onSubmit={kirim} className="max-w-xl rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">
        Ubah Kategori
      </h2>
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Nama Kategori
          </label>
          <input
            name="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama kategori"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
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
          href="/kategori"
          className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm text-slate-700 hover:bg-slate-100"
        >
          Batal
        </Link>
        {pesan && <p className="text-sm text-red-600">{pesan}</p>}
      </div>
    </form>
  );
}
