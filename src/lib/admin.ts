import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { demoAktif } from "@/lib/demo";
import { dataContohAdmin } from "@/lib/demo-admin";
import type { Biodata, Profil } from "@/lib/pasien";
import type { BarisKuis, BarisProgres } from "@/lib/program";

/** Admin yang sedang masuk. Belum masuk → /admin/masuk; pasien → /dashboard. */
export const getAdmin = cache(async () => {
  if (demoAktif()) {
    await connection();
    return { supabase: null, profil: { nama: "Admin FatiCare", username: "admin" }, demo: true as const };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/admin/masuk");
  const { data: profil } = await supabase
    .from("profiles")
    .select("nama, username, role")
    .eq("id", data.claims.sub)
    .single<{ nama: string; username: string | null; role: string }>();
  if (!profil) redirect("/admin/masuk");
  if (profil.role !== "admin") redirect("/dashboard");
  return { supabase, profil, demo: false as const };
});

/**
 * Data mentah semua pasien, bentuknya sama seperti balasan aksi `adminData` di Apps Script lama
 * (agar logika olah data dari faticare2/assets/js/admin.js bisa dipakai ulang).
 */
export type DataAdmin = {
  sekarang: string;
  pengaturan: Record<string, string>;
  pasien: (Pick<Profil, "id" | "nama" | "telepon" | "dibuat" | "login_terakhir">)[];
  biodata: Biodata[];
  mood: { user_id: string; waktu: string; mood: string }[];
  kuis: (BarisKuis & { user_id: string })[];
  progres: (BarisProgres & { user_id: string })[];
  login: { user_id: string; waktu: string }[];
};

/** Semua data untuk dashboard admin. RLS mengizinkan admin membaca semua baris. */
export const getDataAdmin = cache(async (): Promise<DataAdmin> => {
  const { supabase, demo } = await getAdmin();
  if (demo) return dataContohAdmin();

  // Supabase membatasi 1000 baris per permintaan; ambil bertahap agar data besar tetap lengkap.
  async function semua<T>(tabel: string, kolom: string, urut?: string): Promise<T[]> {
    const hasil: T[] = [];
    for (let dari = 0; ; dari += 1000) {
      let q = supabase!.from(tabel).select(kolom).range(dari, dari + 999);
      if (urut) q = q.order(urut);
      const { data, error } = await q;
      if (error) throw new Error(`Gagal membaca ${tabel}: ${error.message}`);
      hasil.push(...((data ?? []) as T[]));
      if (!data || data.length < 1000) break;
    }
    return hasil;
  }

  const [pengaturan, pasien, biodata, mood, kuis, progres, login] = await Promise.all([
    semua<{ kunci: string; nilai: string }>("pengaturan", "kunci, nilai"),
    supabase!
      .from("profiles")
      .select("id, nama, telepon, dibuat, login_terakhir")
      .eq("role", "pasien")
      .order("dibuat")
      .then((r) => (r.data ?? []) as DataAdmin["pasien"]),
    semua<Biodata>("biodata", "*"),
    semua<DataAdmin["mood"][number]>("mood", "user_id, waktu, mood", "waktu"),
    semua<DataAdmin["kuis"][number]>("kuis_jawaban", "user_id, kuis, soal, jawaban, benar, skor, waktu", "waktu"),
    semua<DataAdmin["progres"][number]>("progres_modul", "user_id, modul, status, waktu", "waktu"),
    semua<DataAdmin["login"][number]>("login_log", "user_id, waktu", "waktu"),
  ]);

  const ids = new Set(pasien.map((p) => p.id));
  return {
    sekarang: new Date().toISOString(),
    pengaturan: Object.fromEntries(pengaturan.map((r) => [r.kunci, r.nilai])),
    pasien,
    biodata: biodata.filter((b) => ids.has(b.user_id)),
    mood: mood.filter((r) => ids.has(r.user_id)),
    kuis: kuis.filter((r) => ids.has(r.user_id)),
    progres: progres.filter((r) => ids.has(r.user_id)),
    login: login.filter((r) => ids.has(r.user_id)),
  };
});
