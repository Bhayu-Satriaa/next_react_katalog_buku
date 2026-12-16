// lib/format.js — fungsi bantu untuk menampilkan angka
// MySQL mengirim DECIMAL sebagai teks, misalnya "85000.00".
// Number() mengubahnya menjadi angka, lalu toLocaleString memberi titik ribuan
// dan dua angka di belakang koma: "85000.00" → Rp85.000,00
export function formatRupiah(harga) {
  return (
    "Rp" +
    Number(harga).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
