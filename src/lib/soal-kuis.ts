/*
 * Isi soal 3 kuis mingguan FatiCare.
 *
 * // DRAF — perlu ditinjau peneliti
 * Desain asli (faticare2/kuis-1.html, kuis-2.html) hanya memuat SATU soal contoh per kuis.
 * Soal lain di file ini adalah DRAF yang disusun dari isi materi modul-1/2/3 dan ditandai
 * `// DRAF — perlu ditinjau peneliti` di atas tiap soal. Mohon diperiksa (isi, pilihan, kunci,
 * dan rujukan modul) oleh peneliti/perawat sebelum dipakai pada pasien.
 *
 * Yang BUKAN draf (dipakai apa adanya dari HTML asli):
 *   - Kuis 1 soal 3 (menghemat energi, kunci B)
 *   - Kunci Kuis 1 nomor 1–10 (B C B A C B A C B C) dari kuis-hasil.html; soal draf disusun mengikuti kunci ini
 *   - Rujukan materi Kuis 1 soal 5 dan 9 dari kuis-hasil.html
 *   - Kuis 2 soal 1 (FATIGUE)
 *   - Seluruh 10 pasangan Kuis 3 (kuis-3.html)
 *
 * Catatan: perubahan teks `topik` Kuis 1 atau `petunjuk` Kuis 2 mengubah kunci soal di database
 * (kolom `soal` = "Soal N · …"), sehingga jawaban lama tidak lagi dianggap soal yang sama.
 */

import type { BarisKuis } from "@/lib/program";

export type Huruf = "A" | "B" | "C" | "D";

export type SoalPilihan = {
  /** Topik singkat (dipakai di kolom `soal`: "Soal N · <topik>", sama dengan dashboard admin). */
  topik: string;
  /** Modul rujukan untuk "Materi yang perlu dipelajari lagi". */
  modul: 1 | 2 | 3;
  /** Ringkasan materi rujukan: "Dari soal N: <materi>". */
  materi: string;
  tanya: string;
  opsi: Record<Huruf, string>;
  kunci: Huruf;
  /** Umpan balik setelah "Tepat sekali!" */
  benar: string;
  /** Umpan balik setelah "Belum tepat." */
  salah: string;
};

export type SoalTebak = {
  petunjuk: string;
  /** Jawaban huruf besar, tanpa spasi. */
  kata: string;
  /** Penulisan jawaban di umpan balik: "Jawabannya: Fatigue." */
  tampil: string;
  /** Indeks huruf (0-based) yang sudah diberikan (kotak abu-abu). */
  diberi: number[];
  modul: 1 | 2 | 3;
  materi: string;
};

export type Pasangan = {
  no: string;
  kata: string;
  kunci: string;
  modul: 1 | 2 | 3;
};

