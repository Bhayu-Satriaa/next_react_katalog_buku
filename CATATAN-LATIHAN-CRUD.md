<aside>
📍 Panduan lengkap untuk membangun ulang proyek `D:\next_react_simple_crud` dari komputer kosong sampai CRUD jalan. Setiap langkah punya: **buat file apa → di folder mana → isinya apa → cara memverifikasi**. Estimasi total: 60–90 menit untuk pertama kali.

</aside>

---

## 0. Yang Harus Ada Sebelum Mulai

| Perangkat lunak | Versi saat proyek ini dibuat | Cara cek |
| --- | --- | --- |
| Node.js | `24.21.0` | `node -v` |
| npm | ikut Node | `npm -v` |
| Laragon (MySQL) | MySQL `8.0.30` | buka Laragon, Start All |
| Browser | Chrome/Edge | — |
| Editor | VS Code | — |

**Kalau `node -v` belum keluar apa-apa:** install Node.js LTS dari `nodejs.org`, lalu tutup dan buka ulang PowerShell.

**Kalau Laragon belum ada:** install dari `laragon.org`, lalu buka → klik **Start All** → pastikan MySQL hijau.

**Aturan penting sepanjang panduan:** semua perintah dijalankan di **PowerShell Windows**, bukan WSL/Linux. Kalau kamu pakai WSL, `npm` akan gagal dengan `Cannot find native binding` karena `node_modules` dibangun untuk Windows.

---

## 1. Membuat Proyek Next.js

Buka **PowerShell**, lalu jalankan:

```powershell
cd D:\
npx create-next-app@latest next_react_simple_crud --js --tailwind --eslint --app --no-src-dir --no-cache-components --import-alias "@/*" --use-npm --yes
```

**Arti setiap flag:**

| Flag | Artinya |
| --- | --- |
| `--js` | JavaScript, bukan TypeScript |
| `--tailwind` | sertakan Tailwind CSS |
| `--eslint` | sertakan ESLint |
| `--app` | pakai App Router (`app/`), bukan Pages Router |
| `--no-src-dir` | tanpa folder `src/`, jadi `app/` langsung di akar |
| `--no-cache-components` | matikan `cacheComponents` (menghindari wajib `<Suspense>` untuk `searchParams`) |
| `--import-alias "@/*"` | alias `@/` menunjuk akar proyek |
| `--use-npm` | pakai npm, bukan yarn/pnpm |
| `--yes` | terima semua default, tidak ditanya lagi |

**Masuk ke folder proyek:**

```powershell
cd D:\next_react_simple_crud
```

**Verifikasi:** folder `app/`, `public/`, `package.json` ada.

```powershell
dir
```

---

## 2. Install Paket Database

```powershell
npm install mysql2 server-only
```

**Kenapa dua paket ini:**

- **`mysql2`** — driver MySQL untuk Node.js. Kita pakai jalur `mysql2/promise` supaya bisa `await`.
- **`server-only`** — paket penjaga. Kalau file yang meng-import-nya sampai ke-import oleh komponen `"use client"`, build langsung gagal. Tujuannya mencegah kredensial DB bocor ke browser.

**Verifikasi:**

```powershell
npm ls mysql2 server-only
```

Harus keluar `mysql2@3.x.x` dan `server-only@0.0.1`.

---

## 3. Menyiapkan Database di Laragon

**3.1** Buka **Laragon** → klik **Start All** → pastikan MySQL hijau.

**3.2** Klik tombol **Terminal** di Laragon (atau Start → cari "Terminal Laragon").

**3.3** Masuk ke MySQL:

```
mysql -h 127.0.0.1 -u root
```

Kalau Laragon kamu pakai password: `mysql -h 127.0.0.1 -u root -p`

**3.4** Ketik SQL berikut **satu per satu** (jangan paste, ketik supaya ingat):

```sql
CREATE DATABASE IF NOT EXISTS latihan_nextjs
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE latihan_nextjs;

CREATE TABLE mahasiswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nim VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  prodi VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**3.5 Verifikasi:**

```sql
DESCRIBE mahasiswa;
SELECT COUNT(*) FROM mahasiswa;
```

Harus keluar 5 kolom (`id`, `nim`, `nama`, `prodi`, `created_at`) dan jumlah baris `0`.

**Kenapa `nim` pakai `VARCHAR(20) UNIQUE`, bukan `INT`?**

`INT` membuang nol di depan (`"045123"` → `45123`). NIM adalah **identitas**, bukan kuantitas — harus disimpan sebagai teks apa adanya. `UNIQUE` yang menolak duplikat.

**3.6** Keluar dari MySQL: `exit;`

---

## 4. File Konfigurasi Environment

**Buat file baru** di akar proyek:

**Lokasi:** `D:\next_react_simple_crud\.env.local`

**Isi:**

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=latihan_nextjs
```

**Catatan:**

- `.env*` sudah otomatis di-ignore Git oleh template `create-next-app`, jadi kredensial tidak akan ter-commit.
- Kalau MySQL kamu pakai password, isi `DB_PASSWORD=sandimu`. **Jangan kirim sandi ke chat siapa pun.**
- Kalau password mengandung `#`, apit dengan kutip ganda: `DB_PASSWORD="TokoMaju#2026"`. Tanpa kutip, `#` dibaca sebagai komentar dan password terpotong.
- **Setiap mengubah `.env.local`, restart `npm run dev`.** Next.js hanya membaca env saat server start.

---

## 5. Membuat Singleton Connection Pool

**Buat folder** `lib` di akar proyek (kalau belum ada):

```powershell
mkdir lib
```

**Buat file:** `D:\next_react_simple_crud\lib\db.js`

**Isi:**

```
import "server-only";
import mysql from "mysql2/promise";

export const pool =
  globalThis.poolLatihan ??
  (globalThis.poolLatihan = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
  }));
```

**Tiga keputusan penting di file ini:**

1. **`mysql2/promise`** (bukan `mysql2`) — jalur promise mengubah callback menjadi Promise, jadi bisa `await`. Tanpa `/promise`, `await pool.query(...)` menghasilkan `undefined`.
2. **`globalThis.poolLatihan ??`** — `next dev` memuat ulang modul setiap file disimpan (*hot reload*). Tanpa `globalThis`, tiap reload membuat pool baru, koneksi menumpuk sampai MySQL menolak `Too many connections`. `globalThis` hidup selama proses Node, jadi pool dipakai ulang.
3. **`import "server-only"`** — kalau file ini sampai di-import komponen `"use client"`, build gagal dengan sengaja. Itu pengaman kredensial.

---

## 6. Menguji Koneksi Sebelum Lanjut

Jangan lanjut sebelum langkah ini hijau. Kalau pool tidak jalan, semua langkah berikutnya akan gagal dan kamu bingung mencari penyebabnya.

**Buat folder** `scripts`:

```powershell
mkdir scripts
```

**Buat file:** `D:\next_react_simple_crud\scripts\uji-db.mjs`

**Isi:**

```
import { pool } from "../lib/db.js";
const [rows] = await pool.query("SELECT 1 + 2 AS hasil");
console.log(rows);
await pool.end();
```

**Jalankan:**

```powershell
node --env-file=.env.local --conditions=react-server scripts\uji-db.mjs
```

**Target output:** `[ { hasil: 3 } ]`

**Kenapa dua flag itu wajib:**

| Flag | Alasan |
| --- | --- |
| `--env-file=.env.local` | Node murni tidak membaca `.env.local` otomatis seperti Next.js |
| `--conditions=react-server` | `node_modules/server-only/index.js` sengaja melempar error di luar lingkungan React Server |

**Kenapa `../lib/db.js`, bukan `@/lib/db`:** Node murni tidak membaca `jsconfig.json`. `@/lib` akan dibaca sebagai nama paket npm → `ERR_MODULE_NOT_FOUND: Cannot find package '@/lib'`. Alias `@/` hanya berlaku di kode yang dijalankan Next.js.

**Tabel diagnosa:**

