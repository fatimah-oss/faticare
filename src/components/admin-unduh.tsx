"use client";

import { IkonUnduh } from "@/components/admin-ui";

export type SelCsv = string | number | null | undefined;

/** Unduh tabel sebagai CSV (pemisah titik koma + BOM agar langsung rapi dibuka di Excel). */
export function unduhCsv(namaFile: string, kepala: SelCsv[], baris: SelCsv[][]) {
  const sel = (v: SelCsv) => {
    const s = v === undefined || v === null ? "" : String(v);
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const isi = "sep=;\n" + [kepala, ...baris].map((r) => r.map(sel).join(";")).join("\n");
  const blob = new Blob(["\ufeff" + isi], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Tombol "Unduh Excel". `baris` boleh berupa fungsi (hanya dari komponen client) yang dipanggil
 * saat diklik, agar isi file mengikuti filter terbaru.
 */
export function TombolUnduh({
  namaFile,
  kepala,
  baris,
  teks = "Unduh Excel",
  putih = false,
}: {
  namaFile: string;
  kepala: SelCsv[];
  baris: SelCsv[][] | (() => SelCsv[][]);
  teks?: string;
  putih?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => unduhCsv(namaFile, kepala, typeof baris === "function" ? baris() : baris)}
      className={`shrink-0 h-9 px-4 rounded-xl flex items-center gap-2 text-[13px] font-bold transition ${
        putih ? "bg-white border border-line text-teal-dark hover:bg-teal-soft" : "bg-teal text-white hover:brightness-95"
      }`}
    >
      <IkonUnduh />
      {teks}
    </button>
  );
}