/* ---------------- Kuis 1 · Pilihan ganda (10 soal) ---------------- */
// Urutan & topik mengikuti dataContoh() di faticare2/assets/js/admin.js.
export const KUIS_1: SoalPilihan[] = [
  // DRAF — perlu ditinjau peneliti
  {
    topik: "Pengertian fatigue",
    modul: 1,
    materi: "pengertian rasa lelah akibat kanker",
    tanya: "Apa yang membedakan rasa lelah akibat kemoterapi dengan lelah biasa?",
    opsi: {
      A: "Hilang setelah tidur pulas semalam.",
      B: "Tidak langsung hilang meskipun sudah tidur cukup atau beristirahat seharian.",
      C: "Hanya muncul setelah berolahraga berat.",
      D: "Hanya terasa di pikiran, tidak di tubuh.",
    },
    kunci: "B",
    benar: "Lelah akibat kemoterapi tidak langsung hilang meskipun Anda sudah cukup tidur atau beristirahat.",
    salah: "Jawaban yang benar adalah B: lelah akibat kemoterapi tidak langsung hilang walau sudah beristirahat.",
  },
  // DRAF — perlu ditinjau peneliti
  {
    topik: "Membagi pekerjaan",
    modul: 2,
    materi: "membagi pekerjaan dengan mengatur tempo (Pacing)",
    tanya: "Pekerjaan rumah hari ini terasa berat. Cara mengatur tempo (Pacing) yang tepat adalah…",
    opsi: {
      A: "Menyelesaikan semuanya sekaligus supaya cepat beres.",
      B: "Menunda semua pekerjaan sampai badan benar-benar segar.",
      C: "Membagi pekerjaan menjadi beberapa bagian dan mengerjakannya perlahan.",
      D: "Bekerja lebih cepat agar tenaga tidak terbuang.",
    },
    kunci: "C",
    benar: "Ini prinsip Pacing: bagi pekerjaan menjadi beberapa bagian dan lakukan perlahan.",
    salah: "Jawaban yang benar adalah C: bagi pekerjaan menjadi beberapa bagian dan lakukan perlahan.",
  },
  // Dari kuis-1.html (bukan draf).
  {
    topik: "Menghemat energi",
    modul: 2,
    materi: "menghemat energi dengan prinsip Prioritizing",
    tanya: "Manakah contoh tindakan yang membantu menghemat energi saat beraktivitas?",
    opsi: {
      A: "Menyelesaikan semua pekerjaan berat dalam satu waktu.",
      B: "Memprioritaskan pekerjaan penting dan meminta bantuan jika diperlukan.",
      C: "Mengurangi waktu istirahat agar lebih banyak pekerjaan selesai.",
      D: "Tetap berdiri lama meskipun tubuh mulai terasa lelah.",
    },
    kunci: "B",
    benar: "Ini prinsip Prioritizing: dahulukan yang penting, minta bantuan untuk yang berat.",
    salah: "Jawaban yang benar adalah B: dahulukan yang penting, minta bantuan untuk yang berat.",
  },
  // DRAF — perlu ditinjau peneliti
  {
    topik: "Jalan kaki",
    modul: 3,
    materi: "aktivitas fisik ringan sesuai kemampuan tubuh",
    tanya: "Bagaimana sebaiknya Anda berjalan kaki atau melakukan aktivitas ringan selama kemoterapi?",
    opsi: {
      A: "Perlahan sesuai kemampuan tubuh, dan berhenti bila pusing, sesak napas, atau nyeri.",
      B: "Sejauh mungkin agar tubuh cepat bugar.",
      C: "Tidak boleh sama sekali selama kemoterapi.",
      D: "Tetap dilanjutkan walaupun dada terasa nyeri.",
    },
    kunci: "A",
    benar: "Aktivitas ringan membantu mengurangi rasa lelah. Lakukan sesuai kemampuan dan berhenti bila muncul keluhan.",
    salah: "Jawaban yang benar adalah A: bergerak perlahan sesuai kemampuan, dan berhenti bila muncul keluhan.",
  },
  // DRAF — perlu ditinjau peneliti (rujukan materi dari kuis-hasil.html)
  {
    topik: "Menjaga kualitas tidur",
    modul: 2,
    materi: "istirahat dan tidur untuk memulihkan energi",
    tanya: "Berapa lama tidur siang yang dianjurkan agar tidur malam tetap nyenyak?",
    opsi: {
      A: "Tidak perlu tidur siang sama sekali.",
      B: "Dua sampai tiga jam.",
      C: "Sekitar 20–30 menit.",
      D: "Sepanjang sore hingga malam.",
    },
    kunci: "C",
    benar: "Tidur siang secukupnya, sekitar 20–30 menit, agar tidur malam tetap nyenyak.",
    salah: "Jawaban yang benar adalah C: tidur siang sekitar 20–30 menit agar tidur malam tetap nyenyak.",
  },
  // DRAF — perlu ditinjau peneliti (topik gizi tidak dibahas di modul; dirujuk ke Modul 2)
  {
    topik: "Makan bergizi",
    modul: 2,
    materi: "makan bergizi sebagai sumber energi",
    tanya: "Mengapa makanan bergizi seperti protein, sayur, dan buah penting selama kemoterapi?",
    opsi: {
      A: "Agar berat badan naik secepat mungkin.",
      B: "Menjadi sumber energi dan vitamin yang membantu tubuh pulih.",
      C: "Supaya tidak perlu beristirahat lagi.",
      D: "Untuk menggantikan obat dari dokter.",
    },
    kunci: "B",
    benar: "Protein adalah sumber energi, sayur dan buah sumber vitamin. Keduanya membantu tubuh pulih.",
    salah: "Jawaban yang benar adalah B: makanan bergizi menjadi sumber energi dan vitamin untuk tubuh.",
  },
  // DRAF — perlu ditinjau peneliti (topik minum air tidak dibahas di modul; dirujuk ke Modul 2)
  {
    topik: "Minum air",
    modul: 2,
    materi: "minum air putih untuk menjaga cairan tubuh",
    tanya: "Apa manfaat minum air putih yang cukup setiap hari?",
    opsi: {
      A: "Menjaga cairan tubuh.",
      B: "Menggantikan waktu tidur.",
      C: "Menyembuhkan kanker.",
      D: "Mengurangi kebutuhan makan.",
    },
    kunci: "A",
    benar: "Air putih membantu menjaga cairan tubuh selama menjalani pengobatan.",
    salah: "Jawaban yang benar adalah A: air putih membantu menjaga cairan tubuh.",
  },
  // DRAF — perlu ditinjau peneliti
  {
    topik: "Berbagi cerita",
    modul: 1,
    materi: "berbagi cerita untuk mengelola emosi",
    tanya: "Anda merasa sedih dan khawatir selama kemoterapi. Langkah yang dianjurkan adalah…",
    opsi: {
      A: "Memendam perasaan agar keluarga tidak ikut cemas.",
      B: "Menghindari bertemu orang lain.",
      C: "Menceritakan perasaan kepada keluarga atau orang yang dipercaya.",
      D: "Mengabaikan perasaan sampai hilang sendiri.",
    },
    kunci: "C",
    benar: "Berbagi cerita dengan keluarga atau orang yang dipercaya membantu meringankan beban perasaan.",
    salah: "Jawaban yang benar adalah C: ceritakan perasaan Anda kepada keluarga atau orang yang dipercaya.",
  },
  // DRAF — perlu ditinjau peneliti (rujukan materi dari kuis-hasil.html)
  {
    topik: "Manfaat relaksasi napas",
    modul: 1,
    materi: "latihan pernapasan untuk mengelola stres",
    tanya: "Apa manfaat latihan pernapasan, yaitu menarik napas perlahan melalui hidung lalu mengeluarkannya perlahan?",
    opsi: {
      A: "Membuat jantung berdetak lebih cepat.",
      B: "Membantu pikiran lebih tenang saat cemas atau khawatir.",
      C: "Menggantikan kebutuhan tidur malam.",
      D: "Menambah tenaga untuk pekerjaan berat.",
    },
    kunci: "B",
    benar: "Latihan pernapasan membantu menenangkan pikiran saat merasa cemas atau khawatir.",
    salah: "Jawaban yang benar adalah B: latihan pernapasan membantu pikiran lebih tenang.",
  },
  // DRAF — perlu ditinjau peneliti
  {
    topik: "Istirahat",
    modul: 2,
    materi: "menyelingi kegiatan dengan istirahat",
    tanya: "Kapan sebaiknya Anda beristirahat saat beraktivitas?",
    opsi: {
      A: "Hanya ketika tenaga sudah benar-benar habis.",
      B: "Setelah semua pekerjaan selesai.",
      C: "Sejenak 10–15 menit di antara kegiatan.",
      D: "Tidak perlu, agar pekerjaan cepat selesai.",
    },
    kunci: "C",
    benar: "Selingi kegiatan dengan istirahat sejenak 10–15 menit agar energi tidak terkuras.",
    salah: "Jawaban yang benar adalah C: beristirahat sejenak 10–15 menit di antara kegiatan.",
  },
];

