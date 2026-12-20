"use client";

import { useState, type ReactNode } from "react";
import { toast } from "@/components/toast";

/** Toggle "Pengingat harian" (Figma: 44x26, knob 20, toska saat aktif). Belum tersimpan ke database. */
export function Pengingat() {
  const [aktif, setAktif] = useState(true);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={aktif}
      aria-label="Pengingat harian"
      onClick={() => setAktif((v) => !v)}
      className={`relative h-[26px] w-[44px] shrink-0 rounded-[13px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark ${aktif ? "bg-teal" : "bg-abu"}`}
    >
      <span
        className={`absolute top-[3px] left-[3px] size-5 rounded-full bg-white transition-transform duration-200 ${aktif ? "translate-x-[18px]" : ""}`}
      />
    </button>
  );
}

/** Baris pengaturan untuk fitur yang belum ada: tampil seperti tautan, menampilkan keterangan singkat. */
export function BarisInfo({ pesan, className, children }: { pesan: string; className: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => toast(pesan)} className={`w-full text-left ${className}`}>
      {children}
    </button>
  );
}
