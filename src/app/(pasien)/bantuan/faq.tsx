"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

/* Pertanyaan umum (accordion) Bantuan. Pertanyaan pertama terbuka di awal, seperti bantuan.html. */

type Ukuran = "hp" | "web";

const TANYA: { q: string; a: (u: Ukuran) => ReactNode }[] = [
  {
    q: "Apakah rasa lelah ini akan hilang setelah kemoterapi selesai?",
    a: () =>
      "Pada banyak pasien rasa lelah berangsur membaik setelah pengobatan selesai, tetapi waktunya berbeda-beda. Diskusikan dengan dokter Anda.",
  },
  {
    q: "Bolehkah saya tetap berolahraga?",
    a: () =>
      "Boleh. Aktivitas ringan seperti jalan kaki atau peregangan dapat membantu mengurangi rasa lelah. Sesuaikan dengan kondisi tubuh dan tanyakan dulu kepada dokter atau perawat Anda.",
  },
  {
    q: "Bagaimana cara mengubah biodata atau kata sandi?",
    a: (u) =>
      u === "hp" ? (
        <>
          Ketuk foto profil di kanan atas untuk membuka halaman{" "}
          <Link href="/akun" className="font-bold text-teal-dark">
            Akun
          </Link>
          , lalu pilih <strong>Ubah biodata</strong> untuk memperbarui data Anda.
        </>
      ) : (
        <>
          Klik menu{" "}
          <Link href="/akun" className="font-bold text-teal-dark hover:underline">
            Akun
          </Link>{" "}
          di sidebar kiri, lalu pilih <strong>Ubah biodata</strong> untuk memperbarui data Anda.
        </>
      ),
  },
];

export function Faq({ ukuran }: { ukuran: Ukuran }) {
  const [buka, setBuka] = useState<boolean[]>(() => TANYA.map((_, i) => i === 0));
  const hp = ukuran === "hp";
  const folder = hp ? "/img/icon-" : "/img/web/bantuan-icon-";

  return (
    <div className={`flex flex-col ${hp ? "gap-3.5" : "gap-2.5"}`}>
      {TANYA.map((t, i) => {
        const ya = buka[i];
        return (
          <div
            key={t.q}
            className={`flex flex-col gap-2 border border-line bg-white ${hp ? "rounded-[14px] p-3.5" : "rounded-2xl px-5 py-4"}`}
          >
            <button
              type="button"
              aria-expanded={ya}
              onClick={() => setBuka((b) => b.map((v, j) => (j === i ? !v : v)))}
              className={`flex w-full items-center text-left ${hp ? "gap-2.5" : "justify-between gap-4"}`}
            >
              <span className={hp ? "flex-1 text-[15px] leading-[1.4] font-bold" : "min-w-0 flex-1 text-base font-bold"}>{t.q}</span>
              <img
                src={`${folder}${ya ? "minus" : "plus"}.svg`}
                alt=""
                width={hp ? 20 : 22}
                height={hp ? 20 : 22}
                className={hp ? (ya ? "self-start" : "") : "shrink-0"}
              />
            </button>
            <p className={`${ya ? "" : "hidden "}${hp ? "text-sm leading-normal" : "text-[15px] leading-[1.5]"} text-ink-2`}>
              {t.a(ukuran)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
