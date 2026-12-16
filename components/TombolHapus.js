"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TombolHapus({ id, judul, endpoint = "/api/buku" }) {
    const router = useRouter();
    const [proses, setProses] = useState(false);

    async function hapus() {
        if (!confirm(`Yakin ingin menghapus "${judul}"?`)) return;

        setProses(true);
        try {
            const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });

            if (!res.ok) {
                const data = await res.json();
                alert(data.pesan || "Gagal menghapus data");
                setProses(false);
                return;
            }

            router.refresh();
        } catch {
            alert("Terjadi kesalahan jaringan");
            setProses(false);
        }
    }

    return (
        <button
            type="button"
            onClick={hapus}
            disabled={proses}
            className="text-red-600 hover:underline disabled:opacity-50"
        >
            {proses ? "Menghapus..." : "Hapus"}
        </button>
    );
}