# Kas Kelas API

REST API untuk mencatat dan mentransparankan **kas kelas**: iuran, pembayaran tiap anggota, pengeluaran, dan laporan saldo. Dibuat sebagai Project Akhir Backend Development (NestJS + TypeORM + PostgreSQL/Supabase) dan akan dilanjutkan dengan frontend pada semester genap.

> **Identitas:** isi nama, kelas, dan nomor absen kamu di sini sebelum dikumpulkan.

## Latar Belakang dan Tujuan

Kas kelas biasanya dicatat di buku tulis bendahara. Akibatnya:

- teman sekelas tidak bisa mengecek sendiri apakah sudah dianggap lunas,
- bendahara sulit mengingat siapa yang belum bayar,
- catatan bisa hilang atau salah hitung, dan saldo sulit dipertanggungjawabkan.

**Tujuan aplikasi:** membuat pencatatan kas kelas yang rapi, transparan, dan bisa dicek siapa saja yang menjadi anggota kelas, tanpa mengurangi kontrol bendahara.

## Fitur

- Register dan login memakai JWT.
- Membuat kelas. Pembuatnya otomatis menjadi **bendahara** dan mendapat **kode kelas** unik.
- Anggota bergabung dengan memasukkan kode kelas.
- Hak akses per kelas: bendahara boleh mengubah data, anggota hanya boleh melihat.
- CRUD iuran (tagihan), pembayaran (boleh dicicil), dan pengeluaran.
- Laporan saldo: total pemasukan, total pengeluaran, dan sisa kas.
- Laporan anggota yang belum melunasi sebuah iuran.
- Validasi input (class-validator), penanganan error dengan format JSON seragam, dan dokumentasi Swagger.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Framework | NestJS 11 |
| ORM | TypeORM |
| Database | PostgreSQL (Supabase) |
| Autentikasi | JWT (`@nestjs/jwt`, `passport-jwt`), password di-hash dengan bcrypt |
| Validasi | class-validator, class-transformer |
| Dokumentasi | Swagger (`@nestjs/swagger`) |

## Cara Menjalankan

### 1. Prasyarat

- Node.js 20 atau lebih baru
- Akun Supabase dan sebuah project database

### 2. Install dependensi

```bash
npm install
```

### 3. Siapkan database Supabase

1. Buka dashboard Supabase, pilih project kamu, lalu klik **Connect**.
2. Salin connection string **Session pooler** (format `postgresql://postgres.xxxx:PASSWORD@...pooler.supabase.com:5432/postgres`).
3. Ganti `PASSWORD` dengan password database yang kamu buat saat membuat project.

### 4. Buat file `.env`

```bash
cp .env.example .env
```

Lalu isi `.env`:

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Connection string dari Supabase |
| `JWT_SECRET` | String acak yang panjang, dipakai menandatangani token |
| `JWT_EXPIRES_IN` | Masa berlaku token dalam detik (default 604800 = 7 hari) |
| `PORT` | Port server (default 3000) |
| `DB_SYNCHRONIZE` | `true` agar tabel dibuat otomatis dari entity (hanya untuk development) |

Contoh membuat `JWT_SECRET` acak:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

File `.env` sudah masuk `.gitignore`. **Jangan pernah meng-commit `.env`.**

### 5. Jalankan server

```bash
npm run start:dev
```

Saat pertama dijalankan dengan `DB_SYNCHRONIZE=true`, TypeORM membuat semua tabel di Supabase. Buka:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/docs`

### 6. Build untuk produksi

```bash
npm run build
npm run start:prod
```

Untuk produksi, set `DB_SYNCHRONIZE=false` dan gunakan migration agar skema database tidak berubah tanpa disengaja.

## Struktur Folder

```
src/
├── main.ts                    # titik masuk: validasi global, filter error, Swagger
├── app.module.ts              # koneksi database + daftar modul
├── common/                    # filter error, decorator @CurrentUser, transformer
├── entities/                  # 6 entity TypeORM (= 6 tabel)
├── auth/                      # register, login, JWT
├── kelas/                     # kelas, anggota, aturan hak akses (KelasAccessService)
├── iuran/                     # tagihan
├── pembayaran/                # pencatatan pembayaran
├── pengeluaran/               # pengeluaran kas
└── laporan/                   # saldo dan daftar belum bayar
docs/
├── ERD.md                     # rancangan database
├── ENDPOINTS.md               # daftar dan contoh endpoint
├── ALUR-KERJA.md              # penjelasan alur kerja kode (bahan presentasi)
├── BUKTI-PENGUJIAN.md         # checklist screenshot Swagger
└── screenshots/               # taruh screenshot pengujian di sini
```

## Dokumentasi

- Rancangan database: [`docs/ERD.md`](docs/ERD.md)
- Daftar endpoint: [`docs/ENDPOINTS.md`](docs/ENDPOINTS.md) (versi interaktif ada di `/docs`)
- Alur kerja aplikasi: [`docs/ALUR-KERJA.md`](docs/ALUR-KERJA.md)
- Bukti pengujian: [`docs/BUKTI-PENGUJIAN.md`](docs/BUKTI-PENGUJIAN.md)

## Ringkasan Endpoint

| Modul | Endpoint |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Kelas | `POST /kelas`, `GET /kelas`, `POST /kelas/join`, `GET/PATCH/DELETE /kelas/:id` |
| Anggota | `GET /kelas/:id/anggota`, `DELETE /kelas/:id/anggota/:userId` |
| Iuran | `POST/GET /kelas/:kelasId/iuran`, `GET/PATCH/DELETE /iuran/:id` |
| Pembayaran | `POST/GET /iuran/:iuranId/pembayaran`, `DELETE /pembayaran/:id` |
| Pengeluaran | `POST/GET /kelas/:kelasId/pengeluaran`, `PATCH/DELETE /pengeluaran/:id` |
| Laporan | `GET /kelas/:kelasId/saldo`, `GET /iuran/:iuranId/belum-bayar` |

## Keputusan Desain

- **Role disimpan di tabel `kelas_anggota`**, bukan di `users`, karena satu orang bisa menjadi bendahara di satu kelas dan anggota biasa di kelas lain.
- **Hak akses dipusatkan di `KelasAccessService`** sehingga aturan "hanya bendahara yang boleh mengubah" tidak ditulis berulang-ulang.
- **Pembayaran boleh dicicil.** Status lunas dihitung dari total pembayaran dibanding nominal iuran, bukan disimpan sebagai kolom, sehingga tidak ada data yang bisa tidak sinkron.
- **Saldo dihitung dari data transaksi**, tidak disimpan sebagai angka tersendiri, supaya selalu akurat.
- **Password di-hash** dan kolomnya `select: false`, jadi tidak ikut terkirim di response.

## Rencana Pengembangan

- Pemindahan peran bendahara ke anggota lain (estafet bendahara)
- Ekspor laporan ke PDF/Excel
- Notifikasi pengingat iuran mendekati jatuh tempo
- Migration TypeORM untuk menggantikan `synchronize`
- Unit test dan e2e test
- Frontend (semester genap)