| Error | Penyebab | Perbaikan |
| --- | --- | --- |
| `ERR_MODULE_NOT_FOUND: Cannot find package '@/lib'` | pakai alias `@/` di skrip Node | ganti jadi `../lib/db.js` |
| `Error: This module cannot be imported from a Client Component` | lupa `--conditions=react-server` | tambahkan flag |
| `ECONNREFUSED 127.0.0.1:3306` | MySQL mati | Laragon → Start All |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER` / `DB_PASSWORD` salah | cek `.env.local` |
| `ER_NO_DB_ERROR` | `DB_NAME` tidak ada di `.env.local` | tambahkan barisnya |
| `MODULE_TYPELESS_PACKAGE_JSON` (warning) | proyek tidak punya `"type": "module"` | **abaikan**, jangan diubah |

---

## 7. Route Handler — GET (Baca Data)

Folder API mengikuti struktur URL. `app/api/mahasiswa/route.js` melayani `/api/mahasiswa`.

**Buat folder berlapis:**

```powershell
mkdir app\api\mahasiswa
```

**Buat file:** `D:\next_react_simple_crud\app\api\mahasiswa\route.js`

**Isi:**

```
import { pool } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [rows] = await pool.query(
      "SELECT id, nim, nama, prodi FROM mahasiswa ORDER BY id DESC"
    );
    return NextResponse.json(rows);
  } catch (galat) {
    console.error(galat);
    return NextResponse.json(
      { pesan: "Gagal mengambil data" },
      { status: 500 }
    );
  }
}
```

**Poin yang sering salah:**

- `const [rows] = ...` pakai **kurung siku**. `pool.query()` mengembalikan array `[rows, fields]`. Kalau ditulis `const { rows }`, hasilnya `undefined` tanpa error apa pun.
- `catch` pada query DB = **`500`**, bukan `404`. `404` khusus untuk "resource yang diminta tidak ada".
- Nama tabel huruf kecil: `mahasiswa`. MySQL Windows *case-insensitive* sehingga `MAHASISWA` lolos di lokal, tapi gagal di Linux/VPS.
- Di sini `@/lib/db` **boleh**, karena file ini dijalankan Next.js yang membaca `jsconfig.json`.

**Verifikasi:** jalankan dev server.

```powershell
npm run dev
```

Buka browser: `http://localhost:3000/api/mahasiswa`

**Target:** `[]` — array kosong. Itu **benar**, tabelnya memang masih kosong. Bukan error.

---

## 8. Halaman Server Component — Tampilkan Tabel

**File:** `D:\next_react_simple_crud\app\page.jsx`

Kalau ada `app\page.js`, hapus atau rename jadi `page.jsx` (berisi JSX).

**Isi:**

```
import { pool } from "@/lib/db";

export default async function Home() {
  const [rows] = await pool.query(
    "SELECT id, nim, nama, prodi FROM mahasiswa ORDER BY id DESC"
  );

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Daftar Mahasiswa</h1>
      <table className="mt-4 w-full text-left">
        <thead>
          <tr className="border-b">
            <th className="py-2">ID</th>
            <th>NIM</th>
            <th>Nama</th>
            <th>Prodi</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id} className="border-b">
              <td className="py-2">{m.id}</td>
              <td>{m.nim}</td>
              <td>{m.nama}</td>
              <td>{m.prodi}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
```

**Kenapa tanpa `"use client"`, tanpa `useState`, tanpa `useEffect`:**

`page.jsx` adalah **Server Component** (default di App Router). Dia jalan di server Node, sekali per request. Karena itu dia bisa `async` dan `await` database langsung — sesuatu yang tidak mungkin di browser. Dia tidak pernah "hidup" untuk menunggu perubahan, jadi `useState` dan `useEffect` tidak ada gunanya.

**Kenapa `key={m.id}`, bukan index:** `key` adalah identitas elemen bagi React. Index bergeser kalau data diurutkan ulang atau dihapus, sehingga React memakai ulang node DOM yang salah — bug klasik: centang checkbox baris 2, yang tercentang baris 3. `m.id` dari database tidak pernah bergeser.

**Verifikasi:** isi 3 baris data lewat Terminal Laragon:

```sql
USE latihan_nextjs;
INSERT INTO mahasiswa (nim, nama, prodi) VALUES
  ('H253600001', 'Bhayu Satria', 'TRPL'),
  ('H253600002', 'Andi Saputra', 'TRPL'),
  ('H253600003', 'Rina Wati', 'TMP');
```

Buka `http://localhost:3000` → **target: 3 baris tampil.**

---

## 9. Route Handler — POST (Tambah Data)

**File yang sama:** `app\api\mahasiswa\route.js`

**Tambahkan di bawah fungsi `GET`:**

```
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

  const nim = isian.nim?.trim();
  const nama = isian.nama?.trim();
  const prodi = isian.prodi?.trim();

  if (!nim || !nama || !prodi) {
    return NextResponse.json(
      { pesan: "nim, nama dan prodi wajib diisi" },
      { status: 400 }
    );
  }

  try {
    const [hasil] = await pool.execute(
      "INSERT INTO mahasiswa (nim, nama, prodi) VALUES (?, ?, ?)",
      [nim, nama, prodi]
    );
    return NextResponse.json(
      { id: hasil.insertId, nim, nama, prodi },
      { status: 201 }
    );
  } catch (galat) {
    if (galat.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { pesan: "NIM sudah terdaftar" },
        { status: 409 }
      );
    }
    console.error(galat);
    return NextResponse.json({ pesan: "Gagal menyimpan" }, { status: 500 });
  }
}
```

**Empat hal yang wajib dipahami:**

**1. `request.json()` harus di dalam `try/catch` sendiri.**

