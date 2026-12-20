import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HalamanHp, HalamanWeb, KartuTenang } from "@/components/kuis-ui";
import { Memuat } from "@/components/memuat";
import { getProgram } from "@/lib/pasien";

export const metadata: Metadata = { title: "Kuis Mingguan" };

/* HP-08a / Web-08a Kuis - Pilih minggu (dari faticare2/kuis.html), status kuis dari Supabase. */
export default function KuisPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <DaftarKuis />
    </Suspense>
  );
}

type Data = Awaited<ReturnType<typeof ambil>>;

async function ambil() {
  const p = await getProgram();
  const kini = p.kuisMingguIni;
  const sebelum = p.kuis[kini.n - 2];
  const selesai = p.kuis.filter((k) => k.ada);
  const terakhir = selesai[selesai.length - 1] ?? null;
  const posisi =
    p.hariKe > 21
      ? { hp: "Program 21 hari sudah selesai. Semua kuis tetap bisa dikerjakan ulang.", web: "Program 21 hari sudah selesai. Semua kuis tetap bisa dikerjakan ulang kapan saja." }
      : {
          hp: `Anda berada di Minggu ${p.mingguAktif} (hari ke-${p.hariKe} dari 21). Kuis berikutnya terbuka otomatis saat minggu baru.`,
          web: `Anda sedang berada di Minggu ${p.mingguAktif} (hari ke-${p.hariKe} dari 21). Kuis berikutnya otomatis terbuka saat memasuki minggu baru.`,
        };
  return {
    kuis: p.kuis,
    posisi,
    lonceng: !kini.ada,
    // Sama dengan dashboard: pemberitahuan hanya bila kuis minggu ini belum dikerjakan.
    notif: !kini.ada
      ? `Notifikasi akhir minggu: "Saatnya mengerjakan Kuis Minggu ${kini.n}.` +
        (sebelum?.ada ? ` Nilai Kuis ${sebelum.n} Anda (${sebelum.nilai}/100) sudah tersimpan."` : `"`)
      : null,
    terakhir,
  };
}

async function DaftarKuis() {
  const d = await ambil();
  return (
    <>
      <HalamanHp judul="Kuis Mingguan" sub="Satu kuis setiap minggu selama 3 minggu." lonceng={d.lonceng}>
        <div className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-[18px]">
          <h2 className="text-[20px] font-extrabold">Pilih kuis minggu ini</h2>
          <p className="text-[13px] leading-[1.5] text-ink-2">{d.posisi.hp}</p>
          {d.kuis.map((k) => (
            <KartuMinggu key={k.n} k={k} />
          ))}
          {d.notif && (
            <div className="rounded-xl bg-red-soft px-3.5 py-3">
              <p className="text-[12px] leading-[1.5] font-medium text-red-dark">{d.notif}</p>
            </div>
          )}
        </div>
        <KartuTenang />
      </HalamanHp>

      <HalamanWeb judul="Kuis Mingguan" sub="Satu kuis setiap minggu selama 3 minggu. Kuis terbuka sesuai jadwal.">
        <div className="relative flex items-start gap-5 xl:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-5 rounded-[26px] border border-line bg-white px-7 py-8 xl:px-11 xl:py-9">
            <h2 className="text-[24px] font-extrabold xl:text-[26px]">Pilih kuis minggu ini</h2>
            <p className="text-base leading-[1.5] text-ink-2">{d.posisi.web}</p>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 xl:gap-[18px]">
              {d.kuis.map((k) => (
                <KartuMingguWeb key={k.n} k={k} />
              ))}
            </div>
            {d.notif && (
              <div className="rounded-2xl bg-red-soft px-[18px] py-3.5">
                <p className="text-sm leading-[1.5] font-medium text-red-dark">{d.notif}</p>
              </div>
            )}
          </div>

          <aside className="flex w-[260px] shrink-0 flex-col gap-4 xl:w-[320px]">
            <KartuTenang web />
            <RiwayatNilai t={d.terakhir} />
          </aside>
        </div>
      </HalamanWeb>
    </>
  );
}

type Kuis = Data["kuis"][number];

function satuan(k: Kuis, web: boolean) {
  return k.n === 3 ? (web ? "10 pasang kata" : "10 pasang") : `${k.jumlahSoal} soal`;
}

