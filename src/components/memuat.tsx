"use client";

import { usePathname } from "next/navigation";
import { NavBawah, SidebarWeb, type MenuAktif } from "@/components/navigasi";

/* Kerangka "shimmer" saat isi halaman pasien dimuat dari database.
   Navigasi (bilah bawah HP / sidebar Website) tetap tampil seperti biasa; hanya isi halaman
   yang diganti kotak-kotak berkilau, mengikuti susunan kartu desain FatiCare. */

function menuAktif(path: string): MenuAktif {
  if (path.startsWith("/dashboard")) return "dashboard";
  if (path.startsWith("/belajar") || path.startsWith("/modul")) return "belajar";
  if (path.startsWith("/kuis")) return "kuis";
  if (path.startsWith("/bantuan")) return "bantuan";
  if (path.startsWith("/akun")) return "akun";
  return null;
}

/** Satu kotak berkilau. */
function K({ className = "" }: { className?: string }) {
  return <div className={`shimmer ${className}`} />;
}

/** Kartu putih berisi beberapa baris berkilau. */
function KartuKerangka({ baris = 3, className = "" }: { baris?: number; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 rounded-[22px] border border-line bg-white p-4 ${className}`}>
      <K className="h-5 w-2/5 rounded-md" />
      {Array.from({ length: baris }, (_, i) => (
        <K key={i} className="h-12 rounded-[14px]" />
      ))}
    </div>
  );
}

export function Memuat() {
  const aktif = menuAktif(usePathname() ?? "");
  return (
    <div role="status" aria-busy="true" aria-label="Memuat halaman">
      {/* HP */}
      <main className="hp-frame relative flex flex-col bg-latar lg:hidden">
        <div className="absolute inset-x-0 top-0 h-[203px] rounded-b-[28px] bg-teal" aria-hidden="true" />
        <header className="relative flex items-center justify-between border-b border-line px-5 pt-[14px] pb-3">
          <K className="shimmer-gelap h-8 w-32 rounded-lg" />
          <K className="shimmer-gelap size-10 rounded-full" />
        </header>
        <div className="relative flex flex-1 flex-col gap-4 px-5 pt-[18px] pb-6">
          <div className="flex flex-col gap-2.5 rounded-[26px] bg-white p-5 shadow-[0_4px_16px_0_rgba(59,36,23,0.08)]">
            <K className="h-6 w-3/4 rounded-md" />
            <K className="h-4 w-full rounded" />
            <K className="h-4 w-5/6 rounded" />
            <K className="mt-2 h-12 w-[210px] rounded-2xl" />
          </div>
          <div className="flex gap-3">
            <K className="h-[104px] flex-1 rounded-[20px]" />
            <K className="h-[104px] flex-1 rounded-[20px]" />
          </div>
          <KartuKerangka baris={3} />
        </div>
        <NavBawah aktif={aktif} />
      </main>

      {/* Website */}
      <div className="web-frame web-skala hidden items-stretch bg-latar lg:flex">
        <SidebarWeb aktif={aktif} />
        <div className="relative flex min-w-0 flex-1 flex-col gap-6 px-6 py-7 xl:px-8">
          <div className="absolute inset-x-0 top-0 h-[132px] rounded-b-[32px] bg-teal" aria-hidden="true" />
          <div className="relative flex items-center gap-4">
            <K className="h-[52px] flex-1 rounded-[14px] bg-white" />
            <K className="h-[52px] w-48 rounded-[14px] bg-white" />
          </div>
          <div className="relative flex flex-col gap-3 rounded-[28px] bg-white px-9 py-8 shadow-[0_4px_16px_0_rgba(59,36,23,0.08)]">
            <K className="h-9 w-2/5 rounded-lg" />
            <K className="h-5 w-3/4 rounded" />
            <K className="h-5 w-2/3 rounded" />
            <div className="flex gap-3 pt-2.5">
              <K className="h-14 w-44 rounded-2xl" />
              <K className="h-14 w-44 rounded-2xl" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 xl:gap-4">
            <K className="h-[120px] rounded-[20px]" />
            <K className="h-[120px] rounded-[20px]" />
            <K className="h-[120px] rounded-[20px]" />
          </div>
          <KartuKerangka baris={3} className="rounded-3xl p-6" />
        </div>
      </div>
      <span className="sr-only">Memuat…</span>
    </div>
  );
}