Kalau body kosong atau bukan JSON, `request.json()` **melempar error**. Tanpa penangkap, Next.js melaporkannya sebagai `500` — padahal salahnya di klien, seharusnya `400`. Asesor sering menembak endpoint dengan body kosong untuk melihat ini.

**2. `?.trim()` untuk normalisasi.**

`"?` artinya: kalau `isian.nim` tidak ada (`undefined`), jangan panggil `.trim()` — biarkan `undefined`, nanti ditangkap `if (!nim)` sebagai `400`. Tanpa `?.`, `undefined.trim()` → `TypeError` → `500`.

`trim()` wajib karena `UNIQUE` bisa ditembus spasi/tab: `"\tH253600447"` **tidak sama** dengan `"H253600447"` di mata MySQL. Tanpa trim, dua baris dengan NIM sama bisa masuk.

**3. `pool.execute()`, bukan `pool.query()`.**

Ada nilai dari user (`nim`, `nama`, `prodi`). `execute` adalah **prepared statement**: perintah SQL dan nilainya dikirim terpisah, jadi isi input tidak pernah dibaca sebagai SQL.

Kalau `nim` diisi `' OR '1'='1` dan kamu pakai `query()` dengan string sambung, tanda kutip di input menutup string SQL lebih awal lalu menambahkan perintah sendiri — itu **SQL injection**. Pada `SELECT` bisa membaca seluruh tabel; pada `DELETE` bisa menghapus semua baris.

**4. `?` adalah placeholder, bukan nama variabel.**

Jangan tulis `VALUES (m.nim, m.nama, m.id)` — `m` itu variabel `.map()` di file React, konteksnya beda. `VALUES (?, ?, ?)` + array `[nim, nama, prodi]`, urutan array harus sama dengan urutan `?`.

**Verifikasi — siapkan file body:**

```powershell
cd D:\next_react_simple_crud
'{"nim":"H253600004","nama":"Test Baru","prodi":"TRPL"}' | Set-Content body.json -Encoding utf8
```

**Uji 1 — harus `201`:**

```powershell
curl.exe -i -X POST http://localhost:3000/api/mahasiswa -H "Content-Type: application/json" -d "@body.json"
```

**Uji 2 — jalankan perintah yang sama lagi, harus `409`:**

**Uji 3 — body rusak, harus `400`:**

```powershell
curl.exe -i -X POST http://localhost:3000/api/mahasiswa -H "Content-Type: application/json" -d "bukan json"
```

**Peringatan PowerShell:** jangan pakai `-d "{\"nim\":\"...\"}"`. PowerShell meneruskan backslash mentah ke `curl.exe`, muncul `curl: (3) URL rejected: Found a backslash`, dan body tidak terkirim — endpoint membalas `500` yang menyesatkan. **Selalu pakai `-d "@file.json"`.**

**Tabel kode status yang harus dihafal:**

| Situasi | Kode |
| --- | --- |
| Sukses baca | `200` |
| Sukses buat data | `201` |
| Sukses hapus tanpa body | `204` |
| Input tidak valid / kurang | `400` |
| ID tidak ada di DB | `404` |
| Bentrok / duplikat | `409` |
| Server atau DB gagal | `500` |

---

## 10. Form React — Client Component

**Buat folder** `components`:

```powershell
mkdir components
```

**Buat file:** `D:\next_react_simple_crud\components\FormMahasiswa.js`

**Isi (versi tahap ini — tambah saja, edit menyusul):**

```
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const KOSONG = { nim: "", nama: "", prodi: "" };

export default function FormMahasiswa() {
  const router = useRouter();
  const [isian, setIsian] = useState(KOSONG);
  const [pesan, setPesan] = useState("");
  const [simpan, setSimpan] = useState(false);

  function ubah(e) {
    setIsian({ ...isian, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setSimpan(true);
    setPesan("");

    const res = await fetch("/api/mahasiswa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(isian),
    });

    const data = await res.json();
    setSimpan(false);

    if (!res.ok) {
      setPesan(data.pesan);
      return;
    }

    setIsian(KOSONG);
    router.refresh();
  }

  return (
    <form onSubmit={kirim} className="mt-6 flex flex-col gap-3 sm:flex-row">
      <input value={isian.nim} onChange={ubah} name="nim" placeholder="NIM"
        className="rounded border px-3 py-2" />
      <input value={isian.nama} onChange={ubah} name="nama" placeholder="Nama"
        className="rounded border px-3 py-2" />
      <input value={isian.prodi} onChange={ubah} name="prodi" placeholder="Prodi"
        className="rounded border px-3 py-2" />
      <button type="submit" disabled={simpan}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {simpan ? "Menyimpan..." : "Tambah"}
      </button>
      {pesan && <p className="text-sm text-red-600">{pesan}</p>}
    </form>
  );
}
```

