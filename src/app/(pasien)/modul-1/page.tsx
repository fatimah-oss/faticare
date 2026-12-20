import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Memuat } from "@/components/memuat";
import { CatatDibuka, IsiMateri, ProgresBaca, TautanLanjut } from "@/components/modul-klien";
import { ModulTerkunci } from "@/components/modul-terkunci";
import { NavBawah, SidebarWeb } from "@/components/navigasi";
import { getProgram } from "@/lib/pasien";

export const metadata: Metadata = { title: "Belajar 1 · Kenali Tubuh, Pahami Fatigue" };

/* HP-05 / Web-05 Modul 1 - Mengenal Cancer-Related Fatigue (dari faticare2/modul-1.html). */
export default function Modul1Page() {
  return (
    <Suspense fallback={<Memuat />}>
      <Modul1 />
    </Suspense>
  );
}

const TANDA = [
  {
    judul: "Fisik",
    hp: "Badan terasa sangat lemas, berat, dan cepat habis tenaga dan sulit beraktivitas.",
    web: "Badan terasa sangat lemas, berat, dan cepat habis tenaga dan sulit beraktivitas.",
    latar: "bg-red-soft",
    img: "fisik",
  },
  {
    judul: "Pikiran",
    hp: "Sering lupa, sulit fokus, atau pikiran terasa berkabut (brain fog).",
    web: "Sering lupa, sulit fokus, atau pikiran terasa lambat seperti berkabut (brain fog).",
    latar: "bg-lavender-soft",
    img: "pikiran",
  },
  {
    judul: "Emosi",
    hp: "Mudah cemas, sedih, atau kehilangan semangat karena kelelahan.",
    web: "Mudah cemas, sedih, atau kehilangan semangat karena kelelahan.",
    latar: "bg-teal-soft",
    img: "emosi",
  },
] as const;

const EMOSI = [
  ["Kenali perasaan Anda.", "Sadari ketika merasa sedih, takut, atau khawatir."],
  ["Ceritakan keluhan Anda.", "Berbagi cerita dengan keluarga atau orang yang dipercaya."],
  ["Lakukan latihan pernapasan.", "Tarik napas perlahan melalui hidung, kemudian keluarkan secara perlahan."],
  ["Lakukan kegiatan yang disukai.", "Misalnya mendengarkan musik, membaca, atau beribadah sesuai kenyamanan."],
  ["Mintalah bantuan.", "Jangan ragu menyampaikan keluhan kepada perawat atau tenaga kesehatan."],
] as const;

const ISI_MATERI = [
  { href: "#m1-apa-itu", label: "Apa itu rasa lelah akibat kanker?" },
  { href: "#m1-perbandingan", label: "Mengapa muncul saat kemoterapi?" },
  { href: "#m1-tanda", label: "Tanda-tanda yang sering dirasakan" },
  { href: "#m1-normal", label: "Apakah ini hal yang normal?" },
  { href: "#m1-normal", label: "Kenapa kemoterapi bikin lemas?" },
  { href: "#m1-tanda", label: "Dampaknya pada hari-hari Anda" },
  { href: "#m1-emosi", label: "Cara sederhana mengelola emosi" },
  { href: "#m1-pesan", label: "Pesan penting untuk Anda" },
];

const PENGERTIAN =
  "Rasa lelah ini adalah keletihan fisik, mental, dan emosional yang luar biasa berat dan terus-menerus muncul akibat penyakit kanker atau efek samping pengobatannya seperti kemoterapi.";
const PENGANTAR_EMOSI =
  "Selama menjalani kemoterapi, wajar apabila Anda merasa takut, khawatir, sedih, atau cemas. Perasaan tersebut perlu dikenali dan dikelola agar tidak semakin membebani diri. Beberapa cara sederhana yang dapat dilakukan:";

async function Modul1() {
  const { modul } = await getProgram();
  const ini = modul[0];
  if (!ini.terbuka) return <ModulTerkunci n={ini.n} judul={ini.judul} />;
  const berikut = modul[1];
  return (
    <>
      <CatatDibuka n={1} />
      <TampilanHp lanjutTerbuka={berikut.terbuka} />
      <TampilanWeb lanjutTerbuka={berikut.terbuka} />
    </>
  );
}

