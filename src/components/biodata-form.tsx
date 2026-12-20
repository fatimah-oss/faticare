"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { simpanBiodata } from "@/app/(pasien)/actions";
import type { Biodata } from "@/lib/pasien";

/*
 * Isian formulir Biodata bersama (dari faticare2/biodata.html & assets/js/biodata-dialog.js):
 *   - "hp"     : bottom sheet halaman Biodata HP (HP-11), fatigue memakai slider
 *   - "web"    : modal Biodata halaman /biodata tampilan Website (Web-11)
 *   - "dialog" : dialog Biodata desktop yang dibuka dari halaman mana pun (ukuran clamp)
 * Nama kolom form sama seperti HTML asli, dibaca oleh server action `simpanBiodata`.
 */

export type Varian = "hp" | "web" | "dialog";

const TAHUN = Array.from({ length: 2026 - 1970 + 1 }, (_, i) => String(1970 + i));
const KANKER = [
  "Kanker payudara",
  "Kanker kolorektal",
  "Kanker nasofaring",
  "Kanker limfoma",
  "Karsinoma parotis",
  "Kanker rongga mulut",
  "Kanker sarkoma",
  "Kanker pankreas",
  "Kanker kandung kemih",
  "Jenis lainnya",
];
const STADIUM = ["Stadium I", "Stadium II", "Stadium III", "Stadium IV"];
const SIKLUS = ["Siklus ke-1", "Siklus ke-2", "Siklus ke-3", "Siklus ke-4", "Siklus ke-5", "Siklus ke-6"];
const SUMBER = ["Tenaga kesehatan", "Sosial media", "Saudara", "TV", "Keluarga", "Lainnya"];
const SKALA = Array.from({ length: 11 }, (_, i) => i);

/**
 * Nilai awal formulir: sudah pernah mengisi → dari biodata; belum pernah → semua kosong
 * kecuali nama (dari akun), agar pasien baru tidak mendapati pilihan contoh desain yang sudah terpilih.
 */
function nilaiAwal(bio: Biodata | null, namaAkun: string) {
  return {
    nama: bio?.nama ?? namaAkun,
    usia: bio?.usia ?? "",
    sejak: bio?.pejuang_sejak ?? "",
    kelamin: bio?.jenis_kelamin ?? "",
    alamat: bio?.alamat ?? "",
    kanker: bio?.jenis_kanker ?? "",
    stadium: bio?.stadium ?? "",
    siklus: bio?.siklus_kemoterapi ?? "",
    fatigue: bio?.fatigue_pretest ?? null,
    pernahInfo: bio?.pernah_dapat_info ?? "",
    sumber: bio?.sumber_info ?? [],
    sumberLain: bio?.sumber_lain ?? "",
  };
}
type Nilai = ReturnType<typeof nilaiAwal>;

/** Kirim formulir biodata ke server action. `berhasil` dipanggil setelah tersimpan. */
export function useSimpanBiodata(berhasil: () => void) {
  const [pesan, setPesan] = useState<string>();
  const [pending, mulai] = useTransition();
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPesan(undefined);
    mulai(async () => {
      const r = await simpanBiodata(fd);
      if (r.ok) berhasil();
      else setPesan(r.pesan);
    });
  }
  return { onSubmit, pending, pesan };
}

/* Garis fokus keyboard (dulu di <style>: `fieldset input:focus-visible + span`). */
const FOKUS = "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-dark";
const TERPILIH = "peer-checked:border-teal peer-checked:bg-teal-soft";

function Pilihan({
  name,
  value,
  pilih,
  kelasLabel,
  kelasKotak,
  children,
}: {
  name: string;
  value: string;
  pilih: boolean;
  kelasLabel: string;
  kelasKotak: string;
  children?: ReactNode;
}) {
  return (
    <label className={kelasLabel}>
      <input type="radio" name={name} value={value} defaultChecked={pilih} className="peer sr-only" />
      <span className={`${kelasKotak} ${TERPILIH} ${FOKUS}`}>{children ?? value}</span>
    </label>
  );
}

