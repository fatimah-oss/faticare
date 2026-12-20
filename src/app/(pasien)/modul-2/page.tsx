import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Memuat } from "@/components/memuat";
import { CatatDibuka, IsiMateri, ProgresBaca, TautanLanjut } from "@/components/modul-klien";
import { ModulTerkunci } from "@/components/modul-terkunci";
import { NavBawah, SidebarWeb } from "@/components/navigasi";
import { getProgram } from "@/lib/pasien";

export const metadata: Metadata = { title: "Belajar 2 · Kelola Energi, Nikmati Hari" };

/* HP-05b / Web-05b Modul 2 - Pengelolaan energi (dari faticare2/modul-2.html). */
export default function Modul2Page() {
  return (
    <Suspense fallback={<Memuat />}>
      <Modul2 />
    </Suspense>
  );
}

const HEMAT = [
  ["Rencanakan (Planning)", "Susun jadwal kegiatan hari ini sesuai kemampuan dan lakukan aktivitas berat saat energi masih cukup."],
  ["Atur tempo (Pacing)", "Lakukan aktivitas secara perlahan dan membagi pekerjaan menjadi beberapa bagian dan jangan memaksakan diri."],
  ["Prioritaskan (Prioritizing)", "Dahulukan aktivitas yang paling penting. Tunda atau kurangi kegiatan yang mendesak."],
  [
    "Atur posisi (Positioning)",
    "Lakukan aktivitas dengan posisi yang nyaman, misalnya duduk saat mandi atau menyiapkan makanan dan hindari membungkuk atau berdiri terlalu lama untuk mengurangi penggunaan energi.",
  ],
] as const;

const AKTIVITAS = [
  ["Selingi dengan istirahat.", "Beristirahat sejenak 10–15 menit di antara kegiatan."],
  ["Tidur siang secukupnya.", "Sekitar 20–30 menit agar tidur malam tetap nyenyak."],
  ["Buat jadwal harian.", "Tuliskan kapan beraktivitas dan kapan beristirahat."],
  ["Pilih waktu terbaik.", "Lakukan kegiatan yang lebih berat saat energi Anda paling baik."],
] as const;

const ISI_MATERI = [
  { href: "#m2-hemat", label: "Cara menghemat energi" },
  { href: "#m2-aktivitas", label: "Mengatur aktivitas dan waktu istirahat" },
  { href: "#m2-harian", label: "Manajemen energi sehari-hari" },
];

const PENGANTAR =
  "Selama kemoterapi, energi tubuh lebih terbatas. Dengan mengatur cara beraktivitas, Anda tetap bisa melakukan hal penting tanpa kehabisan tenaga.";
const BATERAI =
  "Gunakan untuk hal yang paling penting, isi ulang dengan istirahat, dan jangan memaksakan diri saat baterai hampir habis.";

async function Modul2() {
  const { modul } = await getProgram();
  const ini = modul[1];
  if (!ini.terbuka) return <ModulTerkunci n={ini.n} judul={ini.judul} />;
  const berikut = modul[2];
  return (
    <>
      <CatatDibuka n={2} />
      <TampilanHp lanjutTerbuka={berikut.terbuka} />
      <TampilanWeb lanjutTerbuka={berikut.terbuka} />
    </>
  );
}

/* ---------- HP-05b ---------- */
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
            <p className="text-[13px]">Belajar 2</p>
            <p className="text-base font-extrabold">Kelola Energi, Nikmati Hari</p>
          </div>
          <Link href="/belajar" className="shrink-0" aria-label="Daftar modul">
            <img src="/img/icon-list-putih.svg" alt="" width={22} height={22} />
          </Link>
        </header>
      </div>

      <article className="relative flex flex-1 flex-col gap-[18px] px-5 pt-4 pb-7">
        <ProgresBaca />

        <h1 className="text-2xl leading-[1.25] font-extrabold tracking-[-0.24px]">Pengelolaan energi</h1>
        <p className="text-base leading-[1.65]">{PENGANTAR}</p>

        <h2 className="text-xl font-extrabold tracking-[-0.2px]">Cara menghemat energi</h2>
        <div className="flex flex-col gap-2.5">
          {HEMAT.map(([judul, isi]) => (
            <div key={judul} className="flex flex-col gap-1 rounded-[14px] bg-[#fafaf9] px-4 py-3.5">
              <p className="text-[15px] font-extrabold">{judul}</p>
              <p className="text-[13px] leading-normal text-ink-2">{isi}</p>
            </div>
          ))}
        </div>

        <h2 className="text-xl font-extrabold tracking-[-0.2px]">Mengatur aktivitas dan waktu istirahat</h2>
        <ol className="flex flex-col gap-3 rounded-2xl bg-lavender-soft p-4">
          {AKTIVITAS.map(([tebal, isi], i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-xl bg-lavender text-xs font-extrabold">{i + 1}</span>
              <p className="flex-1 text-sm leading-normal">
                <b className="font-bold">{tebal}</b> {isi}
              </p>
            </li>
          ))}
        </ol>

        <h2 className="text-xl font-extrabold tracking-[-0.2px]">Manajemen energi sehari-hari</h2>
        <div className="flex flex-col gap-1.5 rounded-2xl bg-teal-soft p-[18px]">
          <p className="text-[26px] font-extrabold text-teal-dark">4P</p>
          <p className="text-base font-extrabold">Bayangkan energi Anda seperti baterai.</p>
          <p className="text-[13px] leading-normal">{BATERAI}</p>
        </div>

        <div className="flex flex-col gap-2.5 pt-1.5">
          <TautanLanjut
            n={2}
            href="/modul-3"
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

