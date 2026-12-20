import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Jam } from "@/components/jam";
import { Memuat } from "@/components/memuat";
import { NavBawah, SidebarWeb } from "@/components/navigasi";
import { getProgram } from "@/lib/pasien";

export const metadata: Metadata = { title: "Belajar" };

type Cari = Promise<{ q?: string | string[] }>;

/* HP-04 / Web-04 Belajar (dari faticare2/belajar.html). Status modul dari Supabase.
   `?q=` dikirim kotak cari di Beranda: daftar materi disaring menurut judul/ringkasan. */
export default function BelajarPage({ searchParams }: { searchParams: Cari }) {
  return (
    <Suspense fallback={<Memuat />}>
      <Belajar searchParams={searchParams} />
    </Suspense>
  );
}

/* Ringkasan tiap modul (teks statis dari HTML). */
const RINGKAS: Record<number, { isi: string; satuanWeb: string; gambar: string }> = {
  1: {
    isi: "Apa itu fatigue, penyebab, dan dampaknya.",
    satuanWeb: "menit baca",
    gambar: "/img/web/belajar-modul-1.png",
  },
  2: {
    isi: "Hemat energi, atur aktivitas dan istirahat.",
    satuanWeb: "menit baca",
    gambar: "/img/web/belajar-modul-2.png",
  },
  3: {
    isi: "Gerakan ringan sesuai kemampuan.",
    satuanWeb: "menit latihan",
    gambar: "/img/web/belajar-modul-3.png",
  },
};

const JUDUL = "Saatnya Kenali dan Kelola Fatigue !";
const SUB = "Tiga langkah untuk mengelola rasa lelah.";
const JADWAL = "Satu modul terbuka setiap minggu.";

type Data = Awaited<ReturnType<typeof ambil>>;
type Materi = Data["materi"][number];

function rapikan(s: string) {
  return s.toLocaleLowerCase("id").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

async function ambil(searchParams: Cari) {
  const [program, sp] = await Promise.all([getProgram(), searchParams]);
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 100) ?? "";
  const kunci = rapikan(q);
  const semua = program.modul.map((m) => {
    // Modul yang "sedang berjalan" (disorot oranye): modul terbuka pertama yang belum selesai.
    const sorot = m.terbuka && m.status !== "selesai" && program.modulBerikut?.n === m.n;
    return { ...m, ...RINGKAS[m.n], sorot };
  });
  const materi = kunci
    ? semua.filter((m) => rapikan(`${m.judul} ${m.isi} modul ${m.n}`).includes(kunci))
    : semua;
  return {
    q,
    materi,
    jumlahSelesai: program.jumlahSelesai,
    persen: Math.round((program.jumlahSelesai / 3) * 100),
  };
}

async function Belajar({ searchParams }: { searchParams: Cari }) {
  const d = await ambil(searchParams);
  return (
    <>
      <TampilanHp d={d} />
      <TampilanWeb d={d} />
    </>
  );
}

/* ---------- HP-04 ---------- */
function TampilanHp({ d }: { d: Data }) {
  return (
    <main className="hp-frame relative flex flex-col bg-latar lg:hidden">
      <div className="absolute inset-x-0 top-0 h-[236px] rounded-b-[28px] bg-teal" aria-hidden="true" />

      <header className="relative flex items-center justify-between border-b border-line px-5 pt-3.5 pb-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <img src="/img/pita-kanker-topbar.svg" alt="" width={22} height={31} />
          <span className="text-2xl font-extrabold tracking-[-0.48px] text-white">
            Fati<span className="text-lavender">Care</span>
          </span>
        </Link>
        <div className="flex items-center gap-2.5">
          <Jam className="text-base font-extrabold text-white" />
          <Link href="/akun" className="relative size-10 overflow-hidden rounded-[20px] bg-abu" aria-label="Akun">
            <img src="/img/avatar-akun.svg" alt="" width={32} height={32} className="absolute top-2 left-1" />
          </Link>
        </div>
      </header>

      <section className="relative flex flex-1 flex-col gap-3.5 px-5 pt-5 pb-6">
        <div className="flex flex-col gap-1.5 text-white">
          <h1 className="text-xl font-extrabold tracking-[-0.2px]">{JUDUL}</h1>
          <p className="text-[15px] leading-normal">{SUB}</p>
        </div>

        <div className="flex flex-col gap-2 rounded-[20px] border border-line bg-white p-4">
          <p className="text-[13px] font-bold text-ink-2">Progres Anda</p>
          <p className="font-extrabold">
            <span className="text-[26px]">{d.jumlahSelesai}</span>
            <span className="text-[13px] font-normal text-ink-2"> dari 3 selesai</span>
          </p>
          <div
            className="h-2.5 overflow-hidden rounded-[5px] bg-cream"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={3}
            aria-valuenow={d.jumlahSelesai}
          >
            <div className="h-full rounded-[5px] bg-teal" style={{ width: `${d.persen}%` }} />
          </div>
        </div>

        {d.q && <HasilCari d={d} ukuran="hp" />}

        {d.materi.map((m) => (
          <KartuMateri key={m.n} m={m} ukuran="hp" />
        ))}

        <div className="flex items-start gap-3.5 rounded-[20px] border border-line bg-white p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-cream text-lg font-extrabold" aria-hidden="true">
            i
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="text-base leading-[1.3] font-extrabold">Jadwal buka modul</h2>
            <p className="text-sm leading-[1.45] text-ink-2">{JADWAL}</p>
            <p className="flex items-center gap-2.5 pt-1.5">
              <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-bold text-ink-2">Bertahap</span>
              <span className="text-[13px] font-bold text-ink-2">3 minggu</span>
            </p>
          </div>
          <img src="/img/web/belajar-jadwal.png" alt="" width={64} height={64} className="size-16 shrink-0 self-center mix-blend-multiply" />
        </div>

        <div className="flex items-center gap-3 rounded-[18px] bg-lavender-soft p-4">
          <img src="/img/icon-heart-ungu.svg" alt="" width={28} height={28} className="shrink-0" />
          <div className="flex flex-1 flex-col gap-0.5">
            <p className="text-[15px] leading-[1.35] font-extrabold">Pelan-pelan saja, setiap langkah kecil berarti.</p>
            <p className="text-[13px] leading-[1.45]">Tidak perlu menyelesaikan semua materi dalam sehari.</p>
          </div>
        </div>
      </section>

      <NavBawah aktif="belajar" />
    </main>
  );
}

