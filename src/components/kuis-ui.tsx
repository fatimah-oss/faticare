import Link from "next/link";
import type { ReactNode } from "react";
import { Jam } from "@/components/jam";
import { NavBawah, SidebarWeb } from "@/components/navigasi";

/* Kerangka halaman Kuis (kuis, kuis-1/2/3, kuis-hasil di faticare2):
   - HP     : latar merah 213px, topbar berwarna (logo putih, jam, lonceng, avatar), nav bawah aktif "Kuis"
   - Website: sidebar aktif "Kuis", latar merah 158px, judul putih
   Bisa dipakai dari server component maupun client component (tanpa data server). */

export function HalamanHp({
  judul,
  sub,
  lonceng,
  children,
}: {
  judul: ReactNode;
  sub: ReactNode;
  /** Tampilkan angka 1 di lonceng (ada kuis minggu ini yang belum dikerjakan). */
  lonceng: boolean;
  children: ReactNode;
}) {
  return (
    <main className="hp-frame relative flex flex-col bg-latar leading-[normal] lg:hidden">
      <div className="absolute inset-x-0 top-0 h-[213px] rounded-b-[28px] bg-red" aria-hidden="true" />

      <header className="relative flex items-center justify-between border-b border-line px-5 pt-3.5 pb-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <img src="/img/pita-kanker-topbar.svg" alt="" width={22} height={31} />
          <span className="text-[24px] font-extrabold tracking-[-0.48px] text-white">
            Fati<span className="text-lavender">Care</span>
          </span>
        </Link>
        <div className="flex items-center gap-2.5">
          <Jam className="text-[16px] font-extrabold text-white" />
          <Link
            href="/kuis"
            aria-label={lonceng ? "Notifikasi: ada kuis yang belum dikerjakan" : "Notifikasi"}
            className="relative flex size-10 items-center justify-center rounded-xl border-[1.5px] border-white"
          >
            <img src="/img/icon-bell-putih.svg" alt="" width={20} height={20} />
            {lonceng && (
              <span className="absolute -top-[7.5px] left-[24.5px] flex size-5 items-center justify-center rounded-[10px] border-2 border-white bg-red text-[11px] font-extrabold text-white">
                1
              </span>
            )}
          </Link>
          <Link href="/akun" aria-label="Akun" className="relative size-10 overflow-hidden rounded-[20px] bg-abu">
            <img src="/img/avatar-akun.svg" alt="" width={32} height={32} className="absolute top-2 left-1" />
          </Link>
        </div>
      </header>

      <section className="relative flex flex-1 flex-col gap-3.5 px-5 pt-5 pb-6">
        <div className="flex flex-col gap-1.5 text-white">
          <h1 className="text-[26px] font-extrabold tracking-[-0.26px]">{judul}</h1>
          <p className="text-[15px] leading-[1.5]">{sub}</p>
        </div>
        {children}
      </section>

      <NavBawah aktif="kuis" />
    </main>
  );
}

