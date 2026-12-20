"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { catatModul } from "@/app/(pasien)/actions";

/* Bagian interaktif halaman modul (pengganti <script> di faticare2/modul-*.html). */

/** Catat "dibuka" sekali saat halaman modul dimuat (pengganti FatiAPI.catatModul(n, 'dibuka')). */
export function CatatDibuka({ n }: { n: number }) {
  const sudah = useRef(false);
  useEffect(() => {
    if (sudah.current) return;
    sudah.current = true;
    catatModul(n, "dibuka").catch(() => {});
  }, [n]);
  return null;
}

/** Catat "selesai" lalu pindah. Bila penyimpanan lambat/gagal, pasien tetap dipindah setelah 4 detik. */
function catatLaluPergi(n: number, pergi: () => void) {
  let beres = false;
  const lanjut = () => {
    if (beres) return;
    beres = true;
    pergi();
  };
  const batas = window.setTimeout(lanjut, 4000);
  catatModul(n, "selesai")
    .catch(() => null)
    .finally(() => {
      window.clearTimeout(batas);
      lanjut();
    });
}

/**
 * Tautan "Lanjut" ke modul berikutnya: catat modul `n` selesai dulu, lalu pindah.
 * Bila modul tujuan masih terkunci, pasien diarahkan ke /belajar.
 */
