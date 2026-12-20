import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TautanBiodata } from "@/components/biodata-tautan";
import { Jam, Tanggal } from "@/components/jam";
import { Memuat } from "@/components/memuat";
import { NavBawah, SidebarWeb } from "@/components/navigasi";
import { SkalaMood } from "@/components/skala-mood";
import { getPasien, getProgram } from "@/lib/pasien";
import { sapaan } from "@/lib/program";

export const metadata: Metadata = { title: "Beranda" };

const PESAN =
  "“Kamu hebat, kamu berharga, dan setiap langkah kecilmu berarti! Yuk, semangat belajar mengelola fatigue dan ciptakan hari yang lebih baik bersama FatiCare!”";

/* HP-03 / Web-03 Dashboard (dari faticare2/dashboard.html), diisi data pasien dari Supabase. */
export default function DashboardPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <Dashboard />
    </Suspense>
  );
}

type Data = Awaited<ReturnType<typeof ambil>>;

async function ambil() {
  const [{ profil, biodata }, program] = await Promise.all([getPasien(), getProgram()]);
  const nama = biodata?.nama || profil.nama;
  const ringkasBagian = [biodata?.usia, biodata?.pejuang_sejak && `pejuang sejak ${biodata.pejuang_sejak}`].filter(Boolean);
  const kini = program.kuisMingguIni;
  const sebelum = program.kuis[kini.n - 2];
  return {
    ...program,
    nama,
    ringkas: ringkasBagian.length ? ringkasBagian.join(", ") : "Lengkapi biodata Anda",
    salam: `Selamat datang, ${sapaan(nama, biodata?.jenis_kelamin)}`,
    // Pemberitahuan hanya tampil bila kuis minggu ini sudah dibuka tetapi belum dikerjakan.
    notif: !kini.ada
      ? {
          judul: `Kuis Minggu ${kini.n} sudah dibuka`,
          isi:
            "Kerjakan sebelum akhir minggu ini." +
            (sebelum?.ada ? ` Nilai Kuis ${sebelum.n} tetap tersimpan di riwayat.` : ""),
          href: kini.href,
        }
      : null,
    riwayatSebelum: sebelum?.ada ? `Minggu ${sebelum.n}: ${sebelum.nilai}/100 tersimpan` : null,
    persenBelajar: Math.round((program.jumlahSelesai / 3) * 100),
  };
}

async function Dashboard() {
  const d = await ambil();
  return (
    <>
      <TampilanHp d={d} />
      <TampilanWeb d={d} />
    </>
  );
}

