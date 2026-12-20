-- FatiCare: struktur database (pengganti 8 tab Google Sheet "Faticare").
-- Jalankan sekali di Supabase → SQL Editor.
--
-- Tab Sheet lama   → tabel Supabase
--   Pasien, Admin  → auth.users (email bayangan + kata sandi) + public.profiles (role pasien/admin)
--   Biodata        → public.biodata
--   Mood           → public.mood
--   Kuis           → public.kuis_jawaban
--   Login          → public.login_log
--   Progres        → public.progres_modul
--   Pengaturan     → public.pengaturan

-- ---------- Profil (pasien & admin) ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'pasien' check (role in ('pasien', 'admin')),
  nama text not null,
  telepon text unique,            -- hanya pasien (angka saja, contoh 081234567890)
  username text unique,           -- hanya admin
  dibuat timestamptz not null default now(),
  login_terakhir timestamptz
);
create unique index profiles_nama_pasien_unik on public.profiles (lower(nama)) where role = 'pasien';

-- Apakah pengguna yang sedang masuk adalah admin/peneliti?
-- security definer agar tidak terjadi rekursi RLS saat dipakai di kebijakan tabel profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

-- ---------- Biodata (satu baris per pasien) ----------
create table public.biodata (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  diperbarui timestamptz not null default now(),
  nama text,
  usia text,
  pejuang_sejak text,
  jenis_kelamin text,
  alamat text,
  jenis_kanker text,
  stadium text,
  siklus_kemoterapi text,
  fatigue_pretest numeric(4, 2) check (fatigue_pretest between 0 and 10),
  pernah_dapat_info text,
  sumber_info text[] not null default '{}',
  sumber_lain text
);

-- ---------- Mood harian ----------
create table public.mood (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  waktu timestamptz not null default now(),
  mood text not null check (mood in ('Sangat buruk', 'Kurang baik', 'Biasa saja', 'Cukup baik', 'Sangat baik'))
);
create index mood_user_waktu on public.mood (user_id, waktu desc);

-- ---------- Jawaban kuis ----------
-- Kuis 1: satu baris per jawaban (soal "Soal N · topik").
-- Kuis 2: satu baris per tebakan kata.
-- Kuis 3: satu baris berisi skor menjodohkan (skor "7/10").
-- Nilai dihitung dari jawaban TERAKHIR tiap soal.
create table public.kuis_jawaban (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  waktu timestamptz not null default now(),
  kuis smallint not null check (kuis between 1 and 3),
  soal text not null default '',
  jawaban text not null default '',
  benar boolean,
  skor text
);
create index kuis_user_waktu on public.kuis_jawaban (user_id, kuis, waktu);

-- ---------- Riwayat masuk ----------
create table public.login_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  waktu timestamptz not null default now()
);
create index login_user_waktu on public.login_log (user_id, waktu desc);

-- ---------- Progres modul (dicatat sekali per modul & status) ----------
create table public.progres_modul (
  user_id uuid not null references public.profiles (id) on delete cascade,
  modul smallint not null check (modul between 1 and 3),
  status text not null check (status in ('dibuka', 'selesai')),
  waktu timestamptz not null default now(),
  primary key (user_id, modul, status)
);

-- ---------- Pengaturan intervensi (tanggal mulai, notifikasi) ----------
create table public.pengaturan (
  kunci text primary key,
  nilai text not null default ''
);

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.biodata enable row level security;
alter table public.mood enable row level security;
alter table public.kuis_jawaban enable row level security;
alter table public.login_log enable row level security;
alter table public.progres_modul enable row level security;
alter table public.pengaturan enable row level security;

-- Profil: pengguna membaca profilnya sendiri; admin membaca semua.
-- Profil dibuat dan role diubah hanya oleh server (kunci rahasia), bukan dari browser.
create policy "profil sendiri atau admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));

-- Biodata: pasien membaca & menulis miliknya; admin membaca semua.
create policy "biodata baca" on public.biodata
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "biodata tambah" on public.biodata
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "biodata ubah" on public.biodata
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Mood, kuis, login, progres: pasien membaca & menambah miliknya; admin membaca semua.
create policy "mood baca" on public.mood
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "mood tambah" on public.mood
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "kuis baca" on public.kuis_jawaban
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "kuis tambah" on public.kuis_jawaban
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "login baca" on public.login_log
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "login tambah" on public.login_log
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "progres baca" on public.progres_modul
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "progres tambah" on public.progres_modul
  for insert to authenticated with check (user_id = (select auth.uid()));

-- Pengaturan: semua pengguna yang masuk boleh membaca (pasien butuh tanggal mulai
-- untuk tahu modul/kuis mana yang sudah dibuka); hanya admin yang boleh mengubah.
create policy "pengaturan baca" on public.pengaturan
  for select to authenticated using (true);
create policy "pengaturan tulis admin" on public.pengaturan
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Pasien memperbarui waktu login terakhirnya lewat fungsi ini (kolom lain tidak bisa diubah).
create or replace function public.catat_login()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set login_terakhir = now() where id = (select auth.uid());
  insert into public.login_log (user_id) select (select auth.uid()) where (select auth.uid()) is not null;
$$;
revoke execute on function public.catat_login() from public, anon;
grant execute on function public.catat_login() to authenticated;

-- Tanggal mulai intervensi (hari ke-1). Diatur admin di halaman Jadwal; bila belum diatur,
-- dipakai tanggal pendaftaran pasien pertama. Modul N dan Kuis N terbuka mulai minggu ke-N.
create or replace function public.tanggal_mulai()
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select nullif(nilai, '')::timestamptz from public.pengaturan where kunci = 'tanggal_mulai'),
    (select min(dibuat) from public.profiles where role = 'pasien'),
    now()
  );
$$;
revoke execute on function public.tanggal_mulai() from public, anon;
grant execute on function public.tanggal_mulai() to authenticated;