**Empat konsep di file ini:**

**1. Satu handler untuk tiga input:**

```
setIsian({ ...isian, [e.target.name]: e.target.value });
```

- `e.target.name` → input mana yang diketik
- `[e.target.name]` → **computed property key**. Kurung siku berarti "pakai *nilai* variabel ini sebagai nama properti", bukan literal.
- `...isian` → **spread**, salin dulu semua kolom lama, baru timpa satu. Tanpa ini, mengetik di `nama` menghapus `nim` dan `prodi`.

**2. `e.preventDefault()` wajib.**

Form HTML default-nya submit lalu **reload halaman**. Tanpa `preventDefault()`, browser reload — tabel tampak ter-update tapi itu reload penuh, bukan React bekerja.

**3. `router.refresh()` dari `next/navigation`.**

Import wajib dari `next/navigation`, **bukan** `next/router`. `next/router` adalah Pages Router lama dan melempar `NextRouter was not mounted`.

**4. Kenapa `router.refresh()` perlu sama sekali:**

`page.jsx` adalah Server Component — jalan sekali di server saat halaman diminta, lalu selesai. Dia tidak tahu ada `POST` ke `/api/mahasiswa` terjadi. Tanpa `refresh()`, data masuk DB tapi tabel tetap menampilkan HTML lama. `refresh()` memicu server menjalankan ulang Server Component dan mengirim HTML baru.

---

## 11. Menyambungkan Form ke Halaman

**File:** `app\page.jsx`

**Tambah import di baris pertama:**

```
import FormMahasiswa from "@/components/FormMahasiswa";
```

**Render tepat setelah `<h1>`:**

```
<h1 className="text-2xl font-bold">Daftar Mahasiswa</h1>
<FormMahasiswa />
```

**Verifikasi di browser `http://localhost:3000`:**

1. Isi NIM, Nama, Prodi
2. Klik **Tambah**
3. Tombol berubah "Menyimpan..." sesaat
4. Baris baru muncul di tabel

**Yang harus diperhatikan:** halaman **tidak boleh reload** — tidak ada kedipan putih, posisi scroll tidak melompat. Itu bukti `preventDefault()` + `router.refresh()` bekerja.

**Uji penolakan:** isi NIM yang sudah ada → klik Tambah → teks merah "NIM sudah terdaftar" muncul, form **tidak** terkosongkan.

---

## 12. Route Handler — PUT (Ubah Data)

Kurung siku di nama folder = **dynamic segment**. `app/api/mahasiswa/[id]/route.js` melayani `/api/mahasiswa/2`, `/api/mahasiswa/99`, dan seterusnya.

**Buat folder:**

```powershell
mkdir app\api\mahasiswa\[id]
```

**Buat file:** `D:\next_react_simple_crud\app\api\mahasiswa\[id]\route.js`

**Isi:**

```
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

  const nim = isian.nim?.trim();
  const nama = isian.nama?.trim();
  const prodi = isian.prodi?.trim();

  if (!nim || !nama || !prodi) {
    return NextResponse.json(
      { pesan: "nim, nama dan prodi wajib diisi" },
      { status: 400 }
    );
  }

  try {
    const [hasil] = await pool.execute(
      "UPDATE mahasiswa SET nim = ?, nama = ?, prodi = ? WHERE id = ?",
      [nim, nama, prodi, id]
    );

    if (hasil.affectedRows === 0) {
      return NextResponse.json(
        { pesan: "Mahasiswa tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ id: Number(id), nim, nama, prodi });
  } catch (galat) {
    if (galat.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { pesan: "NIM sudah dipakai mahasiswa lain" },
        { status: 409 }
      );
    }
    console.error(galat);
    return NextResponse.json({ pesan: "Gagal mengubah" }, { status: 500 });
  }
}
```

**Poin penting:**

**1. `await params` — khusus Next.js 15+.**

`params` adalah **Promise**, bukan objek biasa. Kalau ditulis `params.id` langsung, hasilnya `undefined` — bukan error, jadi bug-nya senyap.

**2. `hasil.affectedRows === 0` → `404`.**

Kalau `UPDATE ... WHERE id = 999` dan id itu tidak ada, MySQL **tidak error** — dia hanya mengubah 0 baris. Jadi kode harus memeriksa `affectedRows` sendiri untuk tahu barisnya ada atau tidak.

**3. `id` tidak perlu `Number()` di array parameter.**