function Pilih({
  name,
  nilai,
  opsi,
  kelas,
  ikon,
  kelasIkon,
}: {
  name: string;
  nilai: string;
  opsi: string[];
  kelas: string;
  ikon: string;
  kelasIkon: string;
}) {
  // Nilai tersimpan yang tidak ada di daftar tetap ditampilkan agar tidak hilang saat disimpan ulang.
  const daftar = !nilai || opsi.includes(nilai) ? opsi : [...opsi, nilai];
  return (
    <span className="relative">
      <select name={name} defaultValue={nilai} className={kelas}>
        <option value="">Pilih…</option>
        {daftar.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <img src={ikon} alt="" width={20} height={20} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${kelasIkon}`} />
    </span>
  );
}

function Judul({ judul, ket, kelasJudul, kelasKet, jarak }: { judul: string; ket: string; kelasJudul: string; kelasKet: string; jarak: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="h-px bg-line" />
      <div className={jarak} />
      <p className={kelasJudul}>{judul}</p>
      <p className={kelasKet}>{ket}</p>
    </div>
  );
}

/** Kotak centang sumber informasi. Warna centang dulu diatur <style> `[data-sumber-info]`. */
function KotakSumber({
  value,
  pilih,
  kelasLabel,
  kelasKotak,
  kelasCentang,
  ikon,
  ukuranIkon,
  kelasTeks,
}: {
  value: string;
  pilih: boolean;
  kelasLabel: string;
  kelasKotak: string;
  kelasCentang: string;
  ikon: string;
  ukuranIkon: number;
  kelasTeks: string;
}) {
  return (
    <label className={`group ${kelasLabel}`}>
      <input type="checkbox" name="sumber" value={value} defaultChecked={pilih} className="peer sr-only" />
      <span className={`${kelasKotak} ${FOKUS}`}>
        <span
          className={`flex shrink-0 items-center justify-center border-[1.5px] border-abu bg-white group-has-[:checked]:border-teal group-has-[:checked]:bg-teal ${kelasCentang}`}
        >
          <img src={ikon} alt="" width={ukuranIkon} height={ukuranIkon} className="invisible group-has-[:checked]:visible" />
        </span>
        <span className={kelasTeks}>{value}</span>
      </span>
    </label>
  );
}

/** Isian formulir (tanpa judul & tombol). */
export function IsianBiodata({ varian, biodata, namaAkun }: { varian: Varian; biodata: Biodata | null; namaAkun: string }) {
  const n = nilaiAwal(biodata, namaAkun);
  return varian === "hp" ? <IsianHp n={n} /> : <IsianWeb n={n} v={varian} />;
}

/* ---------- HP-11 ---------- */
const HP_INPUT = "h-[52px] px-4 rounded-[14px] border-2 border-line bg-white text-base outline-none focus:border-teal";
const HP_SELECT =
  "appearance-none h-[52px] w-full pl-4 pr-10 rounded-[14px] border-2 border-line bg-white text-base outline-none focus:border-teal";
const HP_PILIHAN = "h-[52px] rounded-[14px] border-2 border-line bg-white flex items-center justify-center text-[15px] font-bold";
const HP_CHEV = { ikon: "/img/icon-chev-bawah.svg", kelasIkon: "right-4" };

function IsianHp({ n }: { n: Nilai }) {
  // null = belum diisi: knob di 0, nilai tidak ikut terkirim sampai slider digeser.
  const [fatigue, setFatigue] = useState<number | null>(
    n.fatigue == null ? null : Math.round(Math.max(0, Math.min(10, n.fatigue))),
  );
  const persen = (fatigue ?? 0) * 10;
  return (
    <>
      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-bold">Nama lengkap</span>
        <input type="text" name="nama" defaultValue={n.nama} className={HP_INPUT} />
      </label>

      <div className="flex gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-[15px] font-bold">Usia</span>
          <input type="text" name="usia" defaultValue={n.usia} className={`w-full ${HP_INPUT}`} />
        </label>
        <label className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-[15px] font-bold">Pejuang sejak</span>
          <Pilih name="sejak" nilai={n.sejak} opsi={TAHUN} kelas={HP_SELECT} {...HP_CHEV} />
        </label>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-bold">Jenis kelamin</legend>
        <div className="flex gap-2.5">
          {["Laki-laki", "Perempuan"].map((k) => (
            <Pilihan key={k} name="kelamin" value={k} pilih={n.kelamin === k} kelasLabel="flex-1 cursor-pointer" kelasKotak={HP_PILIHAN} />
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-bold">Alamat</span>
        <input type="text" name="alamat" defaultValue={n.alamat} className={HP_INPUT} />
      </label>

      <Judul
        judul="Kondisi kesehatan"
        ket="Membantu perawat menyesuaikan pendampingan untuk Anda."
        kelasJudul="text-[15px] font-bold"
        kelasKet="text-sm text-ink-2"
        jarak="h-1"
      />

      <div className="flex flex-col gap-4">
        <label className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-[15px] font-bold">Jenis kanker</span>
          <Pilih name="kanker" nilai={n.kanker} opsi={KANKER} kelas={HP_SELECT} {...HP_CHEV} />
        </label>
        <label className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-[15px] font-bold">Stadium</span>
          <Pilih name="stadium" nilai={n.stadium} opsi={STADIUM} kelas={HP_SELECT} {...HP_CHEV} />
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-bold">Siklus kemoterapi ke-</span>
        <Pilih name="siklus" nilai={n.siklus} opsi={SIKLUS} kelas={HP_SELECT} {...HP_CHEV} />
      </label>

      {/* Tingkat fatigue 0–10 */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <label htmlFor="fatigue" className="text-[15px] font-bold">
            Nilai fatigue saat pretest
          </label>
          <span className="rounded-full bg-[#feeee8] px-2.5 py-1 text-[13px] font-bold text-orange-dark">{fatigue == null ? "Belum diisi" : fatigue.toFixed(2)}</span>
        </div>
        <div className="relative h-7">
          <div className="absolute top-2.5 right-0 left-0 h-2 rounded bg-line" />
          <div className="absolute top-2.5 left-0 h-2 rounded bg-teal" style={{ width: `${persen}%` }} />
          <img
            src="/img/slider-knob.svg"
            alt=""
            width={40}
            height={40}
            className="pointer-events-none absolute -top-1 max-w-none"
            style={{ left: `calc(${persen}% - 20px)` }}
          />
          <input
            id="fatigue"
            type="range"
            min={0}
            max={10}
            step={1}
            value={fatigue ?? 0}
            onChange={(e) => setFatigue(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <input type="hidden" name="fatigue" value={fatigue ?? ""} />
        </div>
        <div className="flex justify-between text-xs text-ink-2">
          <span>0 Tidak lelah</span>
          <span>Sangat lelah 10</span>
        </div>
      </div>

      <Judul
        judul="Informasi manajemen kelelahan"
        ket="Informasi yang sudah Anda terima sebelumnya."
        kelasJudul="text-[15px] font-bold"
        kelasKet="text-sm text-ink-2"
        jarak="h-1"
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-bold">Apakah Anda pernah mendapat informasi terkait manajemen kelelahan?</legend>
        <div className="flex gap-2.5">
          {["Iya", "Tidak"].map((k) => (
            <Pilihan key={k} name="pernah_info" value={k} pilih={n.pernahInfo === k} kelasLabel="flex-1 cursor-pointer" kelasKotak={HP_PILIHAN} />
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-bold">Di mana Anda mendapatkan informasi terkait manajemen kelelahan?</legend>
        <p className="text-xs text-ink-2">Centang sumber informasi yang sesuai.</p>
        <div className="grid grid-cols-2 gap-2">
          {SUMBER.map((s) => (
            <KotakSumber
              key={s}
              value={s}
              pilih={n.sumber.includes(s)}
              kelasLabel="cursor-pointer"
              kelasKotak="flex items-center gap-2.5 p-3 rounded-xl border-[1.5px] border-line bg-white peer-checked:border-2 peer-checked:p-[11.5px] peer-checked:border-teal peer-checked:bg-teal-soft"
              kelasCentang="size-5 rounded-[5px]"
              ikon="/img/icon-check-putih-12.svg"
              ukuranIkon={12}
              kelasTeks="text-sm font-semibold whitespace-nowrap"
            />
          ))}
        </div>
        <input
          type="text"
          name="sumber_lain"
          defaultValue={n.sumberLain}
          placeholder="Lainnya: tuliskan sumber lain…"
          className="h-[52px] rounded-[14px] border-2 border-line bg-white px-4 text-base outline-none placeholder:text-abu focus:border-teal"
        />
      </fieldset>
    </>
  );
}

/* ---------- Web-11 (halaman) & dialog desktop ---------- */
const W = {
  web: {
    lbl: "text-base font-bold",
    gap: "gap-2",
    lgd: "text-base font-bold mb-2",
    input: "h-14 w-full px-[18px] rounded-[14px] border-2 border-line bg-white text-[17px] outline-none focus:border-teal",
    select:
      "appearance-none h-14 w-full pl-[18px] pr-11 rounded-[14px] border-2 border-line bg-white text-[17px] outline-none focus:border-teal",
    pilihan: "h-14 rounded-[14px] border-2 border-line bg-white flex items-center justify-center text-base font-bold",
    skala:
      "h-11 rounded-[14px] border-2 border-line bg-white flex items-center justify-center text-base font-bold hover:bg-cream peer-checked:hover:bg-teal-soft transition",
    ket: "text-[13px] text-ink-2",
    grid: "grid grid-cols-3 gap-2.5",
    kotak:
      "flex items-center gap-3 px-4 py-3.5 rounded-[14px] border-[1.5px] border-line bg-white peer-checked:border-2 peer-checked:px-[15.5px] peer-checked:py-[13.5px] peer-checked:border-teal peer-checked:bg-teal-soft",
    centang: "size-[22px] rounded-md",
    teksSumber: "text-[15px] font-semibold truncate",
    lain: "h-14 w-full px-[18px] rounded-[14px] border-2 border-line bg-white text-[17px] placeholder:text-abu outline-none focus:border-teal",
  },
  dialog: {
    lbl: "text-[clamp(13px,1.6vh,15px)] font-bold",
    gap: "gap-1.5",
    lgd: "text-[clamp(13px,1.6vh,15px)] font-bold mb-1.5",
    input:
      "h-[clamp(36px,5.2vh,48px)] w-full px-3.5 rounded-xl border-2 border-line bg-white text-[clamp(13px,1.6vh,16px)] outline-none focus:border-teal",
    select:
      "appearance-none h-[clamp(36px,5.2vh,48px)] w-full pl-3.5 pr-10 rounded-xl border-2 border-line bg-white text-[clamp(13px,1.6vh,16px)] outline-none focus:border-teal",
    pilihan:
      "h-[clamp(36px,5.2vh,48px)] rounded-[14px] border-2 border-line bg-white flex items-center justify-center text-[clamp(13px,1.6vh,15px)] font-bold",
    skala:
      "h-[clamp(32px,4.6vh,42px)] rounded-[14px] border-2 border-line bg-white flex items-center justify-center text-[clamp(13px,1.6vh,15px)] font-bold hover:bg-cream peer-checked:hover:bg-teal-soft transition",
    ket: "text-[clamp(11px,1.4vh,13px)] text-ink-2",
    grid: "grid grid-cols-3 gap-2",
    kotak:
      "flex items-center gap-2.5 px-3.5 py-[clamp(7px,1.3vh,12px)] rounded-[14px] border-[1.5px] border-line bg-white peer-checked:border-2 peer-checked:px-[13.5px] peer-checked:py-[calc(clamp(7px,1.3vh,12px)-0.5px)] peer-checked:border-teal peer-checked:bg-teal-soft",
    centang: "size-[18px] rounded-md",
    teksSumber: "text-[clamp(13px,1.6vh,15px)] font-semibold truncate",
    lain: "h-[clamp(36px,5.2vh,48px)] w-full px-3.5 rounded-xl border-2 border-line bg-white text-[clamp(13px,1.6vh,16px)] placeholder:text-abu outline-none focus:border-teal",
  },
};
const WEB_CHEV = { ikon: "/img/web/biodata-icon-chev.svg", kelasIkon: "right-[18px]" };

function IsianWeb({ n, v }: { n: Nilai; v: "web" | "dialog" }) {
  const k = W[v];
  return (
    <>
      <div className="flex gap-4">
        <label className={`flex min-w-0 flex-[2] flex-col ${k.gap}`}>
          <span className={k.lbl}>Nama lengkap</span>
          <input type="text" name="nama" defaultValue={n.nama} className={k.input} />
        </label>
        <label className={`flex min-w-0 flex-1 flex-col ${k.gap}`}>
          <span className={k.lbl}>Usia</span>
          <input type="text" name="usia" defaultValue={n.usia} className={k.input} />
        </label>
      </div>

      <div className="flex gap-4">
        <fieldset className={`flex min-w-0 flex-1 flex-col ${k.gap}`}>
          <legend className={k.lgd}>Jenis kelamin</legend>
          <div className="flex gap-2.5">
            {["Laki-laki", "Perempuan"].map((x) => (
              <Pilihan key={x} name="kelamin" value={x} pilih={n.kelamin === x} kelasLabel="min-w-0 flex-1 cursor-pointer" kelasKotak={k.pilihan} />
            ))}
          </div>
        </fieldset>
        <label className={`flex min-w-0 flex-1 flex-col ${k.gap}`}>
          <span className={k.lbl}>Pejuang kanker sejak tahun</span>
          <Pilih name="sejak" nilai={n.sejak} opsi={TAHUN} kelas={k.select} {...WEB_CHEV} />
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className={k.lbl}>Alamat</span>
        <input type="text" name="alamat" defaultValue={n.alamat} className={k.input} />
      </label>

      <Judul
        judul="Kondisi kesehatan"
        ket="Membantu perawat menyesuaikan materi dan pendampingan untuk Anda."
        kelasJudul={k.lbl}
        kelasKet={k.ket}
        jarak="h-1.5"
      />

      <div className="flex gap-4">
        <label className={`flex min-w-0 flex-1 flex-col ${k.gap}`}>
          <span className={k.lbl}>Jenis kanker</span>
          <Pilih name="kanker" nilai={n.kanker} opsi={KANKER} kelas={k.select} {...WEB_CHEV} />
        </label>
        <label className={`flex min-w-0 flex-1 flex-col ${k.gap}`}>
          <span className={k.lbl}>Stadium kanker</span>
          <Pilih name="stadium" nilai={n.stadium} opsi={STADIUM} kelas={k.select} {...WEB_CHEV} />
        </label>
        <label className={`flex min-w-0 flex-1 flex-col ${k.gap}`}>
          <span className={k.lbl}>Siklus kemoterapi ke-</span>
          <Pilih name="siklus" nilai={n.siklus} opsi={SIKLUS} kelas={k.select} {...WEB_CHEV} />
        </label>
      </div>

      {/* Tingkat fatigue 0–10 (pilihan skala) */}
      <fieldset className="flex flex-col gap-2">
        <legend className={k.lgd}>Nilai fatigue saat pretest</legend>
        <p className={k.ket}>Diisi dari kuesioner pretest. 0 = tidak lelah sama sekali, 10 = sangat lelah</p>
        <div className="flex gap-1.5">
          {SKALA.map((x) => (
            <Pilihan
              key={x}
              name="fatigue"
              value={String(x)}
              pilih={n.fatigue != null && Math.round(n.fatigue) === x}
              kelasLabel="min-w-0 flex-1 cursor-pointer"
              kelasKotak={k.skala}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-teal-dark">Ringan (1–3)</span>
          <span className="text-orange-dark">Sedang (4–6)</span>
          <span className="text-red-dark">Berat (7–10)</span>
        </div>
      </fieldset>

      <Judul
        judul="Informasi manajemen kelelahan"
        ket="Membantu perawat mengetahui informasi yang sudah Anda terima sebelumnya."
        kelasJudul={k.lbl}
        kelasKet={k.ket}
        jarak="h-1.5"
      />

      <fieldset className="flex flex-col gap-2">
        <legend className={k.lgd}>Apakah Anda pernah mendapat informasi terkait manajemen kelelahan?</legend>
        <div className="flex w-[340px] max-w-full gap-2.5">
          {["Iya", "Tidak"].map((x) => (
            <Pilihan key={x} name="pernah_info" value={x} pilih={n.pernahInfo === x} kelasLabel="flex-1 cursor-pointer" kelasKotak={k.pilihan} />
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className={k.lgd}>Di mana Anda mendapatkan informasi terkait manajemen kelelahan?</legend>
        <p className={k.ket}>Centang sumber informasi yang sesuai.</p>
        <div className={k.grid}>
          {SUMBER.map((s) => (
            <KotakSumber
              key={s}
              value={s}
              pilih={n.sumber.includes(s)}
              kelasLabel="min-w-0 cursor-pointer"
              kelasKotak={k.kotak}
              kelasCentang={k.centang}
              ikon="/img/web/biodata-icon-check-14.svg"
              ukuranIkon={14}
              kelasTeks={k.teksSumber}
            />
          ))}
        </div>
        <input
          type="text"
          name="sumber_lain"
          defaultValue={n.sumberLain}
          placeholder="Lainnya: tuliskan sumber informasi lain…"
          className={k.lain}
        />
      </fieldset>
    </>
  );
}
