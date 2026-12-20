import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { keluar } from "@/app/(auth)/actions";
import { TautanBiodata } from "@/components/biodata-tautan";
import { Memuat } from "@/components/memuat";
import { SidebarWeb } from "@/components/navigasi";
import { tampilTelepon } from "@/lib/akun";
import { getPasien, getProgram } from "@/lib/pasien";
import { BarisInfo, Pengingat } from "./klien";

export const metadata: Metadata = { title: "Akun" };

const PESAN_SANDI = "Untuk mengubah kata sandi, hubungi perawat Anda di Ruang Camar.";
const PESAN_HP = "Nomor HP dipakai untuk masuk dan belum bisa diubah sendiri. Hubungi perawat bila perlu menggantinya.";

/* HP-12 / Web-12 Akun (dari faticare2/akun.html), diisi profil & biodata pasien. */
export default function AkunPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <Akun />
    </Suspense>
  );
}

type Data = Awaited<ReturnType<typeof ambil>>;

const kosong = (v: string | null | undefined) => (v == null || v === "" ? "–" : v);

async function ambil() {
  const [{ profil, biodata: b }, program] = await Promise.all([getPasien(), getProgram()]);
  const nama = b?.nama || profil.nama;
  const telepon = tampilTelepon(profil.telepon).replace(/^(\d{4})(\d{4})(\d+)$/, "$1 $2 $3");
  const sumber = (b?.sumber_info ?? []).map((s) => (s === "Lainnya" && b?.sumber_lain ? `Lainnya (${b.sumber_lain})` : s));
  if (b?.sumber_lain && !sumber.some((s) => s.startsWith("Lainnya"))) sumber.push(b.sumber_lain);
  const sejak = b?.pejuang_sejak ? `Pejuang kanker sejak ${b.pejuang_sejak}` : null;
  const ringkas = (bagian: (string | null | undefined)[]) => bagian.filter(Boolean).join(" · ") || "Lengkapi biodata Anda";

  return {
    nama,
    ringkasHp: ringkas([b?.usia, sejak]),
    ringkasWeb: ringkas([b?.usia, b?.jenis_kelamin, sejak]),
    mingguAktif: program.mingguAktif,
    jumlahSelesai: program.jumlahSelesai,
    persenBelajar: Math.round((program.jumlahSelesai / 3) * 100),
    // Kuis yang sudah dibuka: selesai → nilai, belum → "Terbuka".
    kuis: program.kuis
      .filter((k) => k.ada || k.terbuka)
      .map((k) => ({ n: k.n, href: k.ada ? `/kuis-hasil?kuis=${k.n}` : k.href, ada: k.ada, nilai: k.nilai })),
    telepon: kosong(telepon),
    bio: {
      nama: kosong(nama),
      usia: kosong(b?.usia),
      jenis_kelamin: kosong(b?.jenis_kelamin),
      pejuang_sejak: kosong(b?.pejuang_sejak),
      alamat: kosong(b?.alamat),
      jenis_kanker: kosong(b?.jenis_kanker),
      stadium: kosong(b?.stadium),
      siklus_kemoterapi: kosong(b?.siklus_kemoterapi),
      fatigue_pretest: b?.fatigue_pretest == null ? "–" : Number(b.fatigue_pretest).toFixed(2),
      pernah_dapat_info: kosong(b?.pernah_dapat_info),
      sumber_info: kosong(sumber.join(", ")),
    },
  };
}

async function Akun() {
  const d = await ambil();
  return (
    <>
      <TampilanHp d={d} />
      <TampilanWeb d={d} />
    </>
  );
}