/* ---------- Web-05b ---------- */
function TampilanWeb({ lanjutTerbuka }: { lanjutTerbuka: boolean }) {
  return (
    <div className="web-frame web-skala hidden items-stretch bg-latar lg:flex">
      <SidebarWeb aktif="belajar" />

      <div className="relative flex min-w-0 flex-1 flex-col gap-5 px-6 py-8 xl:px-12">
        <div className="absolute inset-x-0 top-0 h-[150px] rounded-b-[32px] bg-teal" aria-hidden="true" />

        <p className="relative text-sm font-semibold whitespace-pre text-white">
          <Link href="/belajar" className="hover:underline">
            Belajar
          </Link>
          {"  /  Kelola Energi, Nikmati Hari"}
        </p>

        <div className="relative flex items-start gap-5 xl:gap-7">
          <IsiMateri
            butir={ISI_MATERI}
            cara="layar"
            className="sticky top-6 flex w-[220px] shrink-0 flex-col gap-1.5 rounded-[22px] border border-line bg-white p-5 xl:w-[280px]"
          />

          <article className="flex min-w-0 flex-1 flex-col gap-[22px] rounded-3xl border border-line bg-white px-8 py-9 xl:px-11">
            <h1 className="text-[28px] leading-[1.2] font-extrabold tracking-[-0.3px] xl:text-[30px]">Pengelolaan energi</h1>
            <p className="max-w-[720px] text-[17px] leading-[1.65] xl:text-lg">{PENGANTAR}</p>

            <h2 id="m2-hemat" className="scroll-mt-6 text-2xl font-extrabold tracking-[-0.24px]">
              Cara menghemat energi
            </h2>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {HEMAT.map(([judul, isi]) => (
                <div key={judul} className="flex flex-col gap-1.5 rounded-2xl bg-paper px-5 py-[18px]">
                  <p className="text-base font-extrabold">{judul}</p>
                  <p className="text-sm leading-normal text-ink-2">{isi}</p>
                </div>
              ))}
            </div>

            <h2 id="m2-aktivitas" className="scroll-mt-6 text-2xl font-extrabold tracking-[-0.24px]">
              Mengatur aktivitas dan waktu istirahat
            </h2>
            <ol className="flex flex-col gap-3.5 rounded-[18px] bg-lavender-soft p-[22px]">
              {AKTIVITAS.map(([tebal, isi], i) => (
                <li key={i} className="flex items-start gap-3.5">
                  <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[15px] bg-lavender text-sm font-extrabold">
                    {i + 1}
                  </span>
                  <p className="min-w-0 flex-1 pt-0.5 text-base leading-normal">
                    <b className="font-bold">{tebal}</b> {isi}
                  </p>
                </li>
              ))}
            </ol>

            <h2 id="m2-harian" className="scroll-mt-6 text-2xl font-extrabold tracking-[-0.24px]">
              Manajemen energi sehari-hari
            </h2>
            <div className="flex items-center gap-[22px] rounded-[18px] bg-teal-soft px-[26px] py-6">
              <p className="shrink-0 text-[40px] font-extrabold text-teal-dark">4P</p>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-lg font-extrabold">Bayangkan energi Anda seperti baterai.</p>
                <p className="text-[15px] leading-normal text-ink-2">{BATERAI}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-3">
              <Link
                href="/belajar"
                className="flex h-14 items-center justify-center rounded-2xl border-2 border-line bg-white px-7 text-lg font-bold whitespace-nowrap text-ink transition hover:bg-cream"
              >
                Kembali ke daftar
              </Link>
              <TautanLanjut
                n={2}
                href="/modul-3"
                terbuka={lanjutTerbuka}
                className="flex h-14 items-center justify-center rounded-2xl bg-red px-7 text-lg font-bold whitespace-nowrap text-white transition hover:brightness-95"
              >
                Lanjut: Modul 3 Latihan fisik ringan
              </TautanLanjut>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
