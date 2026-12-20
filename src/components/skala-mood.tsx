"use client";

import { useRef, useState, useTransition } from "react";
import { simpanMood } from "@/app/(pasien)/actions";
import { MOOD } from "@/lib/program";
import { toast } from "@/components/toast";

/* "Mood hari ini" di Beranda: pilih satu emotikon, lalu disimpan ke tabel mood
   (setelah jeda 0,6 detik agar klik beruntun hanya tersimpan sekali). */
export function SkalaMood({
  awal,
  kelasAktif,
  folder,
}: {
  awal: string | null;
  /** "bg-red" (HP) atau "bg-teal" (Website) */
  kelasAktif: string;
  /** "/img" (HP) atau "/img/web" (Website) */
  folder: string;
}) {
  const [pilih, setPilih] = useState<string | null>(awal);
  const [, mulai] = useTransition();
  const tunda = useRef<number | undefined>(undefined);

  function klik(mood: string) {
    setPilih(mood);
    window.clearTimeout(tunda.current);
    tunda.current = window.setTimeout(() => {
      mulai(async () => {
        const r = await simpanMood(mood);
        toast(r.ok ? "Mood hari ini tersimpan" : r.pesan);
      });
    }, 600);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1" role="radiogroup" aria-label="Mood hari ini">
        {MOOD.map((m, i) => {
          const ya = m === pilih;
          return (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={ya}
              onClick={() => klik(m)}
              className={`flex size-[22px] items-center justify-center rounded-[11px] ${ya ? kelasAktif : "bg-cream"}`}
            >
              <img
                src={`${folder}/mood-${i + 1}${ya && i === 3 ? "-aktif" : ""}.svg`}
                alt={m}
                width={16}
                height={16}
              />
            </button>
          );
        })}
      </div>
      <p className="text-sm font-bold">{pilih ?? "Belum dipilih"}</p>
    </div>
  );
}
