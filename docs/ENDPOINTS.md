# Dokumentasi Endpoint API

Versi interaktif tersedia di Swagger: `http://localhost:3000/docs`.

## Ketentuan Umum

- Format request dan response: JSON.
- Semua endpoint selain `register` dan `login` butuh header `Authorization: Bearer <accessToken>`.
- **Bendahara**: pembuat kelas. **Anggota**: yang bergabung lewat kode kelas.
- Semua `:id` berupa UUID. Format salah menghasilkan `400`.

### Format error

Semua error memakai format yang sama:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["Nominal minimal 1"],
  "path": "/kelas/xxxx/iuran",
  "timestamp": "2026-11-19T03:00:00.000Z"
}
```

`message` bisa berupa teks atau daftar teks (untuk error validasi).

### Kode status

| Kode | Arti |
|---|---|
| 200 / 201 | Berhasil |
| 400 | Data tidak valid atau format ID salah |
| 401 | Belum login atau token tidak valid/kedaluwarsa |
| 403 | Bukan anggota kelas, atau bukan bendahara untuk aksi yang butuh bendahara |
| 404 | Data tidak ditemukan |
| 409 | Data duplikat (email sudah terdaftar, sudah menjadi anggota) |
| 500 | Kesalahan server |

## Daftar Endpoint

Akses: **Publik** = tanpa login, **Anggota** = anggota atau bendahara kelas terkait, **Bendahara** = hanya bendahara kelas terkait.

### Auth

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/auth/register` | Publik | Daftar akun |
| POST | `/auth/login` | Publik | Login, mendapat token |
| GET | `/auth/me` | Login | Data akun saya |

### Kelas dan Anggota

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/kelas` | Login | Buat kelas (pembuat jadi bendahara) |
| GET | `/kelas` | Login | Daftar kelas yang saya ikuti |
| POST | `/kelas/join` | Login | Gabung kelas dengan kode |
| GET | `/kelas/:id` | Anggota | Detail kelas |
| PATCH | `/kelas/:id` | Bendahara | Ubah nama kelas |
| DELETE | `/kelas/:id` | Bendahara | Hapus kelas dan seluruh datanya |
| GET | `/kelas/:id/anggota` | Anggota | Daftar anggota |
| DELETE | `/kelas/:id/anggota/:userId` | Bendahara | Keluarkan anggota (bendahara tidak bisa dikeluarkan) |

### Iuran

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/kelas/:kelasId/iuran` | Bendahara | Buat iuran |
| GET | `/kelas/:kelasId/iuran` | Anggota | Daftar iuran |
| GET | `/iuran/:id` | Anggota | Detail iuran |
| PATCH | `/iuran/:id` | Bendahara | Ubah iuran |
| DELETE | `/iuran/:id` | Bendahara | Hapus iuran dan pembayarannya |

### Pembayaran

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/iuran/:iuranId/pembayaran` | Bendahara | Catat pembayaran seorang anggota |
| GET | `/iuran/:iuranId/pembayaran` | Anggota | Daftar pembayaran sebuah iuran |
| DELETE | `/pembayaran/:id` | Bendahara | Hapus catatan pembayaran |

### Pengeluaran

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/kelas/:kelasId/pengeluaran` | Bendahara | Catat pengeluaran |
| GET | `/kelas/:kelasId/pengeluaran` | Anggota | Daftar pengeluaran |
| PATCH | `/pengeluaran/:id` | Bendahara | Ubah pengeluaran |
| DELETE | `/pengeluaran/:id` | Bendahara | Hapus pengeluaran |

### Laporan

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| GET | `/kelas/:kelasId/saldo` | Anggota | Total pemasukan, pengeluaran, saldo |
| GET | `/iuran/:iuranId/belum-bayar` | Anggota | Anggota yang belum melunasi iuran |

## Contoh Request dan Response

### POST /auth/register

```json
{ "nama": "Budi Santoso", "email": "budi@example.com", "password": "rahasia123" }
```

Response `201`:

```json
{ "id": "6f1c...", "nama": "Budi Santoso", "email": "budi@example.com", "createdAt": "2026-11-19T03:00:00.000Z" }
```

### POST /auth/login

```json
{ "email": "budi@example.com", "password": "rahasia123" }
```

Response `200`:

```json
{
  "accessToken": "eyJhbGciOi...",
  "user": { "id": "6f1c...", "nama": "Budi Santoso", "email": "budi@example.com" }
}
```

### POST /kelas

```json
{ "nama": "XI RPL 1" }
```

Response `201`:

```json
{ "id": "a1b2...", "nama": "XI RPL 1", "kodeKelas": "K7P3XA", "role": "bendahara", "createdAt": "2026-11-19T03:05:00.000Z" }
```

### POST /kelas/join

```json
{ "kodeKelas": "K7P3XA" }
```

Response `201`:

```json
{ "id": "a1b2...", "nama": "XI RPL 1", "role": "anggota" }
```

### POST /kelas/:kelasId/iuran

```json
{ "judul": "Kas Minggu 3 November", "nominal": 5000, "jatuhTempo": "2026-11-25" }
```

Response `201`:

```json
{ "id": "c3d4...", "kelasId": "a1b2...", "judul": "Kas Minggu 3 November", "nominal": 5000, "jatuhTempo": "2026-11-25", "createdAt": "..." }
```

### POST /iuran/:iuranId/pembayaran

`jumlah` dan `tanggalBayar` opsional (default: nominal iuran dan hari ini).

```json
{ "userId": "6f1c...", "catatan": "Bayar tunai" }
```

Response `201`:

```json
{ "id": "e5f6...", "iuranId": "c3d4...", "userId": "6f1c...", "jumlah": 5000, "tanggalBayar": "2026-11-19", "catatan": "Bayar tunai", "createdAt": "..." }
```

### POST /kelas/:kelasId/pengeluaran

```json
{ "judul": "Beli spidol", "jumlah": 25000, "keterangan": "Koperasi sekolah" }
```

### GET /kelas/:kelasId/saldo

```json
{ "kelasId": "a1b2...", "totalPemasukan": 150000, "totalPengeluaran": 25000, "saldo": 125000 }
```

### GET /iuran/:iuranId/belum-bayar

```json
{
  "iuranId": "c3d4...",
  "judul": "Kas Minggu 3 November",
  "nominal": 5000,
  "jatuhTempo": "2026-11-25",
  "jumlahAnggota": 30,
  "jumlahBelumLunas": 2,
  "daftarBelumLunas": [
    { "userId": "7a8b...", "nama": "Siti", "sudahBayar": 0, "kekurangan": 5000 },
    { "userId": "9c0d...", "nama": "Andi", "sudahBayar": 2000, "kekurangan": 3000 }
  ]
}
```

## Aturan Validasi Ringkas

| Field | Aturan |
|---|---|
| `email` | Format email valid |
| `password` | 6 sampai 72 karakter |
| `nama`, `judul` | Wajib, tidak kosong, maksimal 100/150 karakter |
| `nominal`, `jumlah` | Angka, minimal 1, maksimal 2 angka desimal |
| `jatuhTempo`, `tanggalBayar`, `tanggal` | Format `YYYY-MM-DD` |
| `userId` | UUID valid |
| Field tak dikenal | Ditolak dengan `400` |