/* ---------- HP ---------- */
function KartuMinggu({ k }: { k: Kuis }) {
  const status = k.ada ? "selesai" : k.terbuka ? "terbuka" : "terkunci";
  const kotak = {
    selesai: "bg-teal-soft border-line",
    terbuka: "bg-white border-lavender",
    terkunci: "bg-[#fafaf9] border-line",
  }[status];
  return (
    <div className={`flex flex-col gap-2 rounded-2xl border-[1.5px] p-3.5 ${kotak}`}>
      <div className="flex items-center justify-between">
        <p className="text-[16px] font-extrabold">Minggu {k.n}</p>
        <Lencana status={status} web={false} />
      </div>
      <div className="flex items-center justify-between whitespace-nowrap">
        <p className="text-[12px] text-ink-2">
          Kuis {k.n} · {k.jenis} · {satuan(k, false)}
        </p>
        <p className={`font-extrabold ${status === "terkunci" ? "text-abu" : ""}`}>
          <span className="text-[22px]">{status === "terkunci" ? "—" : k.nilai}</span>
          <span className="text-[12px]"> /100</span>
        </p>
      </div>
      {status === "selesai" && (
        <Link
          href={`/kuis-hasil?kuis=${k.n}`}
          className="rounded-xl border border-line bg-white px-3 py-2.5 text-center text-[13px] font-bold transition hover:bg-cream"
        >
          Lihat hasil
        </Link>
      )}
      {status === "terbuka" && (
        <Link
          href={k.href}
          className="rounded-xl bg-red px-3 py-2.5 text-center text-[13px] font-bold text-white transition hover:brightness-95"
        >
          Mulai kuis
        </Link>
      )}
      {status === "terkunci" && (
        <button
          type="button"
          disabled
          className="cursor-not-allowed rounded-xl bg-cream px-3 py-2.5 text-center text-[13px] font-bold text-abu"
        >
          Terbuka di Minggu {k.n}
        </button>
      )}
    </div>
  );
}

/* ---------- Website ---------- */
function KartuMingguWeb({ k }: { k: Kuis }) {
  const status = k.ada ? "selesai" : k.terbuka ? "terbuka" : "terkunci";
  const kotak = {
    selesai: "bg-teal-soft border-line",
    terbuka: "bg-white border-lavender",
    terkunci: "bg-paper border-line",
  }[status];
  return (
    <div className={`flex flex-col gap-2.5 rounded-[20px] border-[1.5px] p-5 ${kotak}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-lg font-extrabold">Minggu {k.n}</p>
        <Lencana status={status} web />
      </div>
      <p className="text-sm font-semibold">
        Kuis {k.n} · {k.jenis}
      </p>
      <p className="text-[13px] text-ink-2">{satuan(k, true)}</p>
      <p className={`font-extrabold ${status === "terkunci" ? "text-abu" : ""}`}>
        <span className="text-[34px]">{status === "terkunci" ? "—" : k.nilai}</span>
        <span className="text-base"> /100</span>
      </p>
      {status === "selesai" && (
        <Link
          href={`/kuis-hasil?kuis=${k.n}`}
          className="rounded-[14px] border-[1.5px] border-line bg-white px-4 py-3 text-center text-sm font-bold transition hover:bg-cream"
        >
          Lihat hasil
        </Link>
      )}
      {status === "terbuka" && (
        <Link
          href={k.href}
          className="rounded-[14px] bg-red px-4 py-3 text-center text-sm font-bold text-white transition hover:brightness-95"
        >
          Mulai kuis
        </Link>
      )}
      {status === "terkunci" && (
        <button
          type="button"
          disabled
          className="cursor-not-allowed rounded-[14px] bg-cream px-4 py-3 text-center text-sm font-bold text-abu"
        >
          Terbuka di Minggu {k.n}
        </button>
      )}
    </div>
  );
}

function Lencana({ status, web }: { status: "selesai" | "terbuka" | "terkunci"; web: boolean }) {
  const ukuran = web ? "px-2.5 py-1 text-xs" : "px-[9px] py-[3px] text-[11px]";
  const gaya = {
    selesai: "bg-teal-soft text-teal-dark",
    terbuka: "bg-lavender-soft text-orange-dark",
    terkunci: "bg-cream text-ink-2",
  }[status];
  const teks = { selesai: "Selesai", terbuka: "Terbuka", terkunci: "Terkunci" }[status];
  return <span className={`rounded-full font-bold ${ukuran} ${gaya}`}>{teks}</span>;
}

function RiwayatNilai({ t }: { t: Data["terakhir"] }) {
  if (!t)
    return (
      <div className="flex flex-col gap-1.5 rounded-[22px] bg-[#feeee8] p-5 xl:p-[22px]">
        <span className="text-lg font-extrabold xl:text-xl">Riwayat nilai</span>
        <span className="text-[38px] font-extrabold xl:text-[44px]">— /100</span>
        <span className="text-[13px] leading-[1.5] text-ink-2">
          Belum ada kuis yang dikerjakan. Nilai mingguan tersimpan, tidak tertimpa kuis berikutnya.
        </span>
      </div>
    );
  return (
    <Link
      href={`/kuis-hasil?kuis=${t.n}`}
      className="flex flex-col gap-1.5 rounded-[22px] bg-[#feeee8] p-5 transition hover:brightness-[0.98] xl:p-[22px]"
    >
      <span className="text-lg font-extrabold xl:text-xl">Riwayat nilai</span>
      <span className="text-[38px] font-extrabold xl:text-[44px]">{t.nilai} /100</span>
      <span className="text-[13px] leading-[1.5] text-ink-2">
        Minggu {t.n}. Nilai mingguan tersimpan, tidak tertimpa kuis berikutnya.
      </span>
    </Link>
  );
}
