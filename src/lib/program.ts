/* Isi program FatiCare: 3 modul + 3 kuis mingguan, dan perhitungan jadwal intervensi (WIB). */

export const MODUL = [
  { n: 1, judul: "Kenali Tubuh, Pahami Fatigue", menit: 10, href: "/modul-1" },
  { n: 2, judul: "Kelola Energi, Nikmati Hari", menit: 8, href: "/modul-2" },
  { n: 3, judul: "Bergerak Perlahan", menit: 10, href: "/modul-3" },
] as const;

export const KUIS = [
  { n: 1, jenis: "Pilihan ganda", jumlahSoal: 10, href: "/kuis-1" },
  { n: 2, jenis: "Tebak kata", jumlahSoal: 8, href: "/kuis-2" },
  { n: 3, jenis: "Menjodohkan", jumlahSoal: 10, href: "/kuis-3" },
] as const;

export const MOOD = ["Sangat buruk", "Kurang baik", "Biasa saja", "Cukup baik", "Sangat baik"] as const;
export type Mood = (typeof MOOD)[number];

export type StatusModul = "selesai" | "dibaca" | "belum";
export type BarisProgres = { modul: number; status: "dibuka" | "selesai"; waktu: string };
export type BarisKuis = {
  kuis: number;
  soal: string;
  jawaban: string;
  benar: boolean | null;
  skor: string | null;
  waktu: string;
};

export type NilaiKuis = {
  n: number;
  terbuka: boolean;
  ada: boolean;
  benar: number;
  nilai: number; // 0–100
  waktu: string | null; // jawaban pertama
  salah: string[]; // nomor soal yang salah (Kuis 1 & 2)
};

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export { HARI, BULAN, BULAN_PENDEK };

/** Tanggal kalender WIB (YYYY-MM-DD) dari sebuah waktu. */
export function tanggalWib(waktu: string | Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date(waktu));
}

/** Selisih hari kalender (WIB) antara dua waktu: a − b. */
export function selisihHari(a: string | Date, b: string | Date) {
  const ta = Date.parse(tanggalWib(a) + "T00:00:00Z");
  const tb = Date.parse(tanggalWib(b) + "T00:00:00Z");
  return Math.round((ta - tb) / 864e5);
}

/** Hari ke- dan minggu aktif intervensi (1–3) dihitung dari tanggal mulai. */
export function jadwal(mulai: string | Date, kini: string | Date = new Date()) {
  const hariKe = Math.max(1, selisihHari(kini, mulai) + 1);
  const mingguAktif = Math.min(3, Math.ceil(hariKe / 7));
  return { hariKe, mingguAktif };
}

/** Status tiap modul dari baris progres pasien. */
export function statusModul(progres: BarisProgres[]) {
  return MODUL.map((m) => {
    const selesai = progres.find((r) => r.modul === m.n && r.status === "selesai");
    const dibuka = progres.find((r) => r.modul === m.n && r.status === "dibuka");
    const status: StatusModul = selesai ? "selesai" : dibuka ? "dibaca" : "belum";
    return { ...m, status, waktu: selesai?.waktu ?? dibuka?.waktu ?? null };
  });
}

/** Nilai satu kuis. Jawaban terakhir tiap soal yang dihitung (sama seperti dashboard admin lama). */
export function nilaiKuis(baris: BarisKuis[], n: number, mingguAktif: number): NilaiKuis {
  const rows = baris.filter((r) => r.kuis === n).sort((a, b) => a.waktu.localeCompare(b.waktu));
  const terbuka = n <= mingguAktif;
  const kosong = { n, terbuka, ada: false, benar: 0, nilai: 0, waktu: null, salah: [] };
  if (!rows.length) return kosong;
  const jumlah = KUIS[n - 1].jumlahSoal;
  if (n === 3) {
    const akhir = rows[rows.length - 1];
    const benar = Number(String(akhir.skor ?? "").split("/")[0]) || 0;
    return { n, terbuka: true, ada: true, benar, nilai: Math.min(100, Math.round((benar / jumlah) * 100)), waktu: rows[0].waktu, salah: [] };
  }
  const perSoal = new Map<string, BarisKuis>();
  rows.forEach((r) => perSoal.set(r.soal, r));
  const semua = [...perSoal.entries()];
  const benar = semua.filter(([, r]) => r.benar === true).length;
  const salah = semua
    .filter(([, r]) => r.benar !== true)
    .map(([k]) => k.match(/Soal\s*(\d+)/)?.[1] ?? "?");
  return { n, terbuka: true, ada: true, benar, nilai: Math.min(100, Math.round((benar / jumlah) * 100)), waktu: rows[0].waktu, salah };
}

/** "Ibu Sari" / "Bapak Budi" / "Sari" sesuai jenis kelamin di biodata. */
export function sapaan(nama: string, jenisKelamin?: string | null) {
  const depan = nama.trim().split(/\s+/)[0] ?? "";
  const gelar = jenisKelamin === "Perempuan" ? "Ibu " : jenisKelamin === "Laki-laki" ? "Bapak " : "";
  return gelar + depan;
}

/** "Sabtu, 24 Oktober 2026" (WIB). */
export function formatHariTanggal(waktu: string | Date = new Date()) {
  const [y, m, d] = tanggalWib(waktu).split("-").map(Number);
  const hari = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${HARI[hari]}, ${d} ${BULAN[m - 1]} ${y}`;
}

/** "24 Okt" (WIB). */
export function formatTanggalPendek(waktu: string | Date) {
  const [, m, d] = tanggalWib(waktu).split("-").map(Number);
  return `${d} ${BULAN_PENDEK[m - 1]}`;
}

/** "09:41" (WIB). */
export function formatJam(waktu: string | Date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date(waktu))
    .replace(".", ":");
}
