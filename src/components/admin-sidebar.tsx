"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { keluarAdmin } from "@/app/admin/actions";
import { Ikon, type NamaIkon } from "@/components/admin-ui";

/* Sidebar admin (Website) + menu ringkas di layar kecil, dari sidebar() di faticare2/assets/js/admin.js. */

const MENU: [NamaIkon, string, string][] = [
  ["pantau", "/admin", "Pemantauan pasien"],
  ["pasien", "/admin/pasien", "Daftar pasien"],
  ["kuis", "/admin/kuis", "Hasil kuis mingguan"],
  ["jadwal", "/admin/jadwal", "Jadwal & notifikasi"],
];

function menuAktif(path: string): NamaIkon | null {
  if (path === "/admin") return "pantau";
  if (path.startsWith("/admin/pasien")) return "pasien";
  if (path.startsWith("/admin/kuis")) return "kuis";
  if (path.startsWith("/admin/jadwal")) return "jadwal";
  return null;
}

function TautanMenu({ m, aktif, kecil }: { m: [NamaIkon, string, string]; aktif: NamaIkon | null; kecil?: boolean }) {
  const on = m[0] === aktif;
  return (
    <Link
      href={m[1]}
      aria-current={on ? "page" : undefined}
      className={`${kecil ? "shrink-0 " : "w-full "}flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm whitespace-nowrap transition ${
        on ? "bg-teal-soft text-teal-dark font-bold" : "text-ink-2 font-semibold hover:bg-cream"
      }`}
    >
      <Ikon nama={m[0]} />
      <span>{m[2]}</span>
    </Link>
  );
}

/** `nama`: nama admin yang sedang masuk (boleh berupa elemen yang di-stream). */
export function AdminSidebar({ aktif, nama }: { aktif: NamaIkon | null; nama: ReactNode }) {
  return (
    <>
      <nav className="hidden lg:flex web-sidebar shrink-0 w-[240px] bg-white flex-col gap-1.5 px-4 pt-6 pb-6" aria-label="Menu admin">
        <Link href="/admin" className="flex items-center gap-2 pl-2 pb-6">
          <img src="/img/web/pita-kanker-sidebar.svg" alt="" width={30} height={42} />
          <span className="text-lg font-extrabold">FatiCare Admin</span>
        </Link>
        {MENU.map((m) => (
          <TautanMenu key={m[0]} m={m} aktif={aktif} />
        ))}
        <div className="mt-auto flex flex-col gap-1">
          {nama}
          <form action={keluarAdmin}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-ink-2 hover:bg-cream transition"
            >
              <Ikon nama="keluar" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </nav>
      {/* Menu ringkas untuk layar kecil */}
      <div className="lg:hidden sticky top-0 z-20 bg-white border-b border-line">
        <div className="flex items-center justify-between px-4 pt-3">
          <Link href="/admin" className="flex items-center gap-2">
            <img src="/img/web/pita-kanker-sidebar.svg" alt="" width={20} height={28} />
            <span className="font-extrabold">FatiCare Admin</span>
          </Link>
          <form action={keluarAdmin}>
            <button type="submit" className="text-sm font-bold text-red">
              Keluar
            </button>
          </form>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 py-2" aria-label="Menu admin">
          {MENU.map((m) => (
            <TautanMenu key={m[0]} m={m} aktif={aktif} kecil />
          ))}
        </nav>
      </div>
    </>
  );
}

/** Sidebar dengan menu aktif dari URL. Bungkus dengan Suspense (rute /admin/pasien/[id] dinamis). */
export function AdminSidebarAktif({ nama }: { nama: ReactNode }) {
  const path = usePathname();
  return <AdminSidebar aktif={menuAktif(path)} nama={nama} />;
}