/* ---------- HP-03 ---------- */
function TampilanHp({ d }: { d: Data }) {
  return (
    <main className="hp-frame relative flex flex-col bg-latar lg:hidden">
      <div className="absolute inset-x-0 top-0 h-[203px] rounded-b-[28px] bg-teal" aria-hidden="true" />

      <header className="relative flex items-center justify-between border-b border-line px-5 pt-[14px] pb-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <img src="/img/pita-kanker-topbar.svg" alt="" width={22} height={31} />
          <span className="text-2xl font-extrabold tracking-[-0.48px]">
            <span className="text-red">Fati</span>
            <span className="text-lavender-light">Care</span>
          </span>
        </Link>
        <div className="flex items-center gap-2.5">
          <Jam className="text-base font-extrabold text-white" />
          <Link href="/akun" aria-label="Akun" className="relative size-10 overflow-hidden rounded-full bg-abu">
            <img src="/img/avatar-akun.svg" alt="" width={32} height={32} className="absolute top-2 left-1" />
          </Link>
        </div>
      </header>

      <div className="relative flex flex-1 flex-col gap-4 px-5 pt-[18px] pb-6">
        <form action="/belajar" className="flex h-12 items-center gap-2.5 rounded-[18px] bg-white px-4">
          <img src="/img/icon-search.svg" alt="" width={20} height={20} />
          <input
            type="search"
            name="q"
            placeholder="Cari materi…"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-2"
          />
        </form>

        {/* Profil */}
        <div className="flex items-center gap-3 rounded-[22px] bg-white p-4 shadow-[0_4px_16px_0_rgba(59,36,23,0.08)]">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="relative size-10 overflow-hidden rounded-full bg-abu">
              <img src="/img/avatar-akun.svg" alt="" width={32} height={32} className="absolute top-2 left-1" />
            </div>
            <p className="text-lg font-extrabold tracking-[-0.18px]">{d.nama}</p>
            <p className="text-[13px] text-ink-2">{d.ringkas}</p>
            <p className="text-sm font-medium text-ink-2">Progres harian Anda</p>
            <Link href="/biodata" className="flex items-center gap-0.5 text-sm font-bold text-red hover:underline">
              Lengkapi biodata
              <img src="/img/icon-chev-kanan-merah.svg" alt="" width={16} height={16} />
            </Link>
          </div>
          <img src="/img/ilustrasi-checklist.svg" alt="" width={73.6} height={73.6} className="shrink-0" />
        </div>

        {d.notif && (
          <div className="flex items-center gap-2 rounded-[22px] bg-red py-2.5 pr-2 pl-2.5">
            <div className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-red-soft">
              <img src="/img/icon-bell-merah.svg" alt="" width={18} height={18} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-[13px] font-bold text-white">{d.notif.judul}</p>
              <p className="text-[11px] leading-[1.35] font-medium text-white/90">{d.notif.isi}</p>
            </div>
            <Link
              href={d.notif.href}
              className="flex items-center gap-1 rounded-xl bg-red-dark px-2 py-[7px] text-xs font-bold text-white transition hover:brightness-110"
            >
              Kerjakan
              <img src="/img/icon-chev-kanan-putih.svg" alt="" width={14} height={14} />
            </Link>
          </div>
        )}

        {/* Kartu sapaan */}
        <div className="relative flex flex-col gap-2.5 overflow-hidden rounded-[26px] bg-teal px-5 py-[22px]">
          <img src="/img/ilustrasi-sapaan.svg" alt="" width={170} height={190} className="absolute top-[52px] left-[218px]" />
          <h1 className="relative text-[22px] font-extrabold tracking-[-0.22px] text-white">{d.salam}</h1>
          <p className="relative w-[220px] text-sm leading-[1.55] font-medium text-white">
            Pendamping digital Anda untuk memahami dan mengelola kelelahan. Mari atur energi Anda dengan bijak hari ini.
          </p>
          <p className="relative w-[220px] text-sm leading-[1.45] font-bold text-white">
            Kenali tubuh Anda. Kelola energi Anda. Tingkatkan kualitas hidup Anda.
          </p>
          <div className="size-1" />
          <Link
            href="/belajar"
            className="relative flex w-[210px] items-center justify-between rounded-2xl bg-lavender px-5 py-3.5 text-base font-extrabold text-ink transition hover:brightness-95"
          >
            Mulai belajar
            <img src="/img/icon-chev-kanan-ink.svg" alt="" width={18} height={18} />
          </Link>
          {d.modulBerikut?.terbuka && (
            <Link
              href={d.modulBerikut.href}
              className="relative flex w-[210px] items-center justify-between rounded-2xl bg-white px-5 py-3.5 text-base font-extrabold text-teal-dark transition hover:bg-teal-soft"
            >
              Lanjut modul {d.modulBerikut.n}
              <img src="/img/icon-chev-kanan-ink.svg" alt="" width={18} height={18} />
            </Link>
          )}
        </div>

        <div className="flex flex-col gap-2 rounded-[20px] bg-white p-4 shadow-[0_4px_16px_0_rgba(59,36,23,0.08)]">
          <p className="text-sm leading-normal font-semibold">{PESAN}</p>
          <p className="text-xs text-ink-2">Pesan untukmu hari ini</p>
        </div>

        {/* Statistik baris 1 */}
        <div className="flex items-stretch gap-3">
          <Link href="/belajar" className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[20px] border border-teal-soft bg-teal-soft p-3.5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-0.5 whitespace-nowrap">
                <p className="pr-9 text-[13px] font-bold text-teal-dark">Progres belajar</p>
                <p className="flex items-end gap-0.5">
                  <span className="text-[30px] font-extrabold tracking-[-0.6px]">{d.jumlahSelesai}</span>
                  <span className="text-[15px] font-bold text-ink-2">/3</span>
                </p>
              </div>
              <div className="flex size-[38px] items-center justify-center rounded-xl bg-white">
                <img src="/img/icon-book-teal.svg" alt="" width={20} height={20} />
              </div>
            </div>
            <div className="h-[7px] overflow-hidden rounded bg-white">
              <div className="h-full rounded bg-teal" style={{ width: `${d.persenBelajar}%` }} />
            </div>
          </Link>
          <Link href="/kuis" className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[20px] border border-lavender-light bg-lavender-soft p-3.5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-0.5 whitespace-nowrap">
                <p className="text-[13px] font-bold text-orange-dark">Nilai Minggu {d.kuisMingguIni.n}</p>
                <p className="flex items-end gap-0.5">
                  <span className="text-[30px] font-extrabold tracking-[-0.6px]">{d.kuisMingguIni.nilai}</span>
                  <span className="text-[15px] font-bold text-ink-2">/100</span>
                </p>
              </div>
              <div className="flex size-[38px] items-center justify-center rounded-xl bg-white">
                <img src="/img/icon-star.svg" alt="" width={22} height={22} />
              </div>
            </div>
            <div className="h-[7px] overflow-hidden rounded bg-white">
              <div className="h-full rounded bg-lavender" style={{ width: `${d.kuisMingguIni.nilai}%` }} />
            </div>
            {d.riwayatSebelum && <p className="text-[10px] font-medium whitespace-nowrap text-ink-2">{d.riwayatSebelum}</p>}
          </Link>
        </div>

        <div className="flex flex-col gap-1.5 rounded-[20px] border border-red-soft bg-red-soft p-3.5">
          <p className="text-[13px] font-bold text-red">Mood hari ini</p>
          <SkalaMood awal={d.moodHariIni} kelasAktif="bg-red" folder="/img" />
        </div>

        <DaftarMateri d={d} ukuran="hp" />
        <KuisMingguan d={d} ukuran="hp" />
      </div>

      <NavBawah aktif="dashboard" />
    </main>
  );
}