/* ---------- HP-05 ---------- */
function TampilanHp({ lanjutTerbuka }: { lanjutTerbuka: boolean }) {
  return (
    <main className="hp-frame flex flex-col bg-latar lg:hidden">
      <div className="relative">
        <div className="absolute inset-x-0 top-0 -bottom-2 rounded-b-[28px] bg-teal" aria-hidden="true" />
        <header className="relative flex items-center gap-3 border-b border-line px-5 py-3.5">
          <Link href="/belajar" className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-line" aria-label="Kembali">
            <img src="/img/icon-back-putih.svg" alt="" width={22} height={22} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-white">
            <p className="text-[13px]">Belajar 1</p>
            <p className="text-base font-extrabold">Kenali Tubuh, Pahami Fatigue</p>
          </div>
          <Link href="/belajar" className="shrink-0" aria-label="Daftar modul">
            <img src="/img/icon-list-putih.svg" alt="" width={22} height={22} />
          </Link>
        </header>
      </div>

      <article className="relative flex flex-1 flex-col gap-[18px] px-5 pt-4 pb-7">
        <ProgresBaca />

        <h1 className="text-2xl leading-[1.25] font-extrabold tracking-[-0.24px]">Apa itu rasa lelah akibat kanker?</h1>
        <p className="text-base leading-[1.65]">{PENGERTIAN}</p>

        <div className="flex flex-col gap-1.5 rounded-2xl border border-line bg-[#fafaf9] p-4 text-[15px]">
          <p className="font-extrabold">Lelah biasa</p>
          <p className="leading-normal">Hilang setelah istirahat atau tidur pulas.</p>
        </div>
        <div className="flex flex-col gap-1.5 rounded-2xl bg-[#feeee8] p-4 text-[15px]">
          <p className="font-extrabold">Lelah akibat kemoterapi</p>
          <p className="leading-normal">Tidak langsung hilang meskipun Anda sudah tidur cukup atau beristirahat seharian.</p>
        </div>

        <h2 className="text-xl font-extrabold tracking-[-0.2px]">Tanda-tanda yang sering dirasakan</h2>

        {TANDA.map((t) => (
          <div key={t.judul} className="flex items-center gap-3.5 rounded-[18px] border border-line p-3">
            <div className={`flex size-[88px] shrink-0 items-center justify-center rounded-2xl ${t.latar}`}>
              <img src={`/img/ilustrasi-tanda-${t.img}.svg`} alt="" width={77} height={70} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-base font-extrabold">{t.judul}</p>
              <p className="text-sm leading-[1.45] text-ink-2">{t.hp}</p>
            </div>
          </div>
        ))}

        <div className="flex flex-col gap-1.5 rounded-[18px] bg-teal-soft p-[18px]">
          <p className="text-center text-base font-extrabold">
            Sekitar 8 dari 10 pasien kanker mengalami kelelahan terkait kanker selama menjalani pengobatan
            <br />
            Sangat normal
            <br />
            Anda tidak sendirian
          </p>
          <p className="text-sm leading-normal">Rasa lelah ini adalah respon alami tubuh yang sedang bekerja keras melawan sel kanker.</p>
        </div>

        <h2 className="text-xl font-extrabold tracking-[-0.2px]">Cara sederhana mengelola emosi</h2>
        <p className="text-center text-base leading-[1.65]">{PENGANTAR_EMOSI}</p>

        <ol className="flex flex-col gap-3 rounded-2xl bg-lavender-soft p-4">
          {EMOSI.map(([tebal, isi], i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-xl bg-lavender text-xs font-extrabold">{i + 1}</span>
              <p className="flex-1 text-sm leading-normal">
                <b className="font-bold">{tebal}</b> {isi}
              </p>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-2.5 pt-1.5">
          <TautanLanjut
            n={1}
            href="/modul-2"
            terbuka={lanjutTerbuka}
            className="flex h-14 items-center justify-center rounded-2xl bg-red px-7 text-lg font-bold text-white transition hover:brightness-95"
          >
            Lanjut ke bagian berikutnya
          </TautanLanjut>
          <Link
            href="/belajar"
            className="flex h-14 items-center justify-center rounded-2xl border-2 border-line bg-white px-7 text-lg font-bold text-ink transition hover:bg-cream"
          >
            Kembali ke daftar
          </Link>
        </div>
      </article>

      <NavBawah aktif="belajar" />
    </main>
  );
}

/* ---------- Web-05 ---------- */
function TampilanWeb({ lanjutTerbuka }: { lanjutTerbuka: boolean }) {
  return (
    <div className="web-frame web-skala hidden items-stretch bg-latar lg:flex">
      <SidebarWeb aktif="belajar" />

      <div className="relative flex min-w-0 flex-1 flex-col gap-5 px-6 py-8 xl:px-12">
        <div className="absolute inset-x-0 top-0 h-[150px] rounded-b-[32px] bg-teal" aria-hidden="true" />

        <nav className="relative text-sm font-semibold text-white" aria-label="Lokasi halaman">
          <Link href="/belajar" className="hover:underline">
            Belajar
          </Link>
          <span className="px-1.5" aria-hidden="true">
            /
          </span>
          <span aria-current="page">Kenali Tubuh, Pahami Fatigue</span>
        </nav>

        <div className="relative flex items-start gap-5 xl:gap-7">
          <IsiMateri
            butir={ISI_MATERI}
            cara="klik"
            className="sticky top-8 flex w-[230px] shrink-0 flex-col gap-1.5 rounded-[22px] border border-line bg-white p-4 xl:w-[280px] xl:p-5"
          />

          <article className="flex min-w-0 flex-1 flex-col gap-[22px] self-stretch rounded-3xl border border-line bg-white px-7 py-8 xl:px-11 xl:py-9">
            <h1 id="m1-apa-itu" className="scroll-mt-8 text-[26px] leading-[1.2] font-extrabold tracking-[-0.3px] xl:text-[30px]">
              Apa itu rasa lelah akibat kanker?
            </h1>
            <p className="max-w-[720px] text-[17px] leading-[1.65] xl:text-lg">{PENGERTIAN}</p>

            <div id="m1-perbandingan" className="flex scroll-mt-8 gap-4 text-base">
              <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-[18px] border-2 border-line bg-paper p-5">
                <p className="font-extrabold">Lelah biasa</p>
                <p className="leading-[1.55]">Hilang setelah istirahat atau tidur pulas.</p>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-[18px] bg-[#feeee8] p-5">
                <p className="font-extrabold">Lelah akibat kemoterapi</p>
                <p className="leading-[1.55]">Tidak langsung hilang meskipun Anda sudah tidur cukup atau beristirahat seharian.</p>
              </div>
            </div>

            <h2 id="m1-tanda" className="scroll-mt-8 text-[22px] font-extrabold tracking-[-0.24px] xl:text-2xl">
              Tanda-tanda yang sering dirasakan
            </h2>
            <div className="grid grid-cols-3 gap-3 xl:gap-4">
              {TANDA.map((t) => (
                <div key={t.judul} className="flex min-w-0 flex-col gap-2.5 rounded-[20px] border-2 border-line p-3.5 xl:p-[18px]">
                  <div className={`flex h-[120px] items-center justify-center rounded-[14px] ${t.latar}`}>
                    <img src={`/img/web/modul1-ilustrasi-${t.img}.svg`} alt="" width={110} height={100} />
                  </div>
                  <p className="text-[17px] font-extrabold">{t.judul}</p>
                  <p className="text-[15px] leading-normal text-ink-2">{t.web}</p>
                </div>
              ))}
            </div>

            <div id="m1-normal" className="flex scroll-mt-8 items-center gap-5 rounded-[20px] bg-teal-soft px-6 py-5">
              <p className="shrink-0 text-[38px] font-extrabold text-teal-dark xl:text-[44px]">8/10</p>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-lg font-extrabold xl:text-xl">
                  Sekitar 8 dari 10 pasien kanker mengalami kelelahan terkait kanker selama menjalani pengobatan. Sangat normal, Anda
                  tidak sendirian.
                </p>
                <p className="text-base leading-[1.55]">Rasa lelah ini adalah respon alami tubuh yang sedang bekerja keras melawan sel kanker.</p>
              </div>
            </div>

            <h2 id="m1-emosi" className="scroll-mt-8 text-[22px] font-extrabold tracking-[-0.24px] xl:text-2xl">
              Cara sederhana mengelola emosi
            </h2>
            <p className="max-w-[720px] text-[17px] leading-[1.65] xl:text-lg">{PENGANTAR_EMOSI}</p>

            <ol className="flex flex-col gap-3.5 rounded-[18px] bg-lavender-soft p-[22px]">
              {EMOSI.map(([tebal, isi], i) => (
                <li key={i} className="flex items-start gap-3.5">
                  <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[15px] bg-lavender text-sm font-extrabold">
                    {i + 1}
                  </span>
                  <p className="min-w-0 flex-1 text-base leading-normal">
                    <b className="font-bold">{tebal}</b> {isi}
                  </p>
                </li>
              ))}
            </ol>

            <div id="m1-pesan" className="flex scroll-mt-8 flex-wrap items-start justify-between gap-3">
              <Link
                href="/belajar"
                className="flex h-14 items-center justify-center rounded-2xl border-2 border-line bg-white px-6 text-base font-bold whitespace-nowrap text-ink transition hover:bg-cream xl:px-7 xl:text-lg"
              >
                Kembali ke daftar
              </Link>
              <TautanLanjut
                n={1}
                href="/modul-2"
                terbuka={lanjutTerbuka}
                className="ml-auto flex h-14 items-center justify-center rounded-2xl bg-red px-6 text-base font-bold whitespace-nowrap text-white transition hover:brightness-95 xl:px-7 xl:text-lg"
              >
                Lanjut: Mengapa muncul saat kemoterapi?
              </TautanLanjut>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
