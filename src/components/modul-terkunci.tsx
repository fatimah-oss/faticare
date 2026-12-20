import Link from "next/link";
import { NavBawah, SidebarWeb } from "@/components/navigasi";

/* Halaman pengganti bila modul dibuka lewat URL sebelum minggunya tiba.
   Tidak ada di faticare2; gayanya mengikuti kepala modul dan kartu "Jadwal buka modul" di belajar.html. */
export function ModulTerkunci({ n, judul }: { n: number; judul: string }) {
  const pesan = `Modul ini terbuka di minggu ke-${n}`;
  const isi =
    "Modul dibuka bertahap selama 3 minggu intervensi: Minggu 1 Modul 1, Minggu 2 Modul 2, Minggu 3 Modul 3. Sambil menunggu, Anda bisa mengulang materi yang sudah terbuka.";
  return (
    <>
      <main className="hp-frame flex flex-col bg-latar lg:hidden">
        <div className="relative">
          <div className="absolute inset-x-0 top-0 -bottom-2 rounded-b-[28px] bg-teal" aria-hidden="true" />
          <header className="relative flex items-center gap-3 border-b border-line px-5 py-3.5">
            <Link href="/belajar" className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-line" aria-label="Kembali">
              <img src="/img/icon-back-putih.svg" alt="" width={22} height={22} />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-white">
              <p className="text-[13px]">Belajar {n}</p>
              <p className="text-base font-extrabold">{judul}</p>
            </div>
            <Link href="/belajar" className="shrink-0" aria-label="Daftar modul">
              <img src="/img/icon-list-putih.svg" alt="" width={22} height={22} />
            </Link>
          </header>
        </div>

        <section className="relative flex flex-1 flex-col gap-3.5 px-5 pt-6 pb-7">
          <div className="flex items-start gap-3.5 rounded-[20px] border border-line bg-white p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-cream">
              <img src="/img/web/akun-icon-lock.svg" alt="" width={22} height={22} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h1 className="text-base leading-[1.3] font-extrabold">{pesan}</h1>
              <p className="text-sm leading-[1.45] text-ink-2">{isi}</p>
              <p className="flex items-center gap-2.5 pt-1.5">
                <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-bold text-ink-2">Terkunci</span>
                <span className="text-[13px] font-bold text-ink-2">Minggu {n}</span>
              </p>
            </div>
          </div>
          <Link
            href="/belajar"
            className="flex h-14 items-center justify-center rounded-2xl bg-red px-7 text-lg font-bold text-white transition hover:brightness-95"
          >
            Kembali ke Belajar
          </Link>
        </section>

        <NavBawah aktif="belajar" />
      </main>

      <div className="web-frame web-skala hidden items-stretch bg-latar lg:flex">
        <SidebarWeb aktif="belajar" />
        <div className="relative flex min-w-0 flex-1 flex-col gap-5 px-6 py-8 xl:px-12">
          <div className="absolute inset-x-0 top-0 h-[150px] rounded-b-[32px] bg-teal" aria-hidden="true" />
          <p className="relative text-sm font-semibold whitespace-pre text-white">
            <Link href="/belajar" className="hover:underline">
              Belajar
            </Link>
            {`  /  ${judul}`}
          </p>
          <div className="relative flex max-w-[720px] flex-col gap-5 rounded-3xl border border-line bg-white px-8 py-9 xl:px-11">
            <div className="flex items-start gap-4 xl:gap-[18px]">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[18px] bg-cream xl:size-14">
                <img src="/img/web/akun-icon-lock.svg" alt="" width={26} height={26} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h1 className="text-[22px] leading-[1.3] font-extrabold tracking-[-0.24px] xl:text-2xl">{pesan}</h1>
                <p className="text-[15px] leading-normal text-ink-2">{isi}</p>
                <p className="flex items-center gap-3 pt-2">
                  <span className="rounded-full bg-cream px-3 py-[5px] text-[13px] font-bold text-ink-2">Terkunci</span>
                  <span className="text-sm font-bold text-ink-2">Minggu {n}</span>
                </p>
              </div>
            </div>
            <Link
              href="/belajar"
              className="flex h-14 items-center justify-center self-start rounded-2xl bg-red px-7 text-lg font-bold whitespace-nowrap text-white transition hover:brightness-95"
            >
              Kembali ke Belajar
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