MySQL melakukan *implicit cast*: `WHERE id = '2'` pada kolom `INT` dikonversi otomatis. Tapi di **respons**, pakai `Number(id)` supaya JSON keluar `{"id":2}` bukan `{"id":"2"}` — tipe konsisten untuk klien.

**Verifikasi:**

```powershell
cd D:\next_react_simple_crud
'{"nim":"H253600004","nama":"Diubah","prodi":"SIA"}' | Set-Content body-put.json -Encoding utf8

curl.exe -i -X PUT http://localhost:3000/api/mahasiswa/2 -H "Content-Type: application/json" -d "@body-put.json"
curl.exe -i -X PUT http://localhost:3000/api/mahasiswa/999 -H "Content-Type: application/json" -d "@body-put.json"
```

Target: `200` untuk id=2, `404` untuk id=999.

---

## 13. Mode Edit di Form

Trik: pakai **query param** `?edit=<id>`, bukan state global. Alasannya tabel dirender Server Component — state client tidak terlihat oleh server, sedangkan URL terlihat oleh keduanya.

### 13.1 Ubah `app/page.jsx`

**Ubah tanda tangan fungsi** dan tambah baris `diedit`:

```
export default async function Home({ searchParams }) {
  const { edit } = await searchParams;
  const [rows] = await pool.query(
    "SELECT id, nim, nama, prodi FROM mahasiswa ORDER BY id ASC"
  );

  const diedit = rows.find((r) => String(r.id) === String(edit)) ?? null;
```

**Kenapa `String()` di kedua sisi:** `r.id` dari MySQL bertipe **number** (`2`), `edit` dari URL bertipe **string** (`"2"`). `===` membandingkan tipe juga, jadi `2 === "2"` bernilai `false`. Tanpa `String()`, `diedit` selalu `null` dan form tidak pernah masuk mode edit — tanpa error apa pun.

**Aturan umum:** nilai dari URL **selalu string**. `searchParams`, `params`, query string — semuanya.

**Render dengan `key`:**

```
<FormMahasiswa key={diedit?.id ?? "baru"} diedit={diedit} />
```

**Tambah `<th>Aksi</th>`** di `thead`, dan di `tbody` ganti `<td>` terakhir:

```
<td>
  <Link href={`/?edit=${m.id}`} className="text-blue-600">Edit</Link>
  {" · "}
  <TombolHapus id={m.id} />
</td>
```

Jangan lupa import: `import Link from "next/link";`

### 13.2 Ubah `components/FormMahasiswa.js`

Tambah import `Link`, terima prop `diedit`, dan bercabang di `fetch`:

```
import Link from "next/link";

export default function FormMahasiswa({ diedit = null }) {
  const [isian, setIsian] = useState(
    diedit ? { nim: diedit.nim, nama: diedit.nama, prodi: diedit.prodi } : KOSONG
  );

  async function kirim(e) {
    e.preventDefault();
    setSimpan(true);
    setPesan("");

    const res = await fetch(
      diedit ? `/api/mahasiswa/${diedit.id}` : "/api/mahasiswa",
      {
        method: diedit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isian),
      }
    );

    const data = await res.json();
    setSimpan(false);

    if (!res.ok) {
      setPesan(data.pesan);
      return;
    }

    setIsian(KOSONG);
    router.push("/");
    router.refresh();
  }
```

Tombol dan tombol batal:

```
<button type="submit" disabled={simpan} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
  {simpan ? "Menyimpan..." : diedit ? "Simpan Perubahan" : "Tambah"}
</button>
{diedit && (
  <Link href="/" className="rounded border px-4 py-2 text-center">
    Batal
  </Link>
)}
```

**Kenapa `key` wajib di `<FormMahasiswa>`:**

`useState` hanya memakai nilai awal **sekali**, saat komponen dipasang. Kalau `diedit` berubah tanpa remount, React mengganti prop tapi **tidak** menjalankan ulang `useState` — form tetap menampilkan data baris sebelumnya.

Gejalanya: klik Edit baris 2 → form terisi. Klik Edit baris 4 → form **tetap data baris 2**.

`key` memberi identitas berbeda pada tiap baris (`"2"` vs `"4"`), sehingga React membongkar komponen lama dan memasang yang baru → `useState` jalan lagi dari nilai benar.

**Kenapa `router.push("/")` dan `router.refresh()` dua-duanya:**

- `push("/")` membersihkan URL dari `?edit=2`. Tanpa ini, halaman dimuat ulang masih dengan `edit=2`, jadi form tetap mode edit.
- `refresh()` mengambil data segar dari DB.
- Urutan: `push` dulu, lalu `refresh`.

