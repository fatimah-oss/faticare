// Membuat (atau mengganti kata sandi) akun admin/peneliti FatiCare.
// Akun admin sengaja tidak bisa dibuat dari website, supaya pasien tidak bisa mendaftar sebagai admin.
//
// Pemakaian (di folder proyek, setelah .env.local diisi):
//   npm run buat-admin -- <username> "<Nama Admin>" <kata-sandi>
// Contoh:
//   npm run buat-admin -- admin "Admin FatiCare" RahasiaKuat123
//
// Kalau username sudah ada, kata sandinya diganti (berguna kalau admin lupa kata sandi).

import { createClient } from "@supabase/supabase-js";

const [username, nama, sandi] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;

if (!url || !secret) {
  console.error("NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY belum diisi di .env.local.");
  process.exit(1);
}
if (!username || !nama || !sandi) {
  console.error('Pemakaian: npm run buat-admin -- <username> "<Nama Admin>" <kata-sandi>');
  process.exit(1);
}
if (sandi.length < 8) {
  console.error("Kata sandi admin minimal 8 karakter.");
  process.exit(1);
}

const u = username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
const email = `${u}@${process.env.ADMIN_EMAIL_DOMAIN || "admin.faticare.app"}`;
const supabase = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

// Cari akun login admin lewat emailnya (bukan lewat profil): admin masuk dengan <username>@<ADMIN_EMAIL_DOMAIN>.
let id;
for (let page = 1; !id; page++) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) throw error;
  id = data.users.find((x) => x.email?.toLowerCase() === email)?.id;
  if (data.users.length < 1000) break;
}

// Username sudah dipakai profil lain (mis. akun pasien yang role-nya diubah manual di Supabase)?
const { data: lain } = await supabase.from("profiles").select("id, nama, role").eq("username", u).maybeSingle();
if (lain && lain.id !== id) {
  console.error(
    `Username "${u}" sudah dipakai profil "${lain.nama}" (role ${lain.role}) yang bukan akun login admin.\n` +
      "Kosongkan kolom username profil itu di Supabase (Table Editor → profiles), lalu jalankan perintah ini lagi.",
  );
  process.exit(1);
}

if (id) {
  const { error } = await supabase.auth.admin.updateUserById(id, { password: sandi });
  if (error) throw error;
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: sandi,
    email_confirm: true,
    user_metadata: { nama },
  });
  if (error) throw error;
  id = data.user.id;
}

const { error } = await supabase
  .from("profiles")
  .upsert({ id, role: "admin", nama, username: u }, { onConflict: "id" });
if (error) throw error;

console.log(`Akun admin "${u}" siap dipakai. Masuk di /admin/masuk.`);
