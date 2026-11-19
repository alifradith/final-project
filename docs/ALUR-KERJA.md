# Alur Kerja Aplikasi

Dokumen ini membantu kamu **memahami dan menjelaskan** kode project, sesuai syarat tugas. Baca sambil membuka file yang disebut, lalu coba jelaskan dengan kata-katamu sendiri.

## 1. Perjalanan sebuah request

Contoh: bendahara mencatat pembayaran lewat `POST /iuran/:iuranId/pembayaran`.

```
Client (Swagger)
   │  POST /iuran/abc/pembayaran  + header Authorization: Bearer <token>
   ▼
main.ts ── ValidationPipe global         (cek isi body sesuai DTO)
   ▼
JwtAuthGuard                             (token valid? -> request.user diisi)
   ▼
PembayaranController.create()            (ambil user, id, dan body)
   ▼
PembayaranService.create()               (logika bisnis)
   │   1. cari iuran, jika tidak ada -> 404
   │   2. KelasAccessService.assertBendahara -> jika bukan bendahara -> 403
   │   3. cek anggota yang dicatat memang anggota kelas -> jika tidak -> 400
   │   4. simpan lewat Repository TypeORM
   ▼
PostgreSQL (Supabase)
   ▼
Response JSON  (jika ada error di mana pun -> AllExceptionsFilter -> format error seragam)
```

## 2. Peran tiap lapisan

| Lapisan | File contoh | Tugas |
|---|---|---|
| Controller | `pembayaran.controller.ts` | Menerima request, menentukan route, meneruskan ke service. Tidak berisi logika bisnis. |
| DTO | `create-pembayaran.dto.ts` | Mendefinisikan bentuk dan aturan validasi data masuk. |
| Service | `pembayaran.service.ts` | Logika bisnis dan aturan hak akses. |
| Entity | `pembayaran.entity.ts` | Memetakan class TypeScript ke tabel database. |
| Module | `pembayaran.module.ts` | Mengelompokkan controller, service, dan entity yang dipakai. |
| Guard | `jwt-auth.guard.ts` | Menolak request tanpa token yang valid. |
| Filter | `all-exceptions.filter.ts` | Mengubah semua error menjadi format JSON yang sama. |

## 3. Autentikasi (JWT)

1. **Register**: password di-hash dengan bcrypt, lalu disimpan. Password asli tidak pernah disimpan.
2. **Login**: email dicari, password dibandingkan dengan hash. Jika cocok, server membuat token JWT berisi `sub` (id user) dan `email`, ditandatangani dengan `JWT_SECRET`.
3. **Request berikutnya**: client mengirim token di header. `JwtStrategy` memverifikasi tanda tangan dan masa berlaku, memastikan user masih ada, lalu menaruh `{ id, email }` di `request.user`.
4. **`@CurrentUser()`** mengambil `request.user` itu di controller.

Mengapa token tidak bisa dipalsukan? Tanda tangannya dibuat dengan `JWT_SECRET` yang hanya diketahui server.

## 4. Otorisasi: login saja tidak cukup

Login membuktikan **siapa** kamu. Otorisasi menentukan **apa yang boleh** kamu lakukan. Di aplikasi ini, hak akses tergantung kelas:

- `KelasAccessService.assertMember(userId, kelasId)`: user harus anggota kelas itu (jika tidak, 403).
- `KelasAccessService.assertBendahara(userId, kelasId)`: user harus bendahara kelas itu.

Tanpa pengecekan ini, siapa pun yang login bisa melihat atau mengubah kas kelas orang lain. Itu celah keamanan yang disebut **IDOR** (akses ke data yang bukan miliknya lewat menebak ID).

## 5. Relasi dan query penting

- **Many-to-many users dan kelas** dipecah menjadi `kelas_anggota`. Tabel ini juga menyimpan `role`.
- **Saldo** (`laporan.service.ts`): `SUM(pembayaran.jumlah)` dari semua iuran milik kelas, dikurangi `SUM(pengeluaran.jumlah)`. Tidak ada kolom saldo yang disimpan, jadi saldo selalu konsisten dengan transaksi.
- **Belum bayar**: total bayar per anggota dikelompokkan dengan `GROUP BY user_id`, dibandingkan dengan `nominal` iuran. Anggota yang tidak punya pembayaran sama sekali dihitung sudah bayar 0.
- **Transaksi** (`kelas.service.ts`, `create`): membuat kelas dan menjadikan pembuatnya bendahara dibungkus satu transaksi. Jika salah satu langkah gagal, keduanya dibatalkan.

## 6. Penanganan error

- Validasi gagal: `ValidationPipe` melempar `400` dengan daftar pesan.
- Data tidak ada: service melempar `NotFoundException` (404).
- Tidak berhak: `ForbiddenException` (403).
- Duplikat: `ConflictException` (409), dan error unique database (kode `23505`) juga dipetakan ke 409.
- Error tak terduga: dicatat di log server, dan client hanya menerima pesan umum `500` agar detail internal tidak bocor.

## 7. Latihan pemahaman

Jawab dengan kata-katamu sendiri. Pertanyaan seperti ini sering muncul saat penilaian.

1. Apa bedanya `@ManyToOne` dan `@OneToMany`? Tunjukkan contoh di `iuran.entity.ts`.
2. Mengapa role disimpan di `kelas_anggota`, bukan di `users`?
3. Apa fungsi `whitelist` dan `forbidNonWhitelisted` di `ValidationPipe`? Apa yang terjadi jika ada yang mengirim field `role` ke endpoint register?
4. Apa bedanya status 401 dan 403? Di mana masing-masing dihasilkan?
5. Mengapa password bersifat `select: false`?
6. Mengapa pesan error login sama untuk email salah dan password salah?
7. Mengapa kolom uang memakai `numeric`, bukan `float`?
8. Mengapa `synchronize: true` berbahaya di produksi? Apa gantinya?
9. Apa yang terjadi pada data iuran dan pembayaran saat sebuah kelas dihapus? Bagian kode mana yang mengaturnya?
10. Jika kamu ingin menambah fitur "estafet bendahara", file apa saja yang perlu diubah?

## 8. Tips saat presentasi

- Mulai dari masalah (kas kelas di buku tulis), baru ke solusi.
- Demokan lewat Swagger: register, login, buat kelas, bergabung dengan akun kedua, catat pembayaran, lihat saldo.
- Tunjukkan satu kasus ditolak, misalnya anggota biasa mencoba membuat iuran dan menerima 403. Itu menunjukkan kamu paham otorisasi.
- Siapkan jawaban untuk "kenapa begini?", bukan hanya "bagaimana caranya?".