**Verifikasi:**

1. Klik **Edit** di baris mana pun → form terisi, tombol jadi "Simpan Perubahan" + muncul "Batal", URL jadi `/?edit=<id>`
2. Ubah nama → **Simpan Perubahan** → tabel ter-update, form balik ke mode Tambah, URL kembali `/`
3. Klik **Edit** di baris **lain** → form harus terisi data baris itu (bukan sisa baris sebelumnya) — ini bukti `key` bekerja
4. Klik **Batal** → form kosong, URL `/`
5. Mode edit, ubah NIM jadi NIM milik baris lain → simpan → teks merah "NIM sudah dipakai mahasiswa lain", form tetap terisi

---

## 14. Route Handler — DELETE (Hapus Data)

**File yang sama:** `app\api\mahasiswa\[id]\route.js`

**Tambahkan di bawah `PUT`:**

```
export async function DELETE(request, { params }) {
  const { id } = await params;

  try {
    const [hasil] = await pool.execute(
      "DELETE FROM mahasiswa WHERE id = ?",
      [id]
    );

    if (hasil.affectedRows === 0) {
      return NextResponse.json(
        { pesan: "Mahasiswa tidak ditemukan" },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (galat) {
    console.error(galat);
    return NextResponse.json({ pesan: "Gagal menghapus" }, { status: 500 });
  }
}
```

**Kenapa `new NextResponse(null, { status: 204 })`, bukan `NextResponse.json(...)`:**

`204 No Content` secara definisi **tidak boleh punya body**. Kalau kamu kirim body sambil bilang 204, protokolnya dilanggar. `200` dipakai kalau ada isi yang dikembalikan (`PUT` mengembalikan objek yang sudah diubah); `204` dipakai kalau tidak ada apa pun untuk dikembalikan (`DELETE` — barisnya sudah hilang).

**Verifikasi:**

```powershell
curl.exe -i -X DELETE http://localhost:3000/api/mahasiswa/6
curl.exe -i -X DELETE http://localhost:3000/api/mahasiswa/6
```

Target: `204` tanpa body pertama kali, `404` kedua kali.

---

## 15. Tombol Hapus dengan Konfirmasi

**Buat file:** `D:\next_react_simple_crud\components\TombolHapus.js`

**Isi:**

```
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TombolHapus({ id }) {
  const router = useRouter();
  const [proses, setProses] = useState(false);

  async function hapus() {
    if (!confirm(`Hapus data id ${id}?`)) return;

    setProses(true);
    const res = await fetch(`/api/mahasiswa/${id}`, { method: "DELETE" });

    if (!res.ok) {
      const data = await res.json();
      alert(data.pesan);
      setProses(false);
      return;
    }

    router.refresh();
  }

  return (
    <button onClick={hapus} disabled={proses} className="text-red-600 disabled:opacity-50">
      Hapus
    </button>
  );
}
```

**Jebakan paling penting di file ini:**

Server membalas `204` **tanpa body** di jalur sukses. Kalau kamu memanggil `await res.json()` di sana, muncul `SyntaxError: Unexpected end of JSON input`.

Pola aman:

```
const res = await fetch(...);
if (!res.ok) {
  const data = await res.json();   // hanya saat error, body ada
  // tampilkan pesan
  return;
}
router.refresh();                  // sukses: jangan parse body
```

**Verifikasi:** klik **Hapus** → muncul `confirm()` → OK → baris hilang tanpa reload penuh.

---

## 16. Pemeriksaan Akhir Sebelum Demo

Jalankan berurutan di PowerShell:

```powershell
cd D:\next_react_simple_crud
npm run lint
npm run build
```

**Target:** lint `0 error / 0 warning`, build `Compiled successfully` tanpa error.

**Build wajib dicek, bukan hanya dev.** `npm run dev` dan `npm run build` memakai jalur kompilasi berbeda; kode yang jalan di dev bisa gagal di build — misalnya salah import `server-only`, atau `useRouter` dari `next/router`.

**Tabel uji lengkap — semua harus benar:**

| Uji | Target |
| --- | --- |
| `GET /api/mahasiswa` | `200` + array JSON |
| `POST` data baru | `201` |
| `POST` data yang sama lagi | `409` |
| `POST` body `bukan json` | `400` |
| `POST` nim dengan spasi `"  X  "` | `409` (trim bekerja) |
| `POST` field kosong | `400` |
| `PUT /api/mahasiswa/2` | `200` |
| `PUT /api/mahasiswa/999` | `404` |
| `PUT` nim milik baris lain | `409` |
| `DELETE /api/mahasiswa/6` | `204` tanpa body |
| `DELETE` id yang sama lagi | `404` |
| Buka `/` | tombol "Tambah", 3 input kosong |
| Buka `/?edit=2` | "Simpan Perubahan" + "Batal", input terisi |
| Buka `/?edit=999` | jatuh ke mode Tambah |

