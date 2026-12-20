import "server-only";
import type { DataAdmin } from "@/lib/admin";
import type { Biodata } from "@/lib/pasien";
import {
  BULAN,
  BULAN_PENDEK,
  formatJam,
  formatTanggalPendek,
  jadwal,
  KUIS,
  MODUL,
  nilaiKuis,
  selisihHari,
  statusModul,
  tanggalWib,
  type BarisKuis,
  type NilaiKuis,
  type StatusModul,
} from "@/lib/program";
import { tampilTelepon } from "@/lib/akun";

/*
 * Olah data mentah dashboard admin (dipindahkan dari olah()/nilaiKuis() di faticare2/assets/js/admin.js).
 * Semua perhitungan hari memakai kalender WIB (lihat lib/program.ts).
 */

export const HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** Notifikasi otomatis: [kunci, judul, keterangan, bawaan]. */
export const NOTIF = [
  ["notif_kuis_akhir", "Pengingat kuis akhir minggu", "Ke pasien · hari ke-7, 14, 21 · pukul 08.00", true],
  ["notif_modul_baru", "Modul baru terbuka", "Ke pasien · saat modul minggu berikutnya dibuka", true],
  ["notif_mood", "Pengingat isi mood harian", "Ke pasien · setiap hari pukul 19.00", true],
  ["notif_tidak_login", "Pasien tidak login 3 hari", "Ke admin/peneliti · otomatis", true],
  ["notif_kuis_belum", "Pengingat kuis belum dikerjakan", "Ke pasien · 2 hari setelah kuis dibuka", false],
] as const;
export type KunciNotif = (typeof NOTIF)[number][0];

// ---------- Util tanggal (WIB) ----------