/* ---------- Web-03 ---------- */
function TampilanWeb({ d }: { d: Data }) {
  return (
    <div className="web-frame web-skala hidden items-stretch bg-latar lg:flex">
      <SidebarWeb aktif="dashboard" />

      <div className="relative flex min-w-0 flex-1 flex-col gap-6 px-6 py-7 xl:px-8">
        <div className="absolute inset-x-0 top-0 h-[132px] rounded-b-[32px] bg-teal" aria-hidden="true" />

        <div className="relative flex items-center gap-4">
          <form action="/belajar" className="flex h-[52px] min-w-0 flex-1 items-center gap-3 rounded-[14px] bg-white px-[18px]">
            <img src="/img/web/icon-search.svg" alt="" width={22} height={22} />
            <input
              type="search"
              name="q"
              placeholder="Cari materi atau tips…"
              className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-2"
            />
          </form>
          <div className="flex h-[52px] shrink-0 items-center gap-3 rounded-[14px] bg-white px-[18px]">
            <img src="/img/web/icon-clock.svg" alt="" width={22} height={22} />
            <Jam className="text-[22px] font-extrabold" />
            <Tanggal className="hidden text-[13px] leading-[1.2] text-ink-2 xl:block" />
          </div>
        </div>

        {d.notif && (
          <div className="relative flex items-center gap-3 rounded-[20px] bg-red px-3 py-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-soft">
              <img src="/img/web/icon-bell-merah.svg" alt="" width={18} height={18} />
            </div>
            <p className="flex-1 text-[15px] font-bold whitespace-nowrap text-white xl:flex-none">{d.notif.judul}</p>
            <p className="hidden min-w-0 flex-1 text-sm font-medium text-white/90 xl:block">{d.notif.isi}</p>
            <Link
              href={d.notif.href}
              className="flex items-center gap-1 rounded-xl bg-red-dark px-3.5 py-[9px] text-sm font-bold whitespace-nowrap text-white transition hover:brightness-110"
            >
              Kerjakan kuis
              <img src="/img/web/icon-chev-kanan-putih.svg" alt="" width={15} height={15} />
            </Link>
          </div>
        )}

        <div className="relative flex flex-col items-stretch gap-5 overflow-hidden rounded-[28px] bg-teal px-7 py-8 xl:flex-row xl:items-center xl:gap-7 xl:px-9">
          <img
            src="/img/web/dashboard-dekor-sapaan.svg"
            alt=""
            width={260}
            height={300}
            className="absolute top-[23px] right-[-60px] h-[300px] w-[260px]"
            aria-hidden="true"
          />
          <div className="relative flex min-w-0 flex-1 flex-col gap-2.5">
            <h1 className="text-[28px] font-extrabold tracking-[-0.34px] text-white xl:text-[34px]">{d.salam}</h1>
            <p className="text-[17px] leading-[1.55] text-white">
              Pendamping digital Anda untuk memahami dan mengelola kelelahan. Mari atur energi Anda dengan bijak hari ini.
            </p>
            <p className="text-base leading-normal font-bold text-white">
              Kenali tubuh Anda. Kelola energi Anda. Tingkatkan kualitas hidup Anda.
            </p>
            <div className="flex gap-3 pt-2.5">
              <Link href="/belajar" className="flex h-14 items-center justify-center rounded-2xl bg-lavender px-7 text-lg font-bold text-ink transition hover:brightness-95">
                Mulai belajar
              </Link>
              {d.modulBerikut?.terbuka && (
                <Link
                  href={d.modulBerikut.href}
                  className="flex h-14 items-center justify-center rounded-2xl bg-white px-7 text-lg font-bold text-teal-dark transition hover:bg-teal-soft"
                >
                  Lanjut modul {d.modulBerikut.n}
                </Link>
              )}
            </div>
          </div>
          <div className="relative flex shrink-0 flex-col gap-2.5 rounded-[20px] bg-white p-5 xl:w-[300px]">
            <p className="text-[15px] leading-normal font-semibold">{PESAN}</p>
            <p className="text-[13px] text-ink-2">Pesan untukmu hari ini</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 xl:gap-4">
          <Link href="/belajar" className="relative flex flex-col gap-2.5 rounded-[20px] border border-teal bg-teal-soft px-5 py-[18px]">
            <p className="pr-9 text-[13px] font-bold text-teal-dark">Progres belajar</p>
            <p className="font-extrabold">
              <span className="text-[30px]">{d.jumlahSelesai}</span>
              <span className="text-base font-normal text-ink-2"> dari 3</span>
            </p>
            <div className="h-2.5 w-32 overflow-hidden rounded-[5px] bg-white">
              <div className="h-full rounded-[5px] bg-teal" style={{ width: `${d.persenBelajar}%` }} />
            </div>
            <div className="absolute top-[11px] right-5 flex size-8 items-center justify-center rounded-[10px] bg-white">
              <img src="/img/web/icon-book-teal.svg" alt="" width={18} height={18} />
            </div>
          </Link>
          <Link href="/kuis" className="relative flex flex-col gap-2.5 rounded-[20px] border border-lavender bg-lavender-soft px-5 py-[18px]">
            <p className="pr-9 text-[13px] font-bold text-orange-dark">Nilai kuis · Minggu {d.kuisMingguIni.n}</p>
            <p className="font-extrabold">
              <span className="text-[30px]">{d.kuisMingguIni.nilai}</span>
              <span className="text-[15px] font-semibold text-ink-2"> /100</span>
            </p>
            <div className="h-2.5 w-32 overflow-hidden rounded-[5px] bg-white">
              <div className="h-full rounded-[5px] bg-lavender" style={{ width: `${d.kuisMingguIni.nilai}%` }} />
            </div>
            {d.riwayatSebelum && <p className="text-[11px] font-medium text-ink-2">{d.riwayatSebelum}</p>}
            <div className="absolute top-[11px] right-5 flex size-8 items-center justify-center rounded-[10px] bg-white">
              <img src="/img/web/icon-star.svg" alt="" width={20} height={20} />
            </div>
          </Link>
          <div className="relative flex flex-col gap-2.5 rounded-[20px] border border-teal bg-teal-soft px-5 py-[18px]">
            <p className="pr-9 text-[13px] font-bold text-teal-dark">Mood hari ini</p>
            <SkalaMood awal={d.moodHariIni} kelasAktif="bg-teal" folder="/img/web" />
            <div className="absolute top-[11px] right-5 flex size-8 items-center justify-center rounded-[10px] bg-white">
              <img src="/img/web/icon-smile-teal.svg" alt="" width={18} height={18} />
            </div>
          </div>
        </div>

        <DaftarMateri d={d} ukuran="web" />
      </div>

      <aside className="w-[300px] shrink-0 border-l border-line bg-teal-soft xl:w-[360px]">
        <div className="sticky top-0 flex flex-col gap-4 px-4 pt-6 pb-7 xl:px-6">
          <div className="flex items-center gap-3.5 rounded-[18px] bg-white p-3.5 shadow-[0_4px_8px_0_rgba(59,36,23,0.08)]">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-abu">
              <img src="/img/web/avatar-pasien-48.svg" alt="" width={48} height={48} className="absolute top-4 left-2" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-lg font-extrabold">{d.nama}</p>
              <p className="text-[13px] text-ink-2">{d.ringkas}</p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span className="rounded-full bg-teal-soft px-2 py-[3px] text-xs font-bold text-teal-dark">Progres harian Anda</span>
                {/* Di layar lebar membuka dialog Biodata (juga otomatis saat alamat berakhiran #biodata). */}
                <TautanBiodata bukaDariHash className="flex items-center gap-1.5 text-sm font-bold text-red hover:underline">
                  <img src="/img/web/icon-edit-merah.svg" alt="" width={16} height={16} />
                  Lengkapi biodata
                </TautanBiodata>
              </div>
            </div>
          </div>
          <KuisMingguan d={d} ukuran="web" />
        </div>
      </aside>
    </div>
  );
}

