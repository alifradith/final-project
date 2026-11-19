# Bukti Pengujian API (Swagger)

Uji semua endpoint lewat `http://localhost:3000/docs`, lalu simpan screenshot ke folder `docs/screenshots/` dan tautkan di bawah ini.

## Cara Menguji di Swagger

1. Jalankan server: `npm run start:dev`, lalu buka `/docs`.
2. Jalankan `POST /auth/register`, lalu `POST /auth/login`. Salin nilai `accessToken`.
3. Klik tombol **Authorize** di kanan atas, tempel token (tanpa kata `Bearer`), lalu klik Authorize.
4. Uji endpoint satu per satu dengan **Try it out**, lalu **Execute**.
5. Untuk menguji hak akses, daftarkan **akun kedua**, login, lalu Authorize ulang dengan token akun kedua.

## Skenario yang Disarankan

Ganti `[ ]` menjadi `[x]` dan tambahkan nama file screenshot setelah selesai.

### Alur normal

- [ ] Register akun bendahara: `screenshots/01-register.png`
- [ ] Login dan mendapat token: `screenshots/02-login.png`
- [ ] `GET /auth/me`: `screenshots/03-me.png`
- [ ] Buat kelas dan mendapat `kodeKelas`: `screenshots/04-buat-kelas.png`
- [ ] Akun kedua bergabung dengan kode kelas: `screenshots/05-join.png`
- [ ] Lihat daftar anggota: `screenshots/06-anggota.png`
- [ ] Buat iuran: `screenshots/07-buat-iuran.png`
- [ ] Catat pembayaran: `screenshots/08-pembayaran.png`
- [ ] Catat pengeluaran: `screenshots/09-pengeluaran.png`
- [ ] Lihat saldo: `screenshots/10-saldo.png`
- [ ] Lihat anggota yang belum bayar: `screenshots/11-belum-bayar.png`
- [ ] Ubah dan hapus data (PATCH, DELETE): `screenshots/12-update-delete.png`

### Validasi dan error

- [ ] Register dengan email tidak valid (400): `screenshots/20-validasi-email.png`
- [ ] Register dengan email yang sudah dipakai (409): `screenshots/21-email-duplikat.png`
- [ ] Login dengan password salah (401): `screenshots/22-login-salah.png`
- [ ] Akses endpoint tanpa token (401): `screenshots/23-tanpa-token.png`
- [ ] Buat iuran dengan nominal negatif (400): `screenshots/24-nominal-negatif.png`
- [ ] Kirim field tak dikenal (400): `screenshots/25-field-asing.png`
- [ ] Akses dengan ID yang tidak ada (404): `screenshots/26-tidak-ada.png`
- [ ] ID format salah (400): `screenshots/27-uuid-salah.png`

### Hak akses

- [ ] Anggota biasa mencoba membuat iuran (403): `screenshots/30-anggota-buat-iuran.png`
- [ ] Orang di luar kelas mencoba melihat saldo (403): `screenshots/31-bukan-anggota.png`
- [ ] Bendahara mencoba dikeluarkan dari kelas (400): `screenshots/32-keluarkan-bendahara.png`

## Catatan

Tuliskan temuan atau bug yang kamu dapat saat menguji, dan bagaimana kamu memperbaikinya. Catatan seperti ini menunjukkan kamu benar-benar memahami project.
