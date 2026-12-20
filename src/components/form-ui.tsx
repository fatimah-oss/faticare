"use client";

import { useState, type InputHTMLAttributes } from "react";

/* Potongan formulir bersama (Masuk, Daftar, Admin masuk). */

/** Pesan galat/berhasil di dalam formulir (gaya sama seperti faticare2/assets/js/api.js). */
export function PesanForm({ teks, jenis = "galat" }: { teks?: string; jenis?: "galat" | "ok" }) {
  if (!teks) return null;
  return (
    <p
      role="alert"
      className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${jenis === "ok" ? "bg-teal-soft text-teal-dark" : "bg-red-soft text-red-dark"}`}
    >
      {teks}
    </p>
  );
}

/**
 * Kolom kata sandi dengan tombol tampil/sembunyi.
 * `ikonSembunyi` tampil saat kata sandi tersembunyi, `ikonTampil` saat terlihat.
 */
export function KolomSandi({
  kelasBingkai,
  kelasInput,
  kelasTombol = "size-5",
  ikonDepan,
  ikonSembunyi,
  ikonTampil,
  ukuranIkon = 20,
  ...input
}: {
  kelasBingkai: string;
  kelasInput: string;
  kelasTombol?: string;
  ikonDepan?: string;
  ikonSembunyi: string;
  ikonTampil: string;
  ukuranIkon?: number;
} & InputHTMLAttributes<HTMLInputElement>) {
  const [lihat, setLihat] = useState(false);
  return (
    <div className={kelasBingkai}>
      {ikonDepan && <img src={ikonDepan} alt="" width={20} height={20} className="size-5 shrink-0" />}
      <input {...input} type={lihat ? "text" : "password"} className={kelasInput} />
      <button
        type="button"
        onClick={() => setLihat((v) => !v)}
        aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        aria-pressed={lihat}
        className={`shrink-0 ${kelasTombol}`}
      >
        <img src={lihat ? ikonTampil : ikonSembunyi} alt="" width={ukuranIkon} height={ukuranIkon} className="size-full" />
      </button>
    </div>
  );
}
