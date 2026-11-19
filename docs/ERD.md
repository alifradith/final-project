# Rancangan Database (ERD)

Database: PostgreSQL (Supabase). Tabel dibuat dari entity TypeORM di folder `src/entities/`.

## Diagram

Diagram di bawah memakai Mermaid dan tampil otomatis di GitHub.

```mermaid
erDiagram
    users ||--o{ kelas_anggota : "ikut kelas"
    kelas ||--o{ kelas_anggota : "punya anggota"
    kelas ||--o{ iuran : "punya tagihan"
    kelas ||--o{ pengeluaran : "punya pengeluaran"
    iuran ||--o{ pembayaran : "dibayar lewat"
    users ||--o{ pembayaran : "membayar"
    users ||--o{ pengeluaran : "mencatat"

    users {
        uuid id PK
        varchar nama
        varchar email UK
        varchar password "hash bcrypt"
        timestamp created_at
    }
    kelas {
        uuid id PK
        varchar nama
        varchar kode_kelas UK
        timestamp created_at
    }
    kelas_anggota {
        uuid id PK
        uuid user_id FK
        uuid kelas_id FK
        enum role "bendahara | anggota"
        timestamp joined_at
    }
    iuran {
        uuid id PK
        uuid kelas_id FK
        varchar judul
        numeric nominal
        date jatuh_tempo
        timestamp created_at
    }
    pembayaran {
        uuid id PK
        uuid iuran_id FK
        uuid user_id FK
        numeric jumlah
        date tanggal_bayar
        text catatan
        timestamp created_at
    }
    pengeluaran {
        uuid id PK
        uuid kelas_id FK
        varchar judul
        numeric jumlah
        date tanggal
        text keterangan
        uuid dicatat_oleh_id FK
        timestamp created_at
    }
```

## Penjelasan Tabel

| Tabel | Fungsi |
|---|---|
| `users` | Akun pengguna. Email unik, password disimpan dalam bentuk hash. |
| `kelas` | Data kelas dan kode unik untuk bergabung. |
| `kelas_anggota` | Tabel penghubung many-to-many antara `users` dan `kelas`, sekaligus menyimpan `role` pengguna di kelas tersebut. |
| `iuran` | Tagihan yang dibuat bendahara, dengan nominal per anggota. |
| `pembayaran` | Catatan pembayaran seorang anggota untuk sebuah iuran. |
| `pengeluaran` | Catatan uang kas yang dipakai, lengkap dengan siapa yang mencatat. |

## Relasi

| Relasi | Jenis | Keterangan |
|---|---|---|
| users - kelas | Many-to-many | Dipecah menjadi tabel `kelas_anggota` |
| kelas - iuran | One-to-many | Satu kelas punya banyak iuran |
| iuran - pembayaran | One-to-many | Satu iuran dibayar banyak kali |
| users - pembayaran | One-to-many | Satu anggota punya banyak catatan pembayaran |
| kelas - pengeluaran | One-to-many | Satu kelas punya banyak pengeluaran |
| users - pengeluaran | One-to-many | Pengeluaran mencatat siapa yang menginputnya |

## Aturan dan Constraint

- `users.email` unik.
- `kelas.kode_kelas` unik.
- `kelas_anggota` punya unique `(user_id, kelas_id)`: satu orang tidak bisa tercatat dua kali di kelas yang sama.
- Foreign key memakai `ON DELETE CASCADE`: menghapus kelas ikut menghapus anggota, iuran, pembayaran, dan pengeluarannya. Pengeluaran memakai `SET NULL` untuk `dicatat_oleh_id` agar catatan tetap ada walau akun pencatat dihapus.
- Kolom uang memakai `numeric(12,2)`, bukan `float`, agar tidak ada kesalahan pembulatan.

## Cara Membuat Gambar ERD (opsional)

Jika guru meminta gambar, salin blok Mermaid di atas ke <https://mermaid.live>, lalu ekspor sebagai PNG/SVG dan simpan di `docs/`.
