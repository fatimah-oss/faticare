"use server";

import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { emailPasien, normalNama, normalTelepon } from "@/lib/akun";
import { demoAktif } from "@/lib/demo";

export type FormState = {
  error?: string;
  fields?: Record<string, string>;
};

/**
 * Pesan untuk kesalahan pemasangan (bukan kesalahan pasien), supaya penyebabnya langsung terlihat.
 * Kesalahan aslinya juga dicatat ke log server (Vercel → Logs).
 */
function pesanPemasangan(langkah: string, e: { message?: string; code?: string } | null | undefined) {
  console.error(`[daftar] ${langkah}:`, e);
  const teks = `${e?.code ?? ""} ${e?.message ?? ""}`;
  if (!process.env.SUPABASE_SECRET_KEY)
    return "Server belum lengkap: SUPABASE_SECRET_KEY belum diisi di Environment Variables Vercel (lalu Redeploy).";
  if (/invalid api key|unregistered api key|jwt|401|403/i.test(teks))
    return "Server belum lengkap: SUPABASE_SECRET_KEY di Vercel salah. Salin ulang kunci secret (sb_secret_…) dari Supabase, lalu Redeploy.";
  if (/42501|permission denied/i.test(teks))
    return "Database belum diberi hak akses: jalankan supabase/migrations/0002_hak_akses.sql di Supabase → SQL Editor.";
  if (/42P01|PGRST205|does not exist|schema cache/i.test(teks))
    return "Database belum disiapkan: jalankan supabase/migrations/0001_skema.sql di Supabase → SQL Editor.";
  return "Pendaftaran gagal. Coba lagi beberapa saat lagi.";
}

function baca(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

/** Masuk dengan nama lengkap ATAU nomor HP, plus kata sandi. */
export async function masuk(_prev: FormState, formData: FormData): Promise<FormState> {
  const kunci = normalNama(baca(formData, "nama"));
  const sandi = String(formData.get("sandi") ?? "");
  const fields = { nama: kunci };

  if (!kunci || !sandi) return { error: "Nama dan kata sandi wajib diisi.", fields };
  if (demoAktif()) redirect("/dashboard");

  // Isian berupa nomor HP → langsung. Isian berupa nama → cari nomor HP pemilik nama itu.
  let telepon: string | null = null;
  if (/^[\d\s+()-]{8,}$/.test(kunci)) {
    telepon = normalTelepon(kunci);
  } else {
    const { data } = await createAdminClient()
      .from("profiles")
      .select("telepon")
      .eq("role", "pasien")
      .ilike("nama", kunci.replace(/[%_\\]/g, "\\$&"))
      .maybeSingle<{ telepon: string | null }>();
    telepon = data?.telepon ?? null;
  }

  const supabase = await createClient();
  const { data, error } = telepon
    ? await supabase.auth.signInWithPassword({ email: emailPasien(telepon), password: sandi })
    : { data: null, error: true };
  if (error || !data?.user) return { error: "Nama atau kata sandi salah.", fields };

  await supabase.rpc("catat_login");
  redirect("/dashboard");
}

export async function daftar(_prev: FormState, formData: FormData): Promise<FormState> {
  const nama = normalNama(baca(formData, "nama"));
  const teleponAsli = baca(formData, "telepon");
  const telepon = normalTelepon(teleponAsli);
  const sandi = String(formData.get("sandi") ?? "");
  const konfirmasi = String(formData.get("konfirmasi_sandi") ?? "");
  const fields = { nama, telepon: teleponAsli };

  if (!nama || !teleponAsli || !sandi)
    return { error: "Nama, nomor HP, dan kata sandi (min. 6 karakter) wajib diisi.", fields };
  if (nama.length < 3) return { error: "Tulis nama lengkap Anda.", fields };
  if (!/^628\d{7,12}$/.test(telepon))
    return { error: "Nomor HP tidak valid. Contoh: 0812 3456 7890.", fields };
  if (sandi.length < 6) return { error: "Kata sandi minimal 6 karakter.", fields };
  // Tampilan Website tidak punya kolom konfirmasi.
  if (formData.has("konfirmasi_sandi") && sandi !== konfirmasi) return { error: "Konfirmasi kata sandi belum sama.", fields };
  if (demoAktif()) redirect("/dashboard");

  if (!process.env.SUPABASE_SECRET_KEY) return { error: pesanPemasangan("kunci", null), fields };
  const admin = createAdminClient();
  const { data: namaSama, error: gagalCek } = await admin
    .from("profiles")
    .select("id")
    .eq("role", "pasien")
    .ilike("nama", nama.replace(/[%_\\]/g, "\\$&"))
    .limit(1);
  if (gagalCek) return { error: pesanPemasangan("cek nama", gagalCek), fields };
  if (namaSama?.length)
    return {
      error: "Nama ini sudah terdaftar. Gunakan nama lengkap yang berbeda atau silakan masuk.",
      fields,
    };

  const { data: dibuat, error: gagal } = await admin.auth.admin.createUser({
    email: emailPasien(telepon),
    password: sandi,
    email_confirm: true,
    user_metadata: { nama },
  });
  if (gagal || !dibuat.user) {
    const sudahAda = gagal?.code === "email_exists" || /already/i.test(gagal?.message ?? "");
    return {
      error: sudahAda
        ? "Nomor HP ini sudah terdaftar. Silakan masuk."
        : pesanPemasangan("buat akun", gagal),
      fields,
    };
  }

  const { error: gagalProfil } = await admin
    .from("profiles")
    .insert({ id: dibuat.user.id, role: "pasien", nama, telepon });
  if (gagalProfil) {
    // Batalkan akun agar pasien bisa mencoba lagi dengan data yang sama.
    await admin.auth.admin.deleteUser(dibuat.user.id);
    return { error: pesanPemasangan("simpan profil", gagalProfil), fields };
  }

  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email: emailPasien(telepon), password: sandi });
  await supabase.rpc("catat_login");
  redirect("/dashboard");
}

export async function keluar() {
  if (!demoAktif()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/masuk");
}