---

## 17. Ringkasan Semua File

```
D:\next_react_simple_crud\
├── .env.local                       # kredensial DB (di-ignore Git)
├── lib\
│   └── db.js                        # singleton connection pool
├── scripts\
│   └── uji-db.mjs                   # uji koneksi dari terminal
├── components\
│   ├── FormMahasiswa.js             # form tambah/edit ("use client")
│   └── TombolHapus.js               # tombol hapus + konfirmasi
└── app\
    ├── layout.js                    # layout bawaan create-next-app
    ├── globals.css                  # Tailwind
    ├── page.jsx                     # Server Component: tabel + form
    └── api\
        └── mahasiswa\
            ├── route.js             # GET, POST
            └── [id]\
                └── route.js         # PUT, DELETE
```

**Urutan pembuatan yang benar (jangan dibalik):**

1. `lib/db.js` — tanpa koneksi, semua gagal
2. `scripts/uji-db.mjs` — buktikan koneksi dulu
3. `app/api/mahasiswa/route.js` — GET
4. `app/page.jsx` — tampilkan data
5. `app/api/mahasiswa/route.js` — tambah POST
6. `components/FormMahasiswa.js` — form
7. `app/page.jsx` — sambungkan form
8. `app/api/mahasiswa/[id]/route.js` — PUT
9. `app/page.jsx` + `FormMahasiswa.js` — mode edit
10. `app/api/mahasiswa/[id]/route.js` — DELETE
11. `components/TombolHapus.js` — tombol hapus

**Kenapa urutan ini:** setiap langkah menghasilkan sesuatu yang bisa **kamu lihat di browser**. Kalau salah, kamu tahu persis langkah mana yang rusak. Kalau membangun semua file dulu baru menyalakan server, saat error muncul kamu tidak tahu dari mana.

---

## 18. Diagnosa Cepat

| Gejala | Penyebab paling sering | Perbaikan |
| --- | --- | --- |
| Layar merah `ECONNREFUSED 127.0.0.1:3306` | MySQL mati | Laragon → Start All |
| Layar merah `This module cannot be imported from a Client Component` | `lib/db.js` dipakai di komponen `"use client"` | pindahkan query ke Server Component / Route Handler |
| `NextRouter was not mounted` | `useRouter` dari `next/router` | ganti ke `next/navigation` |
| Tabel tidak berubah setelah simpan | tidak ada `router.refresh()` | tambahkan |
| Form menampilkan data baris sebelumnya | `key` tidak dipasang | `key={diedit?.id ?? "baru"}` |
| Klik Edit tidak mengisi form | perbandingan `r.id === edit` beda tipe | `String(r.id) === String(edit)` |
| `const { rows }` hasilnya `undefined` | `pool.query()` mengembalikan array | ganti `const [rows]` |
| `Unknown column 'm.nim'` | placeholder ditulis sebagai nama variabel | `VALUES (?, ?, ?)` + array |
| `pool.executr is not a function` | typo | `pool.execute` |
| `SyntaxError: Unexpected end of JSON input` | `res.json()` pada 204 | jangan parse body saat sukses |
| `curl: (3) URL rejected: Found a backslash` | body JSON inline di PowerShell | pakai `-d "@file.json"` |
| `ER_DUP_ENTRY` padahal NIM kelihatan beda | ada spasi/tab tersembunyi | `trim()` di server |
| ID bolong (`1,2,4,5`) | `AUTO_INCREMENT` maju walau INSERT gagal | normal, abaikan |
| `MODULE_TYPELESS_PACKAGE_JSON` | proyek tanpa `"type": "module"` | abaikan, jangan diubah |

---

## 19. Sebelum Menghadap Asesor

- **Laragon → Preferences → Auto start** untuk MySQL. Jangan biarkan laptop sleep.
- Hapus file uji yang tidak perlu: `body*.json`.
- Isi tabel dengan 4–5 baris data yang masuk akal untuk demo.
- `npm run lint` dan `npm run build` harus bersih.
- Siapkan jawaban untuk 10 pertanyaan konsep di halaman utama catatan ini (bagian 6).
- **Latihan terakhir: hapus `components/` dan `app/api/`, lalu tulis ulang dari nol tanpa membuka catatan.** Target ≤30 menit, CRUD jalan. Itu satu-satunya bukti sah kamu paham, bukan sekadar menyalin.