/* ---------------- Kuis 2 · Tebak kata (8 soal) ---------------- */
// Jawaban dibuat paling banyak 7 huruf agar kotak huruf muat di lebar tampilan HP (seperti FATIGUE).
export const KUIS_2: SoalTebak[] = [
  // Dari kuis-2.html (bukan draf).
  {
    petunjuk:
      "Rasa lelah luar biasa dan terus-menerus yang dialami pasien kanker, serta tidak mudah hilang hanya dengan beristirahat.",
    kata: "FATIGUE",
    tampil: "Fatigue",
    diberi: [0, 3, 6],
    modul: 1,
    materi: "pengertian rasa lelah akibat kanker",
  },
  // DRAF — perlu ditinjau peneliti
  {
    petunjuk: "Tenaga tubuh yang lebih terbatas selama kemoterapi, sehingga perlu diatur penggunaannya.",
    kata: "ENERGI",
    tampil: "Energi",
    diberi: [0, 3],
    modul: 2,
    materi: "pengelolaan energi selama kemoterapi",
  },
  // DRAF — perlu ditinjau peneliti
  {
    petunjuk: "Tuliskan ini setiap hari: kapan Anda beraktivitas dan kapan beristirahat.",
    kata: "JADWAL",
    tampil: "Jadwal",
    diberi: [0, 3],
    modul: 2,
    materi: "membuat jadwal harian",
  },
  // DRAF — perlu ditinjau peneliti
  {
    petunjuk:
      "Energi Anda bisa dibayangkan seperti benda ini: dipakai untuk hal penting dan diisi ulang dengan istirahat.",
    kata: "BATERAI",
    tampil: "Baterai",
    diberi: [0, 3, 6],
    modul: 2,
    materi: "manajemen energi sehari-hari",
  },
  // DRAF — perlu ditinjau peneliti
  {
    petunjuk: "Lakukan ini di siang hari cukup sekitar 20–30 menit agar malam tetap nyenyak.",
    kata: "TIDUR",
    tampil: "Tidur",
    diberi: [0, 3],
    modul: 2,
    materi: "tidur siang secukupnya",
  },
  // DRAF — perlu ditinjau peneliti
  {
    petunjuk: "Tarik perlahan melalui hidung, lalu keluarkan perlahan, untuk membantu menenangkan diri.",
    kata: "NAPAS",
    tampil: "Napas",
    diberi: [0, 2],
    modul: 1,
    materi: "latihan pernapasan untuk mengelola stres",
  },
  // DRAF — perlu ditinjau peneliti
  {
    petunjuk: "Bagikan ini kepada keluarga atau orang yang dipercaya saat Anda merasa sedih atau khawatir.",
    kata: "CERITA",
    tampil: "Cerita",
    diberi: [0, 3],
    modul: 1,
    materi: "berbagi cerita untuk mengelola emosi",
  },
  // DRAF — perlu ditinjau peneliti
  {
    petunjuk: "Bagian tubuh yang diputar perlahan ke depan dan ke belakang untuk mengurangi ketegangan.",
    kata: "BAHU",
    tampil: "Bahu",
    diberi: [0],
    modul: 3,
    materi: "gerakan memutar bahu",
  },
];

/* ---------------- Kuis 3 · Menjodohkan (10 pasangan, dari kuis-3.html) ---------------- */
// Pasangan & kunci dari kuis-3.html (bukan draf).
// DRAF — perlu ditinjau peneliti: hanya kolom `modul` (rujukan "Baca lagi" di halaman hasil).
export const KUIS_3_A: Pasangan[] = [
  { no: "1", kata: "Jalan kaki", kunci: "C", modul: 3 },
  { no: "2", kata: "Protein", kunci: "E", modul: 2 },
  { no: "3", kata: "Air putih", kunci: "F", modul: 2 },
  { no: "4", kata: "Tidur", kunci: "J", modul: 2 },
  { no: "5", kata: "Keluarga", kunci: "H", modul: 1 },
  { no: "6", kata: "Kemoterapi", kunci: "G", modul: 1 },
  { no: "7", kata: "Istirahat", kunci: "I", modul: 2 },
  { no: "8", kata: "Mual", kunci: "A", modul: 1 },
  { no: "9", kata: "Sayuran dan buah", kunci: "B", modul: 2 },
  { no: "10", kata: "Relaksasi", kunci: "D", modul: 1 },
];

export const KUIS_3_B: { kode: string; arti: string }[] = [
  { kode: "A", arti: "Perasaan ingin muntah" },
  { kode: "B", arti: "Sumber vitamin" },
  { kode: "C", arti: "Aktivitas ringan" },
  { kode: "D", arti: "Membuat pikiran lebih tenang" },
  { kode: "E", arti: "Sumber energi" },
  { kode: "F", arti: "Menjaga cairan tubuh" },
  { kode: "G", arti: "Pengobatan kanker" },
  { kode: "H", arti: "Orang yang selalu menemani" },
  { kode: "I", arti: "Berhenti sejenak dari kegiatan" },
  { kode: "J", arti: "Waktu tubuh beristirahat" },
];

/** Kolom `soal` Kuis 3 (satu baris per pengerjaan). */
export const SOAL_KUIS_3 = "Kolom A ke Kolom B";

/** Kolom `soal` di database untuk Kuis 1 & 2. */
export function labelSoal(kuis: 1 | 2, i: number) {
  return kuis === 1 ? `Soal ${i + 1} · ${KUIS_1[i].topik}` : `Soal ${i + 1} · ${KUIS_2[i].petunjuk}`;
}

/** "1-C, 2-E, 3-?" → { "1": "C", "2": "E" } */
export function bacaPasangan(jawaban: string) {
  const hasil: Record<string, string> = {};
  jawaban.split(",").forEach((bagian) => {
    const [no, huruf] = bagian.trim().split("-");
    if (no && huruf && huruf !== "?") hasil[no] = huruf;
  });
  return hasil;
}

/** { "1": "C" } → "1-C, 2-?, …" (urutan Kolom A, sama seperti script lama). */
export function tulisPasangan(pasangan: Record<string, string>) {
  return KUIS_3_A.map((a) => `${a.no}-${pasangan[a.no] ?? "?"}`).join(", ");
}

/** Baris terakhir tiap nomor soal ("Soal N · …") dari kuis_jawaban; null bila belum dijawab. */
export function barisTerakhir(baris: BarisKuis[], kuis: number, jumlah: number) {
  const hasil: (BarisKuis | null)[] = Array(jumlah).fill(null);
  [...baris]
    .filter((r) => r.kuis === kuis)
    .sort((a, b) => a.waktu.localeCompare(b.waktu))
    .forEach((r) => {
      const no = Number(r.soal.match(/Soal\s*(\d+)/)?.[1]);
      if (no >= 1 && no <= jumlah) hasil[no - 1] = r;
    });
  return hasil;
}

/** Jawaban terakhir tiap nomor soal; null bila belum dijawab. */
export function jawabanTerakhir(baris: BarisKuis[], kuis: number, jumlah: number) {
  return barisTerakhir(baris, kuis, jumlah).map((r) => r?.jawaban ?? null);
}