function Baris({ dt, dd, lebar }: { dt: string; dd: string; lebar?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 ${lebar ? "col-span-2" : ""}`}>
      <dt className="text-[13px] font-medium text-ink-2">{dt}</dt>
      <dd className="text-base font-bold">{dd}</dd>
    </div>
  );
}

function IsiBaris({ ikon, judul, ket, panah = true }: { ikon: string; judul: string; ket: string; panah?: boolean }) {
  return (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white">
        <img src={`/img/web/akun-icon-${ikon}.svg`} alt="" width={24} height={24} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-bold">{judul}</span>
        <span className="text-xs text-ink-2">{ket}</span>
      </span>
      {panah && <img src="/img/web/akun-icon-chevron.svg" alt="" width={20} height={20} />}
    </>
  );
}

const KELAS_BARIS = "flex items-center gap-3.5 rounded-[14px] bg-paper px-3.5 py-3 transition hover:bg-cream";

function BarisPengingat() {
  return (
    <div className="flex items-center gap-3.5 rounded-[14px] bg-paper px-3.5 py-3">
      <IsiBaris ikon="bell" judul="Pengingat harian" ket="Materi & kuis, pukul 08.00" panah={false} />
      <Pengingat />
    </div>
  );
}

function BarisSandi() {
  return (
    <BarisInfo pesan={PESAN_SANDI} className={KELAS_BARIS}>
      <IsiBaris ikon="lock" judul="Ubah kata sandi" ket="Hubungi perawat untuk mengatur ulang" />
    </BarisInfo>
  );
}

function BarisBantuan() {
  return (
    <Link href="/bantuan" className={KELAS_BARIS}>
      <IsiBaris ikon="help" judul="Pusat bantuan" ket="FAQ & kontak perawat" />
    </Link>
  );
}

function TombolKeluar() {
  return (
    <form action={keluar}>
      <button
        type="submit"
        className="flex h-14 w-full items-center justify-center rounded-2xl border-2 border-line bg-white text-lg font-bold transition hover:bg-cream"
      >
        Keluar dari akun
      </button>
    </form>
  );
}

/* ---------- HP-12 ---------- */
function TampilanHp({ d }: { d: Data }) {
  return (
    <main className="hp-frame flex flex-col bg-latar lg:hidden">
      <header className="flex flex-col gap-3.5 rounded-b-[28px] bg-teal px-5 pt-[14px] pb-[72px]">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            aria-label="Kembali ke beranda"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-white"
          >
            <img src="/img/icon-back-putih.svg" alt="" width={22} height={22} />
          </Link>
          <h1 className="text-2xl font-extrabold tracking-[-0.48px] text-white">Akun saya</h1>
        </div>
        <p className="text-sm leading-[1.55] font-medium text-white">Kelola profil, biodata, dan pengaturan aplikasi Anda.</p>
      </header>

      <div className="relative -mt-14 flex flex-col gap-4 px-5 pb-8">
        {/* Kartu profil */}
        <section className="flex flex-col gap-3.5 rounded-[22px] bg-white p-[18px] shadow-[0_4px_16px_0_rgba(59,36,23,0.08)]">
          <div className="flex items-center gap-3.5">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-lg font-extrabold">{d.nama}</p>
              <p className="text-[13px] text-ink-2">{d.ringkasHp}</p>
              <span className="self-start rounded-full bg-teal-soft px-2 py-[3px] text-xs font-bold text-red">Kami disini bersama Anda</span>
            </div>
            <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-abu">
              <img src="/img/avatar-akun.svg" alt="" width={32} height={32} className="absolute top-2 left-1" />
            </div>
          </div>
          <Link
            href="/biodata"
            className="flex h-14 items-center justify-center rounded-2xl border-2 border-line bg-white text-lg font-bold transition hover:bg-cream"
          >
            Ubah biodata
          </Link>
        </section>

        {/* Data pasien */}
        <section className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-[18px]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Data pasien</h2>
            <Link href="/biodata" className="text-sm font-bold text-red hover:underline">
              Ubah
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="text-[11px] font-bold tracking-[0.55px] text-teal-dark">IDENTITAS</p>
            <dl className="grid grid-cols-2 gap-3">
              <Baris dt="Usia" dd={d.bio.usia} />
              <Baris dt="Jenis kelamin" dd={d.bio.jenis_kelamin} />
              <Baris dt="Nomor HP" dd={d.telepon} />
              <Baris dt="Pejuang sejak" dd={d.bio.pejuang_sejak} />
              <Baris dt="Alamat" dd={d.bio.alamat} lebar />
            </dl>
          </div>
          <hr className="border-line" />
          <div className="flex flex-col gap-2.5">
            <p className="text-[11px] font-bold tracking-[0.55px] text-teal-dark">KONDISI KESEHATAN</p>
            <dl className="grid grid-cols-2 gap-3">
              <Baris dt="Jenis kanker" dd={d.bio.jenis_kanker} />
              <Baris dt="Stadium" dd={d.bio.stadium} />
              <Baris dt="Siklus kemoterapi" dd={d.bio.siklus_kemoterapi} />
              <Baris dt="Nilai Fatigue Pre-test" dd={d.bio.fatigue_pretest} />
            </dl>
          </div>
          <hr className="border-line" />
          <div className="flex flex-col gap-2.5">
            <p className="text-[11px] font-bold tracking-[0.55px] text-teal-dark">INFORMASI KELELAHAN</p>
            <dl className="grid grid-cols-2 gap-3">
              <Baris dt="Pernah dapat info" dd={d.bio.pernah_dapat_info} />
              <Baris dt="Sumber informasi" dd={d.bio.sumber_info} />
            </dl>
          </div>
        </section>

        {/* Progres program */}
        <section className="flex flex-col gap-2.5 rounded-[20px] border border-teal bg-teal-soft p-4">
          <h2 className="text-base font-extrabold">Progres program</h2>
          <Link href="/belajar" className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5">
            <span className="text-[13px] font-semibold text-ink-2">Modul selesai</span>
            <span className="text-[15px] font-extrabold">{d.jumlahSelesai} dari 3</span>
          </Link>
          {d.kuis.map((k) => (
            <Link key={k.n} href={k.href} className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5">
              <span className="text-[13px] font-semibold text-ink-2">Kuis Minggu {k.n}</span>
              <span className={`text-[15px] font-extrabold ${k.ada ? "text-teal-dark" : "text-orange-dark"}`}>
                {k.ada ? `${k.nilai}/100` : "Terbuka"}
              </span>
            </Link>
          ))}
        </section>

        {/* Pengaturan */}
        <section className="flex flex-col gap-2 rounded-[22px] border border-line bg-white px-3.5 pt-4 pb-3.5">
          <h2 className="text-base font-extrabold">Pengaturan</h2>
          <BarisPengingat />
          <BarisSandi />
          <BarisBantuan />
        </section>

        <TombolKeluar />
      </div>
    </main>
  );
}

/* ---------- Web-12 ---------- */
function TampilanWeb({ d }: { d: Data }) {
  return (
    <div className="web-frame web-skala hidden items-stretch bg-latar lg:flex">
      <SidebarWeb aktif="akun" />

      <div className="relative flex min-w-0 flex-1 flex-col gap-6 px-6 py-8 xl:px-10">
        <div className="absolute inset-x-0 top-0 h-[196px] rounded-b-[32px] bg-teal" aria-hidden="true" />

        {/* Judul halaman */}
        <div className="relative flex items-center gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <h1 className="text-[30px] font-extrabold tracking-[-0.34px] text-white xl:text-[34px]">Akun saya</h1>
            <p className="text-base text-white">Kelola profil, biodata, dan pengaturan aplikasi FatiCare Anda.</p>
          </div>
        </div>

        {/* Kartu profil */}
        <section className="relative flex items-center gap-6 rounded-[28px] bg-white px-7 py-6 shadow-[0_4px_16px_0_rgba(59,36,23,0.08)]">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-abu">
            <img src="/img/web/avatar-pasien-48.svg" alt="" width={48} height={48} className="absolute top-4 left-2" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className="text-[26px] font-extrabold tracking-[-0.26px]">{d.nama}</p>
            <p className="text-[15px] text-ink-2">{d.ringkasWeb}</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-teal-soft px-2.5 py-1 text-xs font-bold text-red">Kami disini bersama Anda</span>
              <span className="rounded-full bg-lavender-soft px-2.5 py-1 text-xs font-bold text-orange-dark">
                Intervensi minggu ke-{d.mingguAktif} dari 3
              </span>
            </div>
          </div>
          <TautanBiodata className="flex h-14 shrink-0 items-center justify-center rounded-2xl border-2 border-line bg-white px-7 text-lg font-bold whitespace-nowrap transition hover:bg-cream">
            Ubah biodata
          </TautanBiodata>
        </section>

        {/* Isi */}
        <div className="flex items-start gap-6">
          {/* Data pasien */}
          <section className="flex min-w-0 flex-1 flex-col gap-[18px] rounded-3xl border border-line bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Data pasien</h2>
              <TautanBiodata className="text-sm font-bold text-red hover:underline">Ubah</TautanBiodata>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold tracking-[0.6px] text-teal-dark">IDENTITAS</p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <Baris dt="Nama lengkap" dd={d.bio.nama} />
                <Baris dt="Usia" dd={d.bio.usia} />
                <Baris dt="Jenis kelamin" dd={d.bio.jenis_kelamin} />
                <Baris dt="Pejuang kanker sejak tahun" dd={d.bio.pejuang_sejak} />
                <Baris dt="Nomor HP" dd={d.telepon} />
                <Baris dt="Alamat" dd={d.bio.alamat} />
              </dl>
            </div>
            <hr className="border-line" />
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold tracking-[0.6px] text-teal-dark">KONDISI KESEHATAN</p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <Baris dt="Jenis kanker" dd={d.bio.jenis_kanker} />
                <Baris dt="Stadium kanker" dd={d.bio.stadium} />
                <Baris dt="Siklus kemoterapi" dd={d.bio.siklus_kemoterapi} />
                <Baris dt="Nilai fatigue saat pretest" dd={d.bio.fatigue_pretest} />
              </dl>
            </div>
            <hr className="border-line" />
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold tracking-[0.6px] text-teal-dark">INFORMASI MANAJEMEN KELELAHAN</p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <Baris dt="Pernah mendapat informasi" dd={d.bio.pernah_dapat_info} />
                <Baris dt="Sumber informasi" dd={d.bio.sumber_info} />
              </dl>
            </div>
          </section>

          {/* Kolom kanan */}
          <div className="flex w-[320px] shrink-0 flex-col gap-4 xl:w-[400px]">
            <section className="flex flex-col gap-3.5 rounded-[22px] border border-teal bg-teal-soft p-5">
              <h2 className="text-lg font-extrabold">Progres program</h2>
              <Link href="/belajar" className="flex flex-col gap-2 rounded-[14px] bg-white px-3.5 py-3">
                <span className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink-2">Modul selesai</span>
                  <span className="text-base font-extrabold">{d.jumlahSelesai} dari 3</span>
                </span>
                <span className="h-2.5 overflow-hidden rounded-[5px] bg-teal-soft">
                  <span className="block h-full rounded-[5px] bg-teal" style={{ width: `${d.persenBelajar}%` }} />
                </span>
              </Link>
              {d.kuis.map((k) => (
                <Link key={k.n} href={k.href} className="flex items-center justify-between rounded-[14px] bg-white px-3.5 py-3">
                  <span className="text-sm font-semibold text-ink-2">Kuis Minggu {k.n}</span>
                  <span className={`text-base font-extrabold ${k.ada ? "text-teal-dark" : "text-orange-dark"}`}>
                    {k.ada ? `${k.nilai}/100` : "Terbuka"}
                  </span>
                </Link>
              ))}
            </section>

            <section className="flex flex-col gap-2.5 rounded-[22px] border border-line bg-white p-[18px]">
              <h2 className="text-lg font-extrabold">Pengaturan</h2>
              <BarisPengingat />
              <BarisInfo pesan={PESAN_HP} className={KELAS_BARIS}>
                <IsiBaris ikon="phone" judul="Nomor HP" ket={d.telepon} />
              </BarisInfo>
              <BarisSandi />
              <BarisBantuan />
            </section>

            <TombolKeluar />
          </div>
        </div>
      </div>
    </div>
  );
}
