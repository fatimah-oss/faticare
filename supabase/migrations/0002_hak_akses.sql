-- FatiCare: hak akses tabel untuk Data API Supabase.
-- Jalankan sekali di Supabase → SQL Editor, SETELAH 0001_skema.sql.
--
-- Proyek Supabase baru tidak lagi otomatis memberi hak akses tabel di skema public
-- kepada peran Data API (anon, authenticated, service_role). Tanpa GRANT ini setiap
-- query galat "permission denied for table …" sehingga daftar/masuk gagal.
-- Siapa boleh melihat baris MANA tetap diatur oleh Row Level Security di 0001_skema.sql.

grant usage on schema public to authenticated, service_role;

-- Server (kunci rahasia): akses penuh, dipakai untuk daftar, cari nama saat masuk, dan buat admin.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function public.is_admin(), public.catat_login(), public.tanggal_mulai() to service_role;

-- Pengguna yang sudah masuk (pasien & admin). Pengunjung tanpa login (anon) tidak diberi akses apa pun.
grant select on public.profiles to authenticated;
grant select, insert, update on public.biodata to authenticated;
grant select, insert on public.mood, public.kuis_jawaban, public.login_log, public.progres_modul to authenticated;
grant select, insert, update, delete on public.pengaturan to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;
