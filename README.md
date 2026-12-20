# FatiCare

Pendamping digital untuk memahami dan mengelola rasa lelah (fatigue) selama kemoterapi:
3 modul belajar, 3 kuis mingguan, mood harian, biodata pasien, dan dashboard admin/peneliti.

Proyek ini adalah versi Next.js dari `faticare2` (HTML statis + Google Sheets/Apps Script).
Tampilan sama dengan desain Figma "Fati Care V2" (tata letak HP dan Website), tetapi kini memakai
**Next.js 16, Tailwind CSS 4, dan Supabase**, lalu di-deploy ke **Vercel**.

## Menjalankan di laptop

```powershell
npm install
npm run dev
```

Buka http://localhost:3000.

### Mode contoh (tanpa Supabase)

Untuk melihat semua halaman sebelum Supabase siap, isi `.env.local` dengan `FATICARE_DEMO=1` saja,
lalu jalankan `npm run dev`. Halaman pasien (mis. http://localhost:3000/dashboard) tampil dengan data
contoh "Sari Wulandari", dan http://localhost:3000/admin menampilkan dashboard admin dengan 5 pasien
contoh. Menyimpan data tidak berfungsi di mode ini, dan mode ini otomatis mati di Vercel (hanya aktif
saat `npm run dev`). Hapus baris itu setelah Supabase diatur.

## Menyiapkan Supabase

1. Buat proyek baru di https://supabase.com (region Singapore paling dekat).
2. Buka **SQL Editor**, lalu jalankan berurutan (tempel seluruh isinya, klik **Run**):
   - `supabase/migrations/0001_skema.sql` (tabel, RLS, fungsi)
   - `supabase/migrations/0002_hak_akses.sql` (hak akses tabel; tanpa ini daftar/masuk gagal dengan "permission denied")
3. Salin `.env.example` menjadi `.env.local`, lalu isi:
   - `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dari **Project Settings → API Keys**
   - `SUPABASE_SECRET_KEY` dari tempat yang sama (kunci rahasia, jangan dibagikan)
4. Hapus `FATICARE_DEMO=1` bila ada, lalu jalankan ulang `npm run dev`.

### Membuat akun admin/peneliti

Akun admin sengaja tidak bisa dibuat dari website, supaya pasien tidak bisa mendaftar sebagai admin.
Setelah `.env.local` terisi, jalankan (ganti username, nama, dan kata sandinya):

```powershell
npm run buat-admin -- admin "Admin FatiCare" KataSandiKuat123
```

Lalu masuk di http://localhost:3000/admin/masuk. Untuk admin kedua, ulangi dengan username lain.
Kalau username sudah ada, perintah ini mengganti kata sandinya (berguna kalau admin lupa kata sandi).

### Pasien lupa kata sandi

Buka Supabase → **Authentication → Users**, cari email `62…@pasien.faticare.app` (nomor HP pasien),
lalu pilih **Reset password**/ubah kata sandi, atau hapus pengguna itu agar pasien bisa mendaftar ulang
(semua datanya ikut terhapus).

## Deploy ke Vercel

1. Push proyek ini ke GitHub.
2. Di https://vercel.com: **Add New → Project**, pilih repositori ini.
3. Di **Environment Variables**, masukkan `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   dan `SUPABASE_SECRET_KEY` (jangan masukkan `FATICARE_DEMO`).
4. Klik **Deploy**. Setiap push berikutnya otomatis ter-deploy. Region fungsi diatur ke Singapura (`vercel.json`).

## Cara kerja akun

- **Pasien** mendaftar dengan nama lengkap + nomor HP + kata sandi, lalu masuk dengan nama lengkap
  (atau nomor HP) + kata sandi. Nama dan nomor HP tidak boleh sama dengan pasien lain.
- **Admin** masuk dengan username + kata sandi di `/admin/masuk`.
- Supabase Auth butuh email, jadi server membuat email bayangan yang tidak pernah dikirimi email:
  `<nomor HP>@pasien.faticare.app` untuk pasien dan `<username>@admin.faticare.app` untuk admin
  (lihat `src/lib/akun.ts`). Kata sandi disimpan ter-hash oleh Supabase.
- Sesuai desain ("Anda perlu masuk ulang setiap membuka aplikasi"), cookie sesi tidak punya masa
  berlaku, sehingga hilang saat browser ditutup (`src/lib/supabase/cookie.ts`).

## Jadwal intervensi

- Hari ke-1 = **tanggal mulai** yang diatur admin di halaman Jadwal. Bila belum diatur, dipakai
  tanggal pendaftaran pasien pertama (fungsi SQL `tanggal_mulai()`).
- Modul N dan Kuis N terbuka mulai minggu ke-N (hari ke-1, 8, 15).
- Nilai kuis memakai jawaban terakhir tiap soal. Kuis 1 dari 10 soal, Kuis 2 dari 8 kata,
  Kuis 3 dari 10 pasangan.
- **Notifikasi**: halaman Jadwal baru menyimpan pengaturannya. Belum ada pesan yang benar-benar dikirim
  ke HP pasien (WhatsApp/SMS/push); fitur itu perlu layanan tambahan.

## Dari Google Sheets ke Supabase

| Tab Sheet lama | Tabel Supabase |
| --- | --- |
| `Pasien`, `Admin` | `auth.users` + `public.profiles` (kolom `role`: pasien/admin) |
| `Biodata` | `public.biodata` |
| `Mood` | `public.mood` |
| `Kuis` | `public.kuis_jawaban` |
| `Login` | `public.login_log` |
| `Progres` | `public.progres_modul` |
| `Pengaturan` | `public.pengaturan` |

Semua tabel memakai Row Level Security: pasien hanya bisa membaca dan menambah datanya sendiri,
admin bisa membaca semua data. Data di Google Sheet lama tidak dipindahkan otomatis.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/app/page.tsx` | Selamat Datang |
| `src/app/(auth)` | Masuk, Daftar, dan aksi masuk/daftar/keluar |
| `src/app/(pasien)/dashboard` | Beranda |
| `src/app/(pasien)/belajar`, `modul-1..3` | Materi belajar |
| `src/app/(pasien)/kuis`, `kuis-1..3`, `kuis-hasil` | Kuis mingguan |
| `src/app/(pasien)/biodata`, `akun`, `bantuan` | Biodata, Akun, Bantuan |
| `src/app/(pasien)/actions.ts` | Simpan mood, progres modul, jawaban kuis, biodata |
| `src/app/admin` | Dashboard admin/peneliti |
| `src/lib/program.ts` | Daftar modul & kuis, jadwal intervensi, perhitungan nilai |
| `src/lib/pasien.ts`, `src/lib/admin.ts` | Pengambilan data dari Supabase |
| `src/lib/soal-kuis.ts` | Isi soal kuis |
| `src/lib/demo.ts`, `src/lib/demo-admin.ts` | Data mode contoh |
| `src/proxy.ts` | Menjaga halaman pasien/admin agar hanya bisa dibuka setelah masuk |
| `src/app/globals.css` | Token warna Figma dan gaya dasar |
| `public/img` | Ilustrasi dan ikon dari Figma |
| `supabase/migrations` | Struktur database dan aturan keamanan (RLS) |
| `scripts/buat-admin.mjs` | Membuat akun admin |