export function HalamanWeb({
  judul,
  sub,
  kecil = false,
  children,
}: {
  judul: ReactNode;
  sub: ReactNode;
  /** Judul dua baris (Kuis 2 & 3): h1 28px dan sub 17px seperti HTML asli. */
  kecil?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="web-frame web-skala hidden items-stretch bg-latar leading-[normal] lg:flex">
      <SidebarWeb aktif="kuis" />
      <div className="relative flex min-w-0 flex-1 flex-col gap-6 px-6 py-9 xl:px-10">
        <div className="absolute inset-x-0 top-0 h-[158px] rounded-b-[32px] bg-red" aria-hidden="true" />
        <div className="relative flex flex-col gap-1.5 text-white">
          <h1
            className={`${kecil ? "text-[28px]" : "text-[30px]"} font-extrabold tracking-[-0.34px] xl:text-[34px]`}
          >
            {judul}
          </h1>
          <p className={kecil ? "text-[17px]" : "text-base xl:text-[17px]"}>{sub}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Kartu "Tidak perlu terburu-buru". */
export function KartuTenang({ web = false, kecilPadding = false }: { web?: boolean; kecilPadding?: boolean }) {
  if (!web)
    return (
      <div className="flex flex-col gap-1 rounded-[18px] bg-lavender-soft p-4">
        <p className="text-[15px] font-extrabold">Tidak perlu terburu-buru</p>
        <p className="text-[13px] leading-[1.5]">
          Kuis ini tanpa batas waktu. Anda bisa berhenti dan melanjutkan kapan saja.
        </p>
      </div>
    );
  return (
    <div
      className={`flex flex-col gap-1.5 rounded-[22px] bg-lavender-soft ${kecilPadding ? "p-[22px]" : "p-5 xl:p-[22px]"}`}
    >
      <p className="text-lg font-extrabold xl:text-xl">Tidak perlu terburu-buru</p>
      <p className="text-[15px] leading-[1.5]">
        Kuis ini tanpa batas waktu. Anda bisa berhenti dan melanjutkan kapan saja.
      </p>
    </div>
  );
}

/** Garis kemajuan soal: hijau = sudah dijawab, oranye = soal sekarang, abu = belum. */
export function Indikator({
  jumlah,
  kini,
  terjawab,
  web = false,
}: {
  jumlah: number;
  kini: number;
  terjawab: (i: number) => boolean;
  web?: boolean;
}) {
  return (
    <div className={`flex ${web ? "gap-1.5" : "gap-[5px]"}`} aria-hidden="true">
      {Array.from({ length: jumlah }, (_, i) => {
        const warna = i === kini ? "bg-orange" : terjawab(i) ? "bg-teal" : "bg-cream";
        return <div key={i} className={`${web ? "h-2 w-5 rounded xl:w-7" : "h-1.5 flex-1 rounded-[3px]"} ${warna}`} />;
      })}
    </div>
  );
}

/** Tombol "Soal sebelumnya" (gaya tombol sekunder "Ke dashboard" di kuis-hasil.html).
    HP: ditaruh di bawah tombol merah (bertumpuk seperti tombol di kuis-hasil.html). */
export function TombolSebelumnya({ onClick, web = false }: { onClick: () => void; web?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-14 items-center justify-center rounded-2xl border-2 border-line bg-white px-7 font-bold whitespace-nowrap transition hover:bg-cream ${web ? "text-lg" : "text-[18px]"}`}
    >
      Soal sebelumnya
    </button>
  );
}

/** Tombol merah "Soal berikutnya" / "Lihat hasil". */
export function TombolLanjut({
  onClick,
  teks,
  sibuk = false,
  web = false,
}: {
  onClick: () => void;
  teks: string;
  sibuk?: boolean;
  web?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={sibuk}
      className={`flex h-14 items-center justify-center rounded-2xl bg-red px-7 font-bold whitespace-nowrap text-white transition hover:brightness-95 disabled:opacity-70 ${web ? "text-lg" : "text-[18px]"}`}
    >
      {sibuk ? "Menyimpan…" : teks}
    </button>
  );
}

/** Kartu pengganti isi kuis: kuis terkunci / belum ada hasil. */
export function KartuInfo({
  judul,
  isi,
  web = false,
  gembok = true,
}: {
  judul: string;
  isi: ReactNode;
  web?: boolean;
  /** Ikon gembok (kuis terkunci). */
  gembok?: boolean;
}) {
  if (!web)
    return (
      <div className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-[18px]">
        {gembok && (
          <div className="flex size-12 items-center justify-center rounded-2xl bg-cream">
            <img src="/img/daftar-icon-lock.svg" alt="" width={24} height={24} />
          </div>
        )}
        <h2 className="text-[20px] font-extrabold">{judul}</h2>
        <p className="text-[14px] leading-[1.5] text-ink-2">{isi}</p>
        <Link
          href="/kuis"
          className="flex h-14 items-center justify-center rounded-2xl bg-red px-7 text-[18px] font-bold text-white transition hover:brightness-95"
        >
          Kembali ke daftar kuis
        </Link>
      </div>
    );
  return (
    <div className="relative flex items-start gap-5 xl:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-5 rounded-[26px] border border-line bg-white px-7 py-8 xl:px-11 xl:py-9">
        {gembok && (
          <div className="flex size-14 items-center justify-center rounded-2xl bg-cream">
            <img src="/img/daftar-icon-lock.svg" alt="" width={28} height={28} />
          </div>
        )}
        <h2 className="text-[24px] font-extrabold xl:text-[26px]">{judul}</h2>
        <p className="max-w-[640px] text-base leading-[1.5] text-ink-2">{isi}</p>
        <div className="flex">
          <Link
            href="/kuis"
            className="flex h-14 items-center justify-center rounded-2xl bg-red px-7 text-lg font-bold text-white transition hover:brightness-95"
          >
            Kembali ke daftar kuis
          </Link>
        </div>
      </div>
      <aside className="flex w-[260px] shrink-0 flex-col gap-4 xl:w-[320px]">
        <KartuTenang web />
      </aside>
    </div>
  );
}

/** Halaman lengkap (HP + Web) untuk kuis yang belum terbuka. */
export function KuisTerkunci({ n, judul, lonceng }: { n: number; judul: string; lonceng: boolean }) {
  const isi = `Kuis ${n} terbuka otomatis saat Anda memasuki minggu ke-${n} program. Sambil menunggu, Anda bisa membaca materi di menu Belajar.`;
  return (
    <>
      <HalamanHp judul={judul} sub="Kuis ini belum terbuka." lonceng={lonceng}>
        <KartuInfo judul={`Kuis ini terbuka di minggu ke-${n}`} isi={isi} />
      </HalamanHp>
      <HalamanWeb judul={judul} sub="Kuis ini belum terbuka.">
        <KartuInfo web judul={`Kuis ini terbuka di minggu ke-${n}`} isi={isi} />
      </HalamanWeb>
    </>
  );
}
