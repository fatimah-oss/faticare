"use server";

import { revalidatePath } from "next/cache";
import { getPasien } from "@/lib/pasien";
import { MOOD } from "@/lib/program";

/* Aksi server area pasien. Semua menulis atas nama pasien yang masuk (RLS membatasi ke datanya sendiri).
   Di mode contoh (FATICARE_DEMO=1) aksi berhasil tanpa menyimpan apa pun. */

export type Hasil = { ok: true } | { ok: false; pesan: string };

const GAGAL = "Gagal menyimpan. Periksa koneksi internet Anda lalu coba lagi.";

function teks(v: unknown, maks = 500) {
  return v === undefined || v === null ? "" : String(v).trim().slice(0, maks);
}

/** Mood hari ini (Beranda). */
export async function simpanMood(mood: string): Promise<Hasil> {
  if (!(MOOD as readonly string[]).includes(mood)) return { ok: false, pesan: "Mood tidak dikenal." };
  const { supabase, profil, demo } = await getPasien();
  if (demo) return { ok: true };
  const { error } = await supabase.from("mood").insert({ user_id: profil.id, mood });
  if (error) return { ok: false, pesan: "Mood belum tersimpan." };
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Progres modul: "dibuka" saat halaman materi dibuka, "selesai" saat materi tuntas. Dicatat sekali saja. */
export async function catatModul(modul: number, status: "dibuka" | "selesai"): Promise<Hasil> {
  if (![1, 2, 3].includes(modul) || !["dibuka", "selesai"].includes(status))
    return { ok: false, pesan: "Modul tidak dikenal." };
  const { supabase, profil, demo } = await getPasien();
  if (demo) return { ok: true };
  const { error } = await supabase
    .from("progres_modul")
    .upsert({ user_id: profil.id, modul, status }, { onConflict: "user_id,modul,status", ignoreDuplicates: true });
  if (error) return { ok: false, pesan: GAGAL };
  if (status === "selesai") {
    revalidatePath("/belajar");
    revalidatePath("/dashboard");
  }
  return { ok: true };
}

export type JawabanKuis = {
  kuis: 1 | 2 | 3;
  /** Contoh: "Soal 3 · Menghemat energi". Kuis 3: "Kolom A ke Kolom B". */
  soal: string;
  jawaban: string;
  benar?: boolean | null;
  /** Kuis 3: "7/10". */
  skor?: string | null;
};

/** Satu jawaban kuis. Nilai dihitung dari jawaban terakhir tiap soal. */
export async function simpanKuis(j: JawabanKuis): Promise<Hasil> {
  if (![1, 2, 3].includes(j.kuis)) return { ok: false, pesan: "Kuis tidak dikenal." };
  const { supabase, profil, demo } = await getPasien();
  if (demo) return { ok: true };
  const { error } = await supabase.from("kuis_jawaban").insert({
    user_id: profil.id,
    kuis: j.kuis,
    soal: teks(j.soal, 200),
    jawaban: teks(j.jawaban, 500),
    benar: typeof j.benar === "boolean" ? j.benar : null,
    skor: j.skor == null ? null : teks(j.skor, 20),
  });
  if (error) return { ok: false, pesan: GAGAL };
  revalidatePath("/kuis");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Biodata dari halaman Biodata (HP) dan dialog biodata (desktop). Nama kolom form sama seperti faticare2. */
export async function simpanBiodata(formData: FormData): Promise<Hasil> {
  const { supabase, profil, demo } = await getPasien();
  if (demo) return { ok: true };
  const f = (k: string) => teks(formData.get(k), 300) || null;
  const fatigueMentah = teks(formData.get("fatigue"));
  const fatigue = fatigueMentah === "" || isNaN(Number(fatigueMentah)) ? null : Math.max(0, Math.min(10, Number(fatigueMentah)));
  const sumber = formData.getAll("sumber").map((v) => teks(v, 60)).filter(Boolean);

  const { error } = await supabase.from("biodata").upsert({
    user_id: profil.id,
    diperbarui: new Date().toISOString(),
    nama: f("nama") ?? profil.nama,
    usia: f("usia"),
    pejuang_sejak: f("sejak"),
    jenis_kelamin: f("kelamin"),
    alamat: f("alamat"),
    jenis_kanker: f("kanker"),
    stadium: f("stadium"),
    siklus_kemoterapi: f("siklus"),
    fatigue_pretest: fatigue,
    pernah_dapat_info: f("pernah_info"),
    sumber_info: sumber,
    sumber_lain: f("sumber_lain"),
  });
  if (error) return { ok: false, pesan: "Biodata belum tersimpan. " + GAGAL };
  revalidatePath("/", "layout");
  return { ok: true };
}