/** "YYYY-MM-DD" ditambah n hari kalender. */
export function tambahHari(tanggal: string, n: number) {
  const [y, m, d] = tanggal.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Waktu ISO untuk tanggal kalender WIB + jam:menit WIB. */
export function waktuWib(tanggal: string, jam = 0, menit = 0) {
  const hh = String(jam).padStart(2, "0");
  const mm = String(menit).padStart(2, "0");
  return new Date(`${tanggal}T${hh}:${mm}:00+07:00`).toISOString();
}

/** Indeks hari (0 = Minggu) dari tanggal "YYYY-MM-DD". */
export function hariDalamMinggu(tanggal: string) {
  const [y, m, d] = tanggal.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** "09.41" (WIB). */
export function jamTitik(waktu: string | Date) {
  return formatJam(waktu).replace(":", ".");
}

/** "20/12/2026, 09.41.00" (WIB), sama seperti toLocaleString('id-ID') di admin.js lama. */
export function waktuLengkap(waktu: string | Date | null | undefined) {
  if (!waktu) return "";
  return new Date(waktu).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
}

/** "12 Desember 2026". */
export function tanggalPanjang(tanggal: string) {
  const [y, m, d] = tanggal.split("-").map(Number);
  return `${d} ${BULAN[m - 1]} ${y}`;
}

/** "12–18 Des" atau "28 Des – 3 Jan". */
export function rentang(a: string, b: string) {
  const [, ma, da] = a.split("-").map(Number);
  const [, mb, db] = b.split("-").map(Number);
  return ma === mb ? `${da}–${db} ${BULAN_PENDEK[mb - 1]}` : `${formatTanggalPendek(a)} – ${formatTanggalPendek(b)}`;
}

export function relatif(waktu: string | null, kini: string) {
  if (!waktu) return "–";
  const n = selisihHari(kini, waktu);
  if (n <= 0) return "Hari ini " + formatJam(waktu);
  if (n === 1) return "Kemarin " + formatJam(waktu);
  if (n < 7) return n + " hari lalu";
  return formatTanggalPendek(waktu);
}

export function relatifLog(waktu: string, kini: string) {
  const n = selisihHari(kini, waktu);
  if (n <= 0) return "Hari ini · " + formatJam(waktu);
  if (n === 1) return "Kemarin · " + formatJam(waktu);
  return formatTanggalPendek(waktu) + " · " + formatJam(waktu);
}

export function angka(v: number, digit = 0) {
  return v.toFixed(digit).replace(".", ",");
}

function tanpaAwalan(v: string | null | undefined, awalan: string) {
  return String(v ?? "").replace(new RegExp("^" + awalan + "\\s*", "i"), "");
}
function nomor(v: string | null | undefined) {
  return String(v ?? "").match(/(\d+)/)?.[1] ?? "";
}
export function kategoriFatigue(v: number) {
  return v <= 3 ? "Ringan" : v <= 6 ? "Sedang" : "Berat";
}

// ---------- Olah ----------

export type KuisAdmin = NilaiKuis & {
  /** Jawaban terakhir tiap soal: benar/tidak (hanya Kuis 1 & 2). */
  perSoal: Record<string, boolean>;
};

export type ModulAdmin = { modul: number; status: StatusModul; waktu: string | null };

export type PasienAdmin = {
  id: string;
  nama: string;
  telepon: string;
  bio: Biodata | null;
  usia: string;
  siklus: string;
  kanker: string;
  kankerLengkap: string;
  stadium: string;
  fatigue: number | null;
  info: string;
  /** Waktu login, urut lama → baru. */
  login: string[];
  loginTerakhir: string | null;
  /** Hari sejak login terakhir (99 = belum pernah login). */
  tidakLogin: number;
  modul: ModulAdmin[];
  jumlahSelesai: number;
  modulSekarang: number | null;
  mood: { waktu: string; mood: string }[];
  moodTerakhir: string;
  kuis: KuisAdmin[];
};

export type OlahAdmin = {
  kini: string;
  /** Tanggal mulai intervensi "YYYY-MM-DD" (WIB). */
  mulai: string;
  hariKe: number;
  mingguAktif: number;
  pengaturan: Record<string, string>;
  pasien: PasienAdmin[];
  raw: DataAdmin;
};

/** Tanggal mulai dari pengaturan ("YYYY-MM-DD" atau waktu ISO) → "YYYY-MM-DD" WIB. */
function tanggalMulai(v: string | undefined) {
  if (!v) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const t = Date.parse(v);
  return isNaN(t) ? null : tanggalWib(new Date(t));
}

const urutWaktu = (a: { waktu: string }, b: { waktu: string }) => Date.parse(a.waktu) - Date.parse(b.waktu);

/** Jawaban terakhir tiap soal (benar/tidak) untuk satu kuis. */
function perSoal(baris: BarisKuis[], n: number) {
  const hasil: Record<string, boolean> = {};
  if (n === 3) return hasil;
  baris
    .filter((r) => r.kuis === n)
    .sort(urutWaktu)
    .forEach((r) => (hasil[r.soal] = r.benar === true));
  return hasil;
}

export function olah(raw: DataAdmin): OlahAdmin {
  const kini = raw.sekarang;
  const bio = new Map(raw.biodata.map((b) => [b.user_id, b]));
  const awalDaftar = raw.pasien
    .map((p) => p.dibuat)
    .filter(Boolean)
    .sort((a, b) => Date.parse(a) - Date.parse(b))[0];
  const mulai = tanggalMulai(raw.pengaturan.tanggal_mulai) ?? tanggalWib(awalDaftar ?? kini);
  const { hariKe, mingguAktif } = jadwal(mulai, kini);

  const milik = <T extends { user_id: string }>(daftar: T[], id: string) => daftar.filter((r) => r.user_id === id);

  const pasien = raw.pasien.map((p): PasienAdmin => {
    const b = bio.get(p.id) ?? null;
    const login = milik(raw.login, p.id).sort(urutWaktu).map((r) => r.waktu);
    const loginTerakhir = p.login_terakhir || login[login.length - 1] || null;
    const modul = statusModul(milik(raw.progres, p.id)).map((m) => ({ modul: m.n, status: m.status, waktu: m.waktu }));
    const jumlahSelesai = modul.filter((m) => m.status === "selesai").length;
    const mood = milik(raw.mood, p.id)
      .sort(urutWaktu)
      .map((m) => ({ waktu: m.waktu, mood: m.mood }));
    const barisKuis = milik(raw.kuis, p.id);
    const kuis = KUIS.map((q) => ({ ...nilaiKuis(barisKuis, q.n, mingguAktif), perSoal: perSoal(barisKuis, q.n) }));
    const sumber = b?.sumber_info?.length ? b.sumber_info.join(", ") : "";
    return {
      id: p.id,
      nama: b?.nama || p.nama,
      telepon: tampilTelepon(p.telepon),
      bio: b,
      usia: nomor(b?.usia),
      siklus: nomor(b?.siklus_kemoterapi),
      kanker: tanpaAwalan(b?.jenis_kanker, "Kanker"),
      kankerLengkap: b?.jenis_kanker ?? "",
      stadium: tanpaAwalan(b?.stadium, "Stadium"),
      fatigue: b?.fatigue_pretest ?? null,
      info: b?.pernah_dapat_info
        ? b.pernah_dapat_info === "Iya" && sumber
          ? "Iya · " + sumber
          : b.pernah_dapat_info
        : "–",
      login,
      loginTerakhir,
      tidakLogin: loginTerakhir ? selisihHari(kini, loginTerakhir) : 99,
      modul,
      jumlahSelesai,
      modulSekarang: jumlahSelesai >= 3 ? null : (modul.find((m) => m.status !== "selesai")?.modul ?? null),
      mood,
      moodTerakhir: mood.length ? mood[mood.length - 1].mood : "",
      kuis,
    };
  });

  return { kini, mulai, hariKe, mingguAktif, pengaturan: raw.pengaturan, pasien, raw };
}

// ---------- Teks bersama ----------

export function teksProgres(p: PasienAdmin) {
  return `${p.jumlahSelesai}/3 · ${p.modulSekarang ? "Modul " + p.modulSekarang : "Selesai"}`;
}

/** Nilai kuis untuk file Excel: angka, "Belum", atau "Terkunci". */
export function teksKuisCsv(k: NilaiKuis) {
  return k.ada ? k.nilai : k.terbuka ? "Belum" : "Terkunci";
}

export const LABEL_MODUL: Record<StatusModul, string> = {
  selesai: "Selesai",
  dibaca: "Sedang dibaca",
  belum: "Belum dibuka",
};

export { MODUL, KUIS };
