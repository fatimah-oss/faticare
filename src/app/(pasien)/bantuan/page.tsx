import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Jam } from "@/components/jam";
import { NavBawah, SidebarWeb } from "@/components/navigasi";
import { getProgram } from "@/lib/pasien";
import { Faq } from "./faq";

export const metadata: Metadata = { title: "Bantuan" };

/* HP-10 / Web-10 Bantuan (dari faticare2/bantuan.html). Isi statis; nomor telepon sesuai HTML asli. */

const TELEPON = "tel:0274444715";
const NOMOR = "(0274) 444715";
const TANDA_BAHAYA = [
  "Demam 38°C atau lebih",
  "Sesak napas atau nyeri dada",
  "Pusing berat atau pingsan",
  "Lelah tiba-tiba jauh lebih berat",
  "Perdarahan yang tidak berhenti",
  "Muntah terus, tidak bisa minum",
];

export default function BantuanPage() {
  return (
    <>
      <TampilanHp />
      <TampilanWeb />
    </>
  );
}

/** Lencana "1" di lonceng: tampil bila kuis minggu ini sudah dibuka tetapi belum dikerjakan. */
async function LencanaNotif() {
  const { kuisMingguIni } = await getProgram();
  if (kuisMingguIni.ada) return null;
  return (
    <span className="absolute -top-[7.5px] left-[24.5px] flex size-5 items-center justify-center rounded-[10px] border-2 border-white bg-red text-[11px] font-extrabold text-white">
      1
    </span>
  );
}