/* ---------- Bagian bersama ---------- */

function DaftarMateri({ d, ukuran }: { d: Data; ukuran: "hp" | "web" }) {
  const web = ukuran === "web";
  return (
    <div className={web ? "flex flex-col gap-4 rounded-3xl border border-line bg-white p-6" : "flex flex-col gap-3 rounded-[22px] border border-line bg-white p-4"}>
      <div className="flex items-center justify-between">
        <h2 className={web ? "text-xl font-extrabold" : "text-lg font-extrabold"}>Materi untuk dipelajari</h2>
        <Link href="/belajar" className={`${web ? "text-sm" : "text-[13px]"} font-bold text-red hover:underline`}>
          Lihat semua
        </Link>
      </div>
      <div className={`flex flex-col ${web ? "gap-2.5" : "gap-2"}`}>
        {d.modul.map((m) => {
          const kelas = `flex items-center rounded-[14px] bg-paper ${web ? "gap-3.5 px-3.5 py-3" : "gap-3 p-3"}`;
          const ikon = (
            <span
              className={`flex shrink-0 items-center justify-center ${web ? "size-9 rounded-xl" : "size-8 rounded-[10px]"} ${m.status === "selesai" ? "bg-teal" : "bg-cream text-sm font-extrabold"}`}
            >
              {m.status === "selesai" ? (
                <img src="/img/web/icon-check-putih.svg" alt="Selesai" width={web ? 18 : 16} height={web ? 18 : 16} />
              ) : (
                m.n
              )}
            </span>
          );
          const isi = (
            <>
              {ikon}
              <span className={`min-w-0 flex-1 font-semibold ${web ? "text-[15px]" : "text-sm"}`}>{m.judul}</span>
              <span className={`whitespace-nowrap text-ink-2 ${web ? "text-[13px]" : "text-xs"}`}>
                {m.terbuka ? `${m.menit} mnt` : `Minggu ${m.n}`}
              </span>
            </>
          );
          return m.terbuka ? (
            <Link key={m.n} href={m.href} className={`${kelas} transition hover:bg-cream`}>
              {isi}
            </Link>
          ) : (
            <div key={m.n} className={`${kelas} text-ink-2`} aria-disabled="true" title="Terbuka di minggu berikutnya">
              {isi}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KuisMingguan({ d, ukuran }: { d: Data; ukuran: "hp" | "web" }) {
  const web = ukuran === "web";
  const kini = d.kuisMingguIni;
  return (
    <div className={`flex flex-col gap-3 rounded-[22px] border border-line bg-white ${web ? "p-[18px]" : "p-4"}`}>
      <h2 className="text-lg font-extrabold">Kuis mingguan</h2>
      <p className="text-xs leading-[1.4] text-ink-2">
        Kuis dibuka satu per minggu selama 3 minggu intervensi. Nilai tiap minggu disimpan sebagai riwayat.
      </p>
      {d.kuis.map((k) => {
        const kiri = (
          <span className="flex flex-col gap-0.5">
            <span className="text-[15px] font-bold">Minggu {k.n}</span>
            <span className={`text-xs ${k.terbuka ? "text-ink-2" : ""}`}>
              Kuis {k.n} · {k.jenis}
            </span>
          </span>
        );
        if (k.ada)
          return (
            <Link key={k.n} href={`/kuis-hasil?kuis=${k.n}`} className="flex items-center justify-between rounded-[14px] bg-teal-soft px-3.5 py-3">
              {kiri}
              <span className="flex flex-col items-end gap-0.5">
                <span className="text-lg font-extrabold">{k.nilai}/100</span>
                <span className="text-xs font-semibold text-teal-dark">Selesai</span>
              </span>
            </Link>
          );
        if (k.terbuka)
          return (
            <Link key={k.n} href={k.href} className="flex items-center justify-between rounded-[14px] bg-lavender-soft px-3.5 py-3">
              {kiri}
              <span className="flex flex-col items-end gap-0.5">
                <span className="text-lg font-extrabold">0/100</span>
                <span className="text-xs font-semibold text-orange-dark">Terbuka</span>
              </span>
            </Link>
          );
        return (
          <div key={k.n} className="flex items-center justify-between rounded-[14px] bg-cream px-3.5 py-3 text-ink-2" aria-disabled="true">
            {kiri}
            <span className="flex flex-col items-end gap-0.5">
              <span className="text-lg font-extrabold">—</span>
              <span className="text-xs font-semibold">Terkunci</span>
            </span>
          </div>
        );
      })}
      <Link
        href={kini.ada ? "/kuis" : kini.href}
        className={`flex items-center justify-center rounded-2xl bg-red font-bold whitespace-nowrap text-white transition hover:brightness-95 ${web ? "h-14 px-5 text-base xl:px-7 xl:text-lg" : "h-12 text-base"}`}
      >
        {kini.ada ? "Lihat semua kuis" : `Kerjakan Kuis Minggu ${kini.n}`}
      </Link>
    </div>
  );
}
