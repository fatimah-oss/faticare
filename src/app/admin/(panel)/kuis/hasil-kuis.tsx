"use client";

import { useState } from "react";
import { Kartu, KartuStat, LinkDetail, Tabel } from "@/components/admin-ui";
import { TombolUnduh, type SelCsv } from "@/components/admin-unduh";

export type MingguKuis = {
  n: number;
  jenis: string;
  kunci: boolean;
  total: number;
  rata: number | null;
  maks: number | null;
  min: number | null;
  jumlahMaks: number;
  jumlahMin: number;
  soal: { s: string; p: number }[];
  baris: { id: string; nama: string; tanggal: string; benar: string; nilai: number; salah: string }[];
  csv: SelCsv[][];
};

/* Tab Minggu 1–3 + ringkasan nilai (pindah tab tanpa memuat ulang, URL ?minggu=N ikut diperbarui). */
export function HasilKuis({ data, awal }: { data: MingguKuis[]; awal: number }) {
  const [n, setN] = useState(awal);
  const x = data[n - 1];

  const pilih = (m: number) => {
    history.replaceState(null, "", `?minggu=${m}`);
    setN(m);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {data.map((t) => {
          const on = t.n === n;
          return (
            <button
              key={t.n}
              type="button"
              disabled={t.kunci}
              onClick={() => pilih(t.n)}
              className={`h-10 px-[18px] rounded-full text-sm font-bold transition ${
                on ? "bg-teal-soft text-teal-dark border-2 border-teal" : t.kunci ? "bg-white text-abu" : "bg-white text-ink hover:bg-cream"
              }`}
            >
              Minggu {t.n} · {t.jenis}
              {t.kunci && (
                <>
                  {" "}
                  <span className="ml-1 text-xs font-medium">Terkunci</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KartuStat warna="bg-teal-soft" label="Dikerjakan" nilai={`${x.baris.length} / ${x.total}`} ket="pasien" />
        <KartuStat warna="bg-lavender-soft" label="Rata-rata nilai" nilai={`${x.rata ?? "–"} / 100`} ket={`Kuis ${n}`} />
        <KartuStat warna="bg-[#feeee8]" label="Nilai tertinggi" nilai={x.maks ?? "–"} ket={`${x.jumlahMaks} pasien`} />
        <KartuStat warna="bg-red-soft" label="Nilai terendah" nilai={x.min ?? "–"} ket={`${x.jumlahMin} pasien`} />
      </div>
      <div className="grid xl:grid-cols-[1fr_380px] gap-5 items-start">
        <Kartu>
          <div className="flex items-center justify-between gap-4 pb-2">
            <h2 className="text-lg font-extrabold">Nilai per pasien · Minggu {n}</h2>
            <TombolUnduh namaFile={`faticare-kuis-minggu-${n}.csv`} kepala={["Pasien", "Tanggal", "Benar", "Nilai", "Soal salah"]} baris={x.csv} />
          </div>
          <Tabel
            kolom={[{ t: "Pasien" }, { t: "Tanggal" }, { t: "Benar" }, { t: "Nilai" }, { t: "Soal salah" }, { t: "", c: "text-right" }]}
            baris={x.baris.map((r) => ({
              kunci: r.id,
              sel: [
                <span key="n" className="font-semibold">{r.nama}</span>,
                r.tanggal,
                r.benar,
                <span key="v" className={r.nilai < 70 ? "text-red" : ""}>{r.nilai}</span>,
                r.salah,
                <LinkDetail key="d" id={r.id} />,
              ],
            }))}
            kosong="Belum ada pasien yang mengerjakan kuis ini."
            lebar="min-w-[520px]"
          />
        </Kartu>
        <Kartu>
          <h2 className="text-lg font-extrabold pb-3">Soal yang paling sering salah</h2>
          {x.soal.length ? (
            <div className="flex flex-col gap-3.5">
              {x.soal.map((s) => {
                const merah = s.p < 70;
                return (
                  <div key={s.s} className="flex flex-col gap-1.5">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="font-semibold">{s.s}</span>
                      <span className={`shrink-0 text-xs font-bold ${merah ? "text-red" : "text-teal-dark"}`}>{s.p}% benar</span>
                    </div>
                    <div className="h-2 rounded bg-cream overflow-hidden">
                      <div className={`h-full rounded ${merah ? "bg-red" : "bg-teal"}`} style={{ width: `${s.p}%` }} />
                    </div>
                  </div>
                );
              })}
              <p className="text-xs text-ink-2">Gunakan data ini untuk menentukan materi yang perlu diulas bersama pasien.</p>
            </div>
          ) : (
            <p className="text-sm text-ink-2">
              {n === 3 ? "Kuis menjodohkan dicatat sebagai skor total, tanpa rincian per soal." : "Belum ada jawaban."}
            </p>
          )}
        </Kartu>
      </div>
    </>
  );
}
