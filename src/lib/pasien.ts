import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import * as demo from "@/lib/demo";
import {
  jadwal,
  KUIS,
  nilaiKuis,
  statusModul,
  tanggalWib,
  type BarisKuis,
  type BarisProgres,
} from "@/lib/program";

export type Profil = {
  id: string;
  role: "pasien" | "admin";
  nama: string;
  telepon: string | null;
  username: string | null;
  dibuat: string;
  login_terakhir: string | null;
};

export type Biodata = {
  user_id: string;
  diperbarui: string;
  nama: string | null;
  usia: string | null;
  pejuang_sejak: string | null;
  jenis_kelamin: string | null;
  alamat: string | null;
  jenis_kanker: string | null;
  stadium: string | null;
  siklus_kemoterapi: string | null;
  fatigue_pretest: number | null;
  pernah_dapat_info: string | null;
  sumber_info: string[];
  sumber_lain: string | null;
};

/**
 * Pasien yang sedang masuk, beserta biodatanya. Di-cache per permintaan.
 * Belum masuk → /masuk. Admin yang membuka halaman pasien → /admin.
 * `demo` true berarti mode contoh (tanpa Supabase): `supabase` tidak boleh dipakai.
 */
export const getPasien = cache(async () => {
  if (demo.demoAktif()) {
    await connection();
    return {
      supabase: null as unknown as SupabaseClient,
      profil: demo.demoProfil(),
      biodata: demo.demoBiodata() as Biodata | null,
      demo: true,
    };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/masuk");
  const id = data.claims.sub;

  const [{ data: profil }, { data: biodata }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, role, nama, telepon, username, dibuat, login_terakhir")
      .eq("id", id)
      .single<Profil>(),
    supabase.from("biodata").select("*").eq("user_id", id).maybeSingle<Biodata>(),
  ]);
  if (!profil) redirect("/masuk");
  if (profil.role === "admin") redirect("/admin");
  return { supabase, profil, biodata: biodata ?? null, demo: false };
});

/**
 * Ringkasan program pasien: jadwal intervensi, status modul, nilai kuis, dan mood hari ini.
 * Dipakai Beranda, Belajar, Kuis, dan halaman modul/kuis untuk menentukan yang terbuka/terkunci.
 */
export const getProgram = cache(async () => {
  const { supabase, profil, demo: modeContoh } = await getPasien();

  let mulai: string;
  let progres: BarisProgres[];
  let kuis: BarisKuis[];
  let mood: { mood: string; waktu: string }[];

  if (modeContoh) {
    mulai = demo.demoMulai();
    progres = demo.demoProgres();
    kuis = demo.demoKuis();
    mood = demo.demoMood();
  } else {
    const [m, p, k, md] = await Promise.all([
      supabase.rpc("tanggal_mulai"),
      supabase.from("progres_modul").select("modul, status, waktu").eq("user_id", profil.id),
      supabase
        .from("kuis_jawaban")
        .select("kuis, soal, jawaban, benar, skor, waktu")
        .eq("user_id", profil.id)
        .order("waktu"),
      supabase
        .from("mood")
        .select("mood, waktu")
        .eq("user_id", profil.id)
        .order("waktu", { ascending: false })
        .limit(1),
    ]);
    mulai = (m.data as string | null) ?? profil.dibuat;
    progres = (p.data ?? []) as BarisProgres[];
    kuis = (k.data ?? []) as BarisKuis[];
    mood = (md.data ?? []) as { mood: string; waktu: string }[];
  }

  const { hariKe, mingguAktif } = jadwal(mulai);
  const modul = statusModul(progres).map((m) => ({ ...m, terbuka: m.n <= mingguAktif }));
  const nilai = KUIS.map((q) => ({ ...q, ...nilaiKuis(kuis, q.n, mingguAktif) }));
  const moodHariIni =
    mood[0] && tanggalWib(mood[0].waktu) === tanggalWib() ? mood[0].mood : null;
  const jumlahSelesai = modul.filter((m) => m.status === "selesai").length;
  // Modul berikutnya untuk tombol "Lanjut modul N": modul pertama yang belum selesai.
  const modulBerikut = modul.find((m) => m.status !== "selesai") ?? null;
  // Kuis minggu ini (kuis terbuka terakhir).
  const kuisMingguIni = nilai[mingguAktif - 1];

  return {
    mulai,
    hariKe,
    mingguAktif,
    modul,
    jumlahSelesai,
    modulBerikut,
    kuis: nilai,
    kuisMingguIni,
    jawabanKuis: kuis,
    moodHariIni,
  };
});
