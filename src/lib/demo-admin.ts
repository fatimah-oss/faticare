import "server-only";
import type { DataAdmin } from "@/lib/admin";
import { tanggalWib } from "@/lib/program";
import { tambahHari, waktuWib } from "@/lib/olah-admin";

/*
 * Data contoh dashboard admin (5 pasien, sesuai desain Figma), terjemahan dataContoh() di
 * faticare2/assets/js/admin.js. Hanya dipakai saat mode contoh aktif (lihat lib/demo.ts).
 */
export function dataContohAdmin(): DataAdmin {
  const kini = new Date();
  const hariIni = tanggalWib(kini);
  const lalu = (hari: number, jam: number, menit: number) => waktuWib(tambahHari(hariIni, -hari), jam, menit);

  // [nama, usia, jenis kelamin, jenis kanker, stadium, siklus, fatigue, pernah info, sumber info,
  //  login terakhir, modul selesai, mood hari ini, [ada Kuis 1, nilai Kuis 2], pejuang sejak]
  const P: [string, string, string, string, string, string, number, string, string, string, number, string, [number | null, number], number][] = [
    ["Sari Wulandari", "52 tahun", "Perempuan", "Kanker payudara", "Stadium II", "Siklus ke-3", 6, "Iya", "Tenaga kesehatan", lalu(0, 9, 41), 2, "Cukup baik", [8, 0], 2024],
    ["Budi Santoso", "58 tahun", "Laki-laki", "Kanker kolorektal", "Stadium III", "Siklus ke-2", 7, "Iya", "Sosial media", lalu(0, 9, 58), 3, "Sangat baik", [9, 7.5], 2023],
    ["Rina Astuti", "47 tahun", "Perempuan", "Kanker limfoma", "Stadium II", "Siklus ke-4", 5, "Tidak", "", lalu(0, 8, 12), 2, "Biasa saja", [7, 8], 2025],
    ["Dewi Lestari", "44 tahun", "Perempuan", "Kanker payudara", "Stadium I", "Siklus ke-1", 8, "Iya", "Keluarga", lalu(1, 19, 20), 1, "Kurang baik", [6, 0], 2026],
    ["Agus Prasetyo", "61 tahun", "Laki-laki", "Kanker nasofaring", "Stadium III", "Siklus ke-3", 7, "Tidak", "", lalu(3, 7, 10), 0, "", [null, 0], 2022],
  ];
  const salahK1 = [[5, 9], [5], [2, 5, 9], [3, 5, 8, 9], []];
  const moodHarian = ["Biasa saja", "Kurang baik", "Biasa saja", "Cukup baik", "Cukup baik", "Sangat baik", "Cukup baik"];
  const topik = [
    "Pengertian fatigue", "Membagi pekerjaan", "Menghemat energi", "Jalan kaki", "Menjaga kualitas tidur",
    "Makan bergizi", "Minum air", "Berbagi cerita", "Manfaat relaksasi napas", "Istirahat",
  ];

  const raw: DataAdmin = {
    sekarang: kini.toISOString(),
    pengaturan: { tanggal_mulai: tambahHari(hariIni, -8), notif_kuis_belum: "tidak" },
    pasien: [],
    biodata: [],
    mood: [],
    kuis: [],
    progres: [],
    login: [],
  };

  P.forEach((p, i) => {
    const id = `00000000-0000-4000-8000-00000000000${i + 1}`;
    raw.pasien.push({ id, nama: p[0], telepon: "628123456789" + i, dibuat: lalu(9, 8, 0), login_terakhir: p[9] });
    raw.biodata.push({
      user_id: id,
      diperbarui: lalu(9, 8, 30),
      nama: p[0],
      usia: p[1],
      jenis_kelamin: p[2],
      jenis_kanker: p[3],
      stadium: p[4],
      siklus_kemoterapi: p[5],
      fatigue_pretest: p[6],
      pernah_dapat_info: p[7],
      sumber_info: p[8] ? [p[8]] : [],
      sumber_lain: null,
      pejuang_sejak: String(p[13]),
      alamat: i === 0 ? "Jl. Melati No. 12, Sleman, Yogyakarta" : "Yogyakarta",
    });
    for (const [h, j, m] of [[1, 20, 30], [6, 8, 15], [7, 19, 2]]) {
      raw.login.push({ user_id: id, waktu: lalu(h + (i % 2), j, m) });
    }
    raw.login.push({ user_id: id, waktu: p[9] });
    for (let m = 1; m <= 3; m++) {
      if (m <= p[10]) raw.progres.push({ user_id: id, modul: m, status: "selesai", waktu: lalu(9 - m * 3, 10, 12) });
      if (m <= p[10] + 1) raw.progres.push({ user_id: id, modul: m, status: "dibuka", waktu: lalu(9 - m * 3, 9, 30) });
    }
    if (p[11]) {
      moodHarian.forEach((md, h) => raw.mood.push({ user_id: id, waktu: lalu(6 - h, 19, 0), mood: h === 6 ? p[11] : md }));
    }
    if (p[12][0] !== null) {
      topik.forEach((t, s) =>
        raw.kuis.push({
          user_id: id,
          kuis: 1,
          soal: `Soal ${s + 1} · ${t}`,
          jawaban: "A",
          benar: !salahK1[i].includes(s + 1),
          skor: null,
          waktu: lalu(7 - (i > 2 ? 1 : 0), 10, 15),
        }),
      );
    }
    if (p[12][1]) {
      const benar2 = Math.round((p[12][1] * 8) / 10);
      for (let t = 1; t <= 8; t++) {
        raw.kuis.push({ user_id: id, kuis: 2, soal: `Soal ${t}`, jawaban: "FATIGUE", benar: t <= benar2, skor: null, waktu: lalu(0, 9, 40) });
      }
    }
  });

  // getDataAdmin() di Supabase mengurutkan baris menurut waktu.
  const urut = (a: { waktu: string }, b: { waktu: string }) => a.waktu.localeCompare(b.waktu);
  raw.mood.sort(urut);
  raw.kuis.sort(urut);
  raw.progres.sort(urut);
  raw.login.sort(urut);
  return raw;
}
