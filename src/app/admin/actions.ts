"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { emailAdmin } from "@/lib/akun";
import { demoAktif } from "@/lib/demo";
import { getAdmin } from "@/lib/admin";
import type { FormState } from "@/app/(auth)/actions";

/** Masuk admin/peneliti dengan username + kata sandi. Akun admin dibuat lewat `npm run buat-admin`. */
export async function masukAdmin(_prev: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim();
  const sandi = String(formData.get("sandi") ?? "");
  const fields = { username };
  if (!username || !sandi) return { error: "Username dan kata sandi wajib diisi.", fields };
  if (demoAktif()) redirect("/admin");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailAdmin(username),
    password: sandi,
  });
  if (error || !data.user) return { error: "Username atau kata sandi salah.", fields };

  const { data: profil } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single<{ role: string }>();
  if (profil?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "Username atau kata sandi salah.", fields };
  }
  redirect("/admin");
}

export async function keluarAdmin() {
  if (!demoAktif()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/masuk");
}

/**
 * Pengaturan intervensi dari halaman Jadwal: tanggal_mulai (YYYY-MM-DD) dan sakelar notifikasi
 * (nilai "ya"/"tidak"). Kunci yang tidak dikenal diabaikan.
 */
export async function simpanPengaturan(
  isi: Record<string, string | boolean>,
): Promise<{ ok: true } | { ok: false; pesan: string }> {
  const { supabase, demo } = await getAdmin();
  if (demo) return { ok: true };
  const KUNCI = /^(tanggal_mulai|notif_[a-z_]+)$/;
  const baris = Object.entries(isi)
    .filter(([k]) => KUNCI.test(k))
    .map(([kunci, v]) => ({
      kunci,
      nilai: typeof v === "boolean" ? (v ? "ya" : "tidak") : String(v).trim().slice(0, 100),
    }));
  if (baris.some((b) => b.kunci === "tanggal_mulai" && b.nilai && !/^\d{4}-\d{2}-\d{2}$/.test(b.nilai)))
    return { ok: false, pesan: "Tanggal mulai tidak valid." };
  const { error } = await supabase!.from("pengaturan").upsert(baris, { onConflict: "kunci" });
  if (error) return { ok: false, pesan: "Pengaturan belum tersimpan. Coba lagi." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}