/* ---------- Web-04 ---------- */
function TampilanWeb({ d }: { d: Data }) {
  return (
    <div className="web-frame web-skala hidden items-stretch bg-latar lg:flex">
      <SidebarWeb aktif="belajar" />

      <div className="relative flex min-w-0 flex-1 flex-col gap-6 px-6 pt-9 pb-10 xl:px-12">
        <div className="absolute inset-x-0 top-0 h-[184px] rounded-b-[32px] bg-teal" aria-hidden="true" />

        <div className="relative flex items-center justify-between gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-white">
            <h1 className="text-[30px] font-extrabold tracking-[-0.34px] xl:text-[34px]">{JUDUL}</h1>
            <p className="text-base xl:text-[17px]">{SUB}</p>
          </div>
          <div className="flex w-[260px] shrink-0 flex-col gap-2.5 rounded-[20px] border border-line bg-white px-5 py-[18px] xl:w-[300px]">
            <p className="font-extrabold whitespace-nowrap">
              <span className="text-[30px]">{d.jumlahSelesai}</span>
              <span className="text-[15px] font-normal text-ink-2"> dari 3 selesai</span>
            </p>
            <div
              className="h-2.5 overflow-hidden rounded-[5px] bg-cream"
              role="progressbar"
              aria-label="Progres belajar"
              aria-valuemin={0}
              aria-valuemax={3}
              aria-valuenow={d.jumlahSelesai}
            >
              <div className="h-full rounded-[5px] bg-teal" style={{ width: `${d.persen}%` }} />
            </div>
          </div>
        </div>

        {d.q && <HasilCari d={d} ukuran="web" />}

        <div className="relative grid grid-cols-2 gap-4">
          {d.materi.map((m) => (
            <KartuMateri key={m.n} m={m} ukuran="web" />
          ))}

          <div className="flex items-start gap-4 rounded-[22px] border border-line bg-white p-5 xl:gap-[18px] xl:p-[22px]">
            <span
              className="flex size-12 shrink-0 items-center justify-center rounded-[18px] bg-cream text-[22px] font-extrabold xl:size-14"
              aria-hidden="true"
            >
              i
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <h2 className="text-[17px] leading-[1.3] font-extrabold xl:text-[19px]">Jadwal buka modul</h2>
              <p className="text-[15px] leading-normal text-ink-2">{JADWAL}</p>
              <p className="flex items-center gap-3 pt-2">
                <span className="rounded-full bg-cream px-3 py-[5px] text-[13px] font-bold text-ink-2">Bertahap</span>
                <span className="text-sm font-bold text-ink-2">3 minggu</span>
              </p>
            </div>
            <img src="/img/web/belajar-jadwal.png" alt="" width={96} height={96} className="size-24 shrink-0 self-center mix-blend-multiply xl:size-28" />
          </div>
        </div>

        <div className="relative flex items-center gap-4 rounded-[20px] bg-lavender-soft px-6 py-5">
          <img src="/img/web/belajar-icon-heart.svg" alt="" width={40} height={40} className="shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-lg font-extrabold xl:text-xl">Pelan-pelan saja, setiap langkah kecil berarti.</p>
            <p className="text-base">Tidak perlu menyelesaikan semua materi dalam sehari.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Bagian bersama ---------- */

/** Baris hasil pencarian (?q=) dari kotak cari Beranda. Tidak ada di HTML asli. */
function HasilCari({ d, ukuran }: { d: Data; ukuran: "hp" | "web" }) {
  const web = ukuran === "web";
  const kosong = d.materi.length === 0;
  return (
    <div
      role="status"
      className={`relative flex items-center gap-3 border border-line bg-white ${web ? "rounded-[20px] px-5 py-4" : "rounded-[18px] px-4 py-3"}`}
    >
      <img src={web ? "/img/web/icon-search.svg" : "/img/icon-search.svg"} alt="" width={web ? 22 : 20} height={web ? 22 : 20} className="shrink-0" />
      <p className={`min-w-0 flex-1 ${web ? "text-[15px]" : "text-sm"} leading-[1.45]`}>
        {kosong ? (
          <>
            Tidak ada materi yang cocok dengan <b className="font-bold">“{d.q}”</b>. Coba kata lain, misalnya “energi” atau “gerakan”.
          </>
        ) : (
          <>
            {d.materi.length} materi cocok dengan <b className="font-bold">“{d.q}”</b>
          </>
        )}
      </p>
      <Link href="/belajar" className={`shrink-0 font-bold whitespace-nowrap text-red hover:underline ${web ? "text-sm" : "text-[13px]"}`}>
        Tampilkan semua
      </Link>
    </div>
  );
}

function KartuMateri({ m, ukuran }: { m: Materi; ukuran: "hp" | "web" }) {
  const web = ukuran === "web";
  const selesai = m.status === "selesai";

  // Lencana status + warna kotak nomor.
  let lencana: { teks: string; kelas: string };
  let nomor: string;
  if (!m.terbuka) {
    lencana = { teks: `Terbuka minggu ${m.n}`, kelas: "bg-cream text-ink-2" };
    nomor = "bg-cream text-ink-2";
  } else if (selesai) {
    lencana = { teks: "Selesai", kelas: "bg-teal-soft text-teal-dark" };
    nomor = "bg-teal text-white";
  } else if (m.sorot) {
    lencana = { teks: m.status === "dibaca" ? "Lanjutkan" : "Mulai", kelas: "bg-[#feeee8] text-orange-dark" };
    nomor = web ? "bg-orange text-ink" : "bg-orange text-white";
  } else {
    lencana = { teks: m.status === "dibaca" ? "Lanjutkan" : "Mulai", kelas: "bg-teal-soft text-teal-dark" };
    nomor = "bg-teal text-white";
  }

  const bingkai = !m.terbuka
    ? "border-line"
    : m.sorot
      ? "border-orange hover:bg-[#feeee8] transition"
      : "border-line hover:border-teal transition";
  const kelas = web
    ? `flex items-start gap-4 rounded-[22px] border bg-white p-5 xl:gap-[18px] xl:p-[22px] ${bingkai}`
    : `flex items-start gap-3.5 rounded-[20px] border bg-white p-4 ${bingkai}`;

  const isi = (
    <>
      <span
        className={`flex shrink-0 items-center justify-center font-extrabold ${web ? "size-12 rounded-[18px] text-[22px] xl:size-14" : "size-11 rounded-[14px] text-lg"} ${nomor}`}
      >
        {m.n}
      </span>
      <span className={`flex min-w-0 flex-1 flex-col ${web ? "gap-1.5" : "gap-1"}`}>
        <span className={`leading-[1.3] font-extrabold ${web ? "text-[17px] xl:text-[19px]" : "text-base"} ${m.terbuka ? "" : "text-ink-2"}`}>
          {m.judul}
        </span>
        <span className={`text-ink-2 ${web ? "text-[15px] leading-normal" : "text-sm leading-[1.45]"}`}>{m.isi}</span>
        <span className={`flex items-center ${web ? "gap-3 pt-2" : "gap-2.5 pt-1.5"}`}>
          <span className={`rounded-full font-bold whitespace-nowrap ${web ? "px-3 py-[5px] text-[13px]" : "px-2.5 py-1 text-xs"} ${lencana.kelas}`}>
            {lencana.teks}
          </span>
          <span className={`font-bold whitespace-nowrap text-ink-2 ${web ? "text-sm" : "text-[13px]"}`}>
            {m.menit} {web ? m.satuanWeb : "menit"}
          </span>
        </span>
      </span>
      <img
        src={m.gambar}
        alt=""
        width={96}
        height={96}
        className={`shrink-0 self-center object-contain mix-blend-multiply ${web ? "size-24 xl:size-28" : "size-16"} ${m.terbuka ? "" : "opacity-40 grayscale"}`}
      />
    </>
  );

  return m.terbuka ? (
    <Link href={m.href} className={kelas}>
      {isi}
    </Link>
  ) : (
    <div className={kelas} aria-disabled="true" title={`Terbuka di minggu ke-${m.n}`}>
      {isi}
    </div>
  );
}
