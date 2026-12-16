// lib/contoh-data.js — data contoh di memori (Pertemuan 1). Di Pertemuan 2–3 diganti database.
export const daftarKategori = [
    { id: 1, nama: "Novel" },
    { id: 2, nama: "Pengembangan Diri" },
    { id: 3, nama: "Pemrograman" },
    { id: 4, nama: "Sains" },
    { id: 5, nama: "Sejarah" },
    { id: 6, nama: "Komik" },
];
export const daftarBuku = [
    { id: 1, judul: "Laskar Pelangi", penulis: "Andrea Hirata", tahun: 2005, stok: 7, kategori_id: 1 },
    {
        id: 2, judul: "Bumi Manusia", penulis: "Pramoedya Ananta Toer", tahun: 1980, stok: 4, kategori_id:
            1
    },
    {
        id: 3, judul: "Ronggeng Dukuh Paruk", penulis: "Ahmad Tohari", tahun: 1982, stok: 0, kategori_id:
            1
    },
    { id: 4, judul: "Cantik Itu Luka", penulis: "Eka Kurniawan", tahun: 2002, stok: 3, kategori_id: 1 },
    {
        id: 5, judul: "Filosofi Teras", penulis: "Henry Manampiring", tahun: 2018, stok: 9, kategori_id: 2
    },
    { id: 6, judul: "Atomic Habits", penulis: "James Clear", tahun: 2018, stok: 5, kategori_id: 2 },
    { id: 7, judul: "Clean Code", penulis: "Robert C. Martin", tahun: 2008, stok: 2, kategori_id: 3 },
    {
        id: 8, judul: "The Pragmatic Programmer", penulis: "Andrew Hunt dan David Thomas", tahun: 1999,
        stok: 1, kategori_id: 3
    },
    {
        id: 9, judul: "Eloquent JavaScript", penulis: "Marijn Haverbeke", tahun: 2011, stok: 6,
        kategori_id: 3
    },
    { id: 10, judul: "Cosmos", penulis: "Carl Sagan", tahun: 1980, stok: 2, kategori_id: 4 },
    {
        id: 11, judul: "A Brief History of Time", penulis: "Stephen Hawking", tahun: 1988, stok: 0,
        kategori_id: 4
    },
    { id: 12, judul: "Sapiens", penulis: "Yuval Noah Harari", tahun: 2011, stok: 8, kategori_id: 5 },
];

export function namaKategori(kategoriId) {
    const kategori = daftarKategori.find((k) => k.id === kategoriId);
    return kategori ? kategori.nama : "-";
}