/* ---------- HP-10 ---------- */
function TampilanHp() {
  return (
    <main className="hp-frame relative flex flex-col bg-latar lg:hidden">
      <div className="absolute inset-x-0 top-0 h-[236px] rounded-b-[28px] bg-teal" aria-hidden="true" />

      {/* Topbar HP · Berwarna */}
      <header className="relative flex items-center justify-between border-b border-line px-5 pt-[14px] pb-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <img src="/img/pita-kanker-topbar.svg" alt="" width={22} height={31} />
          <span className="text-2xl font-extrabold tracking-[-0.48px] text-white">
            Fati<span className="text-lavender">Care</span>
          </span>
        </Link>
        <div className="flex items-center gap-2.5">
          <Jam className="text-base font-extrabold text-white" />
          <Link
            href="/kuis"
            aria-label="Notifikasi"
            className="relative flex size-10 items-center justify-center rounded-xl border-[1.5px] border-white"
          >
            <img src="/img/icon-bell-putih.svg" alt="" width={20} height={20} />
            <Suspense fallback={null}>
              <LencanaNotif />
            </Suspense>
          </Link>
          <Link href="/akun" aria-label="Akun" className="relative size-10 overflow-hidden rounded-full bg-abu">
            <img src="/img/avatar-akun.svg" alt="" width={32} height={32} className="absolute top-2 left-1" />
          </Link>
        </div>
      </header>

      <div className="relative flex flex-1 flex-col gap-3.5 px-5 pt-5 pb-6">
        <div className="flex flex-col gap-1.5 text-white">
          <h1 className="text-[26px] font-extrabold tracking-[-0.26px]">Bantuan</h1>
          <p className="text-[15px] leading-normal">Hubungi tim kesehatan Anda kapan pun ada yang terasa tidak biasa.</p>
        </div>

        {/* Darurat */}
        <a
          href={TELEPON}
          className="flex items-center gap-3.5 rounded-[20px] border border-red bg-red-soft p-4 transition hover:brightness-[.98]"
        >
          <div className="flex size-12 shrink-0 items-center justify-center rounded-3xl bg-red">
            <img src="/img/icon-phone-putih.svg" alt="" width={22} height={22} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-sm font-bold">Darurat</p>
            <p className="text-[28px] font-extrabold whitespace-nowrap text-red">{NOMOR}</p>
            <p className="text-[13px] text-ink-2">
              RSPAU dr. S. Hardjolukito. Untuk keadaan darurat, hubungi nomor ini atau datang ke IGD.
            </p>
          </div>
        </a>

        {/* Perawat onkologi */}
        <div className="flex flex-col gap-1 rounded-[20px] bg-teal-soft p-4">
          <p className="text-[15px] font-extrabold">Perawat onkologi</p>
          <p className="text-lg font-extrabold">Ruang Camar</p>
          <p className="text-[13px] text-ink-2">Senin–Sabtu, 08.00–15.00 WIB</p>
        </div>

        {/* Tanda bahaya */}
        <div className="flex flex-col gap-2 rounded-[20px] bg-red-soft p-4">
          <p className="text-base font-extrabold">Segera hubungi tim kesehatan jika:</p>
          <ul className="flex flex-col gap-2">
            {TANDA_BAHAYA.map((t) => (
              <li key={t} className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2.5">
                <img src="/img/icon-alertc-merah.svg" alt="" width={18} height={18} />
                <span className="flex-1 text-sm font-semibold">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pertanyaan umum (accordion) */}
        <h2 className="text-[17px] font-extrabold">Pertanyaan umum</h2>
        <Faq ukuran="hp" />
      </div>

      <NavBawah aktif="bantuan" />
    </main>
  );
}

/* ---------- Web-10 ---------- */
function TampilanWeb() {
  return (
    <div className="web-frame web-skala hidden items-stretch bg-latar leading-[normal] lg:flex">
      <SidebarWeb aktif="bantuan" />

      <div className="relative flex min-w-0 flex-1 flex-col gap-6 px-6 py-9 xl:px-10">
        <div className="absolute inset-x-0 top-0 h-[158px] rounded-b-[32px] bg-teal" aria-hidden="true" />

        {/* Judul halaman */}
        <div className="relative flex flex-col gap-1.5 text-white">
          <h1 className="text-[28px] font-extrabold tracking-[-0.34px] xl:text-[34px]">Bantuan dan informasi kesehatan</h1>
          <p className="text-[17px]">Hubungi tim kesehatan Anda kapan pun ada yang terasa tidak biasa.</p>
        </div>

        {/* Kontak */}
        <div className="relative flex items-stretch gap-4">
          <a
            href={TELEPON}
            className="flex min-w-0 flex-1 flex-col gap-2.5 rounded-[22px] border border-red bg-red-soft p-[22px] transition hover:brightness-[.98]"
          >
            <span className="flex items-center gap-2.5">
              <img src="/img/web/bantuan-icon-phone-merah.svg" alt="" width={22} height={22} />
              <span className="text-[19px] font-extrabold">Darurat</span>
            </span>
            <span className="text-[34px] font-extrabold whitespace-nowrap text-red xl:text-[40px]">{NOMOR}</span>
            <span className="text-[15px] leading-[1.5]">
              RSPAU dr. S. Hardjolukito. Untuk keadaan darurat, segera hubungi nomor ini atau datang ke IGD.
            </span>
          </a>
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 rounded-[22px] bg-teal-soft p-[22px]">
            <p className="text-[19px] font-extrabold">Perawat onkologi</p>
            <p className="text-[22px] font-extrabold">Ruang Camar</p>
            <p className="text-[15px] leading-[1.5]">Senin–Sabtu, 08.00–15.00 WIB</p>
          </div>
        </div>

        {/* Tanda bahaya */}
        <div className="flex flex-col gap-3.5 rounded-3xl bg-red-soft p-6">
          <h2 className="text-xl font-extrabold">Segera hubungi tim kesehatan jika Anda mengalami:</h2>
          <ul className="grid grid-cols-2 gap-2.5 xl:grid-cols-3">
            {TANDA_BAHAYA.map((t) => (
              <li key={t} className="flex items-center gap-2.5 rounded-[14px] bg-white px-3.5 py-3">
                <img src="/img/web/bantuan-icon-alertc-merah.svg" alt="" width={20} height={20} className="shrink-0" />
                <span className="min-w-0 flex-1 text-[15px] font-semibold">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pertanyaan umum (accordion) */}
        <Faq ukuran="web" />
      </div>
    </div>
  );
}
