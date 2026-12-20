import "server-only";
import type { BarisKuis, BarisProgres } from "@/lib/program";
import type { Biodata, Profil } from "@/lib/pasien";

/*
 * Data contoh untuk melihat tampilan TANPA Supabase.
 * Hanya aktif saat `npm run dev` dan .env.local berisi FATICARE_DEMO=1.
 * Tidak pernah aktif di Vercel (production). Menyimpan data tidak berfungsi di mode ini.
 */
export function demoAktif() {
  return process.env.NODE_ENV === "development" && process.env.FATICARE_DEMO === "1";
}

function lalu(hari: number, jam = 9, menit = 0) {
  const d = new Date();
  d.setDate(d.getDate() - hari);
  d.setHours(jam, menit, 0, 0);
  return d.toISOString();
}

/** Tanggal mulai intervensi contoh: 8 hari lalu (minggu ke-2). */
export function demoMulai() {
  return lalu(8, 0, 0);
}

export function demoProfil(): Profil {
  return {
    id: "00000000-0000-0000-0000-000000000000",
    role: "pasien",
    nama: "Sari Wulandari",
    telepon: "6281234567890",
    username: null,
    dibuat: lalu(9),
    login_terakhir: lalu(0, 9, 41),
  };
}

export function demoBiodata(): Biodata {
  return {
    user_id: "00000000-0000-0000-0000-000000000000",
    diperbarui: lalu(8),
    nama: "Sari Wulandari",
    usia: "52 tahun",
    pejuang_sejak: "2024",
    jenis_kelamin: "Perempuan",
    alamat: "Jl. Melati No. 12, Sleman, Yogyakarta",
    jenis_kanker: "Kanker payudara",
    stadium: "Stadium II",
    siklus_kemoterapi: "Siklus ke-3",
    fatigue_pretest: 6,
    pernah_dapat_info: "Iya",
    sumber_info: ["Tenaga kesehatan"],
    sumber_lain: null,
  };
}

export function demoProgres(): BarisProgres[] {
  return [
    { modul: 1, status: "dibuka", waktu: lalu(6, 9, 30) },
    { modul: 1, status: "selesai", waktu: lalu(6, 10, 12) },
    { modul: 2, status: "dibuka", waktu: lalu(3, 9, 30) },
    { modul: 2, status: "selesai", waktu: lalu(3, 10, 12) },
    { modul: 3, status: "dibuka", waktu: lalu(0, 9, 30) },
  ];
}

export function demoKuis(): BarisKuis[] {
  const topik = [
    "Pengertian fatigue", "Membagi pekerjaan", "Menghemat energi", "Jalan kaki", "Menjaga kualitas tidur",
    "Makan bergizi", "Minum air", "Berbagi cerita", "Manfaat relaksasi napas", "Istirahat",
  ];
  return topik.map((t, i) => ({
    kuis: 1,
    soal: `Soal ${i + 1} · ${t}`,
    jawaban: "A",
    benar: i !== 4 && i !== 8,
    skor: null,
    waktu: lalu(7, 10, 15),
  }));
}

export function demoMood() {
  return [{ mood: "Cukup baik", waktu: lalu(0, 8, 0) }];
}