export function TautanLanjut({
  n,
  href,
  terbuka,
  className,
  children,
}: {
  n: number;
  href: string;
  terbuka: boolean;
  className: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [menyimpan, setMenyimpan] = useState(false);
  const tujuan = terbuka ? href : "/belajar";
  return (
    <Link
      href={tujuan}
      aria-busy={menyimpan || undefined}
      className={`${className} ${menyimpan ? "pointer-events-none opacity-80" : ""}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        if (menyimpan) return;
        setMenyimpan(true);
        catatLaluPergi(n, () => router.push(tujuan));
      }}
    >
      {children}
    </Link>
  );
}

/** Progres baca (HP): segmen merah bertambah mengikuti posisi gulir. */
export function ProgresBaca({ jumlah = 7 }: { jumlah?: number }) {
  const [isi, setIsi] = useState(1);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 1;
      setIsi(Math.max(1, Math.ceil(p * jumlah)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [jumlah]);
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: jumlah }, (_, i) => (
        <span key={i} className={`h-[5px] flex-1 rounded-[3px] ${i < isi ? "bg-red" : "bg-cream"}`} />
      ))}
    </div>
  );
}

type ButirIsi = { href: string; label: string };

/**
 * Daftar "Isi materi" (Web): sorot butir sesuai bagian yang sedang dibaca.
 * - cara "klik" (Modul 1): bagian yang judulnya sudah lewat 140px dari atas; butir yang diklik dihormati.
 * - cara "layar" (Modul 2): bagian yang judulnya sudah melewati 40% tinggi layar.
 */
export function IsiMateri({
  butir,
  cara,
  className,
}: {
  butir: ButirIsi[];
  cara: "klik" | "layar";
  className: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const dipilih = useRef<number | null>(null);
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    const atas = (href: string) => document.querySelector(href)?.getBoundingClientRect().top ?? Infinity;
    const update = () => {
      if (!nav.current?.offsetParent) return; // tampilan Web sedang tersembunyi
      const akhir = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (cara === "layar") {
        let pilih = 0;
        butir.forEach((b, i) => {
          if (atas(b.href) <= window.innerHeight * 0.4) pilih = i;
        });
        setAktif(akhir ? butir.length - 1 : pilih);
        return;
      }
      if (akhir && dipilih.current !== null) return setAktif(dipilih.current);
      let target = butir[0].href;
      if (akhir) {
        target = butir[butir.length - 1].href;
      } else {
        let terbaik = -Infinity;
        butir.forEach((b) => {
          const t = atas(b.href);
          if (t <= 140 && t > terbaik) {
            terbaik = t;
            target = b.href;
          }
        });
      }
      // Pertahankan butir yang diklik bila menunjuk bagian yang sama.
      if (dipilih.current !== null && butir[dipilih.current].href === target) return setAktif(dipilih.current);
      dipilih.current = null;
      setAktif(Math.max(0, butir.findIndex((b) => b.href === target)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [butir, cara]);

  return (
    <nav ref={nav} className={className} aria-label="Isi materi">
      <p className="text-[15px] font-extrabold">Isi materi</p>
      {butir.map((b, i) => {
        const ya = i === aktif;
        return (
          <a
            key={i}
            href={b.href}
            aria-current={ya ? (cara === "klik" ? "location" : "true") : undefined}
            onClick={() => {
              if (cara !== "klik") return;
              dipilih.current = i;
              setAktif(i);
            }}
            className={`rounded-[10px] px-3 py-2.5 text-sm font-semibold transition ${ya ? "bg-[#feeee8] text-ink" : "text-ink-2 hover:bg-cream"}`}
          >
            {b.label}
          </a>
        );
      })}
    </nav>
  );
}

/* ---------- Modul 3: pilihan gerakan latihan ---------- */

const LATIHAN = [
  {
    judul: "Memutar bahu",
    desc: "Mengurangi ketegangan dan membantu melancarkan peredaran darah.",
    img: "/img/web/modul3-ilustrasi-memutar-bahu-pmr.svg",
    langkah: [
      "Duduk dengan posisi nyaman dan rileks.",
      "Putar bahu ke depan perlahan sebanyak 5–10 putaran perlahan.",
      "Ulangi dengan memutar bahu ke belakang sebanyak 5–10 putaran perlahan.",
    ],
  },
  {
    judul: "Mengangkat tangan",
    desc: "Melemaskan otot lengan dan bahu, serta membantu napas terasa lebih lega.",
    img: "/img/web/modul3-ilustrasi-mengangkat-tangan.svg",
    langkah: [
      "Duduk tegak bersandar dan kedua kaki menapak di lantai.",
      "Angkat kedua tangan perlahan ke atas sambil menarik napas.",
      "Turunkan tangan perlahan sambil membuang napas. Ulangi 5–10 kali.",
    ],
  },
  {
    judul: "Menekuk kaki santai",
    desc: "Menjaga kelenturan sendi lutut dan membantu melancarkan aliran darah di kaki.",
    img: "/img/web/modul3-ilustrasi-menekuk-kaki.svg",
    langkah: [
      "Duduk di kursi dengan kedua kaki menapak di lantai.",
      "Luruskan satu kaki ke arah lantai hingga lurus, tahan 3 detik, lalu tekuk kembali.",
      "Lakukan bergantian kiri dan kanan, masing-masing 5–10 kali.",
    ],
  },
] as const;

const CHIP = ["1. Memutar bahu", "2. Mengangkat tangan", "3. Menekuk kaki santai"];

/**
 * HP-06 / Web-06: kedua tata letak Modul 3 berbagi satu pilihan gerakan.
 * Modul dicatat "selesai" setelah ketiga gerakan dilihat.
 */
export function LatihanModul3({ navBawah, sidebar }: { navBawah: ReactNode; sidebar: ReactNode }) {
  const [idx, setIdx] = useState(0);
  const [dilihat, setDilihat] = useState<ReadonlySet<number>>(() => new Set([0]));
  const tercatat = useRef(false);
  const d = LATIHAN[idx];
  const alt = `Ilustrasi gerakan ${d.judul.toLowerCase()}`;

  useEffect(() => {
    if (dilihat.size < LATIHAN.length || tercatat.current) return;
    tercatat.current = true;
    catatModul(3, "selesai").catch(() => {});
  }, [dilihat]);

  const pilih = (i: number) => {
    setIdx(i);
    setDilihat((s) => (s.has(i) ? s : new Set(s).add(i)));
  };

  return (
    <>
      {/* HP-06 Modul 3 - Latihan fisik ringan */}
      <main className="hp-frame flex flex-col bg-latar lg:hidden">
        <div className="relative">
          <div className="absolute inset-x-0 top-0 -bottom-2 rounded-b-[28px] bg-teal" aria-hidden="true" />
          <header className="relative flex items-center gap-3 border-b border-line px-5 py-3.5">
            <Link href="/belajar" className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-line" aria-label="Kembali">
              <img src="/img/icon-back-putih.svg" alt="" width={22} height={22} />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-white">
              <p className="text-[13px]">Belajar 3</p>
              <p className="text-base font-extrabold">Bergerak Perlahan</p>
            </div>
            <Link href="/belajar" className="shrink-0" aria-label="Daftar modul">
              <img src="/img/icon-list-putih.svg" alt="" width={22} height={22} />
            </Link>
          </header>
        </div>

        <section className="relative flex flex-1 flex-col gap-4 px-5 pt-4 pb-7">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[26px] font-extrabold tracking-[-0.26px]">Bergerak Perlahan</h1>
            <p className="text-[15px] leading-normal text-ink-2">Mari mulai latihan ringan sesuai kemampuan tubuh Anda hari ini.</p>
          </div>

          {/* Pilihan gerakan (geser) */}
          <div
            className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Pilihan gerakan"
          >
            {CHIP.map((c, i) => (
              <button
                key={c}
                type="button"
                aria-pressed={i === idx}
                onClick={() => pilih(i)}
                className={`shrink-0 rounded-full px-3.5 py-2.5 text-sm font-bold whitespace-nowrap ${i === idx ? "border-2 border-teal bg-teal-soft" : "border border-line bg-white"}`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex h-60 items-center justify-center rounded-[20px] bg-teal-soft">
            <img src={d.img} alt={alt} width={228} height={216} className="h-auto w-[300px] max-w-full" />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-extrabold">{d.judul}</h2>
            <p className="text-sm leading-normal text-ink-2">{d.desc}</p>
          </div>

          <ol className="flex flex-col gap-2.5">
            {d.langkah.map((l, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[15px] border border-orange bg-[#feeee8] text-sm font-extrabold text-orange-dark">
                  {i + 1}
                </span>
                <p className="flex-1 pt-1 text-[15px] leading-normal">{l}</p>
              </li>
            ))}
          </ol>

          <div className="rounded-2xl border border-line bg-[#fafaf9] px-3.5 py-3">
            <p className="text-sm leading-normal">
              Manfaat: aktivitas fisik ringan membantu mengurangi rasa lelah, menjaga kekuatan otot, dan memperbaiki suasana hati.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-red-soft px-3.5 py-3">
            <img src="/img/icon-alert-merah.svg" alt="" width={20} height={20} className="shrink-0" />
            <p className="flex-1 text-sm leading-normal">Hentikan dan beristirahat jika merasa pusing, sesak napas, nyeri, atau mual memuncak.</p>
          </div>
        </section>

        {navBawah}
      </main>

      {/* Web-06 Modul 3 - Latihan fisik ringan (Website · Desktop, >= 1024px) */}
      <div className="web-frame hidden h-dvh items-stretch overflow-hidden bg-latar lg:flex">
        {sidebar}

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-[clamp(10px,2vh,20px)] px-6 py-[clamp(16px,3.2vh,32px)] xl:px-12">
          <div className="absolute inset-x-0 top-0 h-[clamp(128px,20vh,192px)] rounded-b-[32px] bg-teal" aria-hidden="true" />

          <p className="relative text-[clamp(12px,1.6vh,14px)] font-semibold whitespace-pre text-white">
            <Link href="/belajar" className="hover:underline">
              Belajar
            </Link>
            {"  /  Bergerak Perlahan"}
          </p>

          <div className="relative flex flex-col gap-[clamp(2px,0.6vh,6px)] text-white">
            <h1 className="text-[clamp(24px,3.6vh,34px)] leading-tight font-extrabold tracking-[-0.34px]">Bergerak Perlahan</h1>
            <p className="text-[clamp(14px,1.8vh,17px)]">Mari mulai latihan ringan sesuai kemampuan tubuh Anda hari ini.</p>
          </div>

          <div className="relative flex gap-2.5" role="group" aria-label="Pilihan gerakan">
            {CHIP.map((c, i) => (
              <button
                key={c}
                type="button"
                aria-pressed={i === idx}
                onClick={() => pilih(i)}
                className={`min-w-0 flex-1 rounded-[14px] border-2 px-3 py-[clamp(8px,1.4vh,12px)] text-sm font-bold whitespace-nowrap transition ${i === idx ? "border-teal bg-teal-soft" : "border-line bg-white hover:bg-cream"}`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="relative flex min-h-0 flex-1 items-stretch gap-5 xl:gap-6">
            <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center rounded-3xl bg-teal-soft p-[clamp(12px,2.4vh,24px)]">
              <img src={d.img} alt={alt} width={380} height={360} className="h-full w-full max-w-[560px] object-contain" />
            </div>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-[clamp(8px,1.6vh,18px)] overflow-y-auto pr-1">
              <div className="flex flex-col gap-1">
                <h2 className="text-[clamp(20px,3vh,26px)] leading-tight font-extrabold tracking-[-0.26px]">{d.judul}</h2>
                <p className="text-[clamp(13px,1.7vh,16px)] leading-normal text-ink-2">{d.desc}</p>
              </div>

              <ol className="flex flex-col gap-[clamp(6px,1.2vh,12px)]">
                {d.langkah.map((l, i) => (
                  <li key={i} className="flex items-start gap-3.5">
                    <span className="flex size-[clamp(26px,3.8vh,34px)] shrink-0 items-center justify-center rounded-full bg-orange text-[15px] font-extrabold">
                      {i + 1}
                    </span>
                    <p className="min-w-0 flex-1 pt-[3px] text-[clamp(14px,1.9vh,17px)] leading-normal">{l}</p>
                  </li>
                ))}
              </ol>

              <div className="rounded-[18px] border border-line bg-paper px-[18px] py-[clamp(8px,1.4vh,14px)]">
                <p className="text-[clamp(13px,1.6vh,15px)] leading-normal">
                  Manfaat: aktivitas fisik ringan membantu mengurangi rasa lelah, menjaga kekuatan otot, dan memperbaiki suasana hati.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-[18px] bg-red-soft px-[18px] py-[clamp(8px,1.4vh,16px)]">
                <img src="/img/web/modul3-icon-alert.svg" alt="" width={22} height={22} className="shrink-0" />
                <p className="min-w-0 flex-1 text-[clamp(13px,1.6vh,15px)] leading-normal">
                  Hentikan dan beristirahat jika merasa pusing, sesak napas, nyeri, atau mual memuncak.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
