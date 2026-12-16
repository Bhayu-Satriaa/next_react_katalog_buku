import Link from "next/link";
export default function TidakDitemukan() {
    return (
        <div className="space-y-3">
            <h1 className="text-2xl font-bold">Data tidak ditemukan</h1>
            <p>Halaman atau data yang Anda cari tidak ada.</p>
            <Link href="/buku" className="text-indigo-700 underline">
                Kembali ke daftar buku
            </Link>
        </div>
    );
}