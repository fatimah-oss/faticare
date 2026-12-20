import "server-only";

/*
 * Desain FatiCare: pasien mendaftar dengan nama lengkap + nomor HP + kata sandi, lalu masuk
 * dengan nama lengkap (atau nomor HP) + kata sandi. Admin masuk dengan username + kata sandi.
 * Supabase Auth butuh email, jadi server membuat "email bayangan" yang tidak pernah dikirimi email:
 *   pasien → <nomor HP>@<PATIENT_EMAIL_DOMAIN>   contoh 6281234567890@pasien.faticare.app
 *   admin  → <username>@<ADMIN_EMAIL_DOMAIN>     contoh admin@admin.faticare.app
 * Kata sandinya adalah kata sandi asli yang diketik pengguna (di-hash oleh Supabase).
 */

/** Nomor HP hanya angka, diawali 62 (0812… dan +62812… dianggap sama). */
export function normalTelepon(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d;
}

/** Nomor HP untuk ditampilkan: 6281234567890 → 081234567890. */
export function tampilTelepon(v: string | null | undefined) {
  if (!v) return "";
  return v.startsWith("62") ? "0" + v.slice(2) : v;
}

export function normalNama(v: string) {
  return v.trim().replace(/\s+/g, " ");
}

export function emailPasien(telepon: string) {
  const domain = process.env.PATIENT_EMAIL_DOMAIN || "pasien.faticare.app";
  return `${normalTelepon(telepon)}@${domain}`;
}

export function normalUsername(v: string) {
  return v.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
}

export function emailAdmin(username: string) {
  const domain = process.env.ADMIN_EMAIL_DOMAIN || "admin.faticare.app";
  return `${normalUsername(username)}@${domain}`;
}
