import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Jam } from "@/components/jam";
import { Memuat } from "@/components/memuat";
import { getPasien, getProgram } from "@/lib/pasien";
import { AlihkanLayarLebar, FormBiodataHp, FormBiodataWeb } from "./form-biodata";

export const metadata: Metadata = { title: "Biodata Pasien" };

/* HP-11 / Web-11 Biodata Pasien (dari faticare2/biodata.html). */
export default function BiodataPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <Biodata />
    </Suspense>
  );
}

async function Biodata() {
  const [{ profil, biodata }, program] = await Promise.all([getPasien(), getProgram()]);
  // Lencana lonceng: ada kuis minggu ini yang belum dikerjakan (sama seperti pemberitahuan di Beranda).
  const notif = !program.kuisMingguIni.ada;

  return (
    <>
      <AlihkanLayarLebar />

      {/* HP-11 Biodata Pasien (bottom sheet di atas Dashboard) */}
      <main className="hp-frame relative flex flex-col bg-latar lg:hidden">
        {/* Topbar HP · Putih (latar, tertutup overlay) */}
        <header className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-line bg-white px-5 pt-[14px] pb-3">
          <div className="flex items-center gap-2">
            <img src="/img/pita-kanker-topbar.svg" alt="" width={22} height={31} />
            <span className="text-2xl font-extrabold tracking-[-0.48px]">
              <span className="text-teal">Fati</span>
              <span className="text-red">Care</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Jam className="text-base font-extrabold" />
            <div className="relative flex size-10 items-center justify-center rounded-full border-[1.5px] border-line bg-white">
              <img src="/img/icon-bell.svg" alt="" width={20} height={20} />
              {notif && (
                <span className="absolute -top-[7.5px] left-[24.5px] flex size-5 items-center justify-center rounded-[10px] border-2 border-white bg-red text-[11px] font-extrabold text-white">
                  1
                </span>
              )}
            </div>
            <div className="relative size-10 overflow-hidden rounded-full bg-abu">
              <img src="/img/avatar-akun.svg" alt="" width={32} height={32} className="absolute top-2 left-1" />
            </div>
          </div>
        </header>

        {/* Overlay: ketuk untuk menutup */}
        <Link href="/dashboard" aria-label="Tutup" className="absolute inset-0 bg-ink/60" />

        <FormBiodataHp biodata={biodata} namaAkun={profil.nama} />
      </main>

      {/* Web-11 Biodata Pasien (>= 1024px): modal. Biasanya langsung dialihkan ke dialog di Dashboard. */}
      <div className="web-frame web-skala relative hidden items-start justify-center bg-latar lg:flex">
        {/* Overlay: klik untuk menutup */}
        <Link href="/dashboard" aria-label="Tutup" className="fixed inset-0 bg-ink/60" />
        <FormBiodataWeb biodata={biodata} namaAkun={profil.nama} />
      </div>
    </>
  );
}
