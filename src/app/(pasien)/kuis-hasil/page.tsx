import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HalamanHp, HalamanWeb, KartuInfo } from "@/components/kuis-ui";
import { Memuat } from "@/components/memuat";
import { getPasien, getProgram } from "@/lib/pasien";
import { formatJam, formatTanggalPendek, KUIS, MODUL, selisihHari } from "@/lib/program";
import { bacaPasangan, barisTerakhir, KUIS_1, KUIS_2, KUIS_3_A, KUIS_3_B } from "@/lib/soal-kuis";

export const metadata: Metadata = { title: "Hasil Kuis" };

type Props = { searchParams: Promise<{ kuis?: string | string[] }> };

/* HP-09 / Web-09 Kuis - Hasil (dari faticare2/kuis-hasil.html), hasil kuis N dari Supabase.
   /kuis-hasil?kuis=N; tanpa `kuis` → kuis terakhir yang sudah dikerjakan. */
export default function KuisHasilPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<Memuat />}>
      <Hasil searchParams={searchParams} />
    </Suspense>
  );
}

type Butir = { no: string; benar: boolean; kunci: string; modul: number; materi: string };

function kapan(waktu: string) {
  const beda = selisihHari(new Date(), waktu);
  const hari = beda === 0 ? "hari ini" : beda === 1 ? "kemarin" : `pada ${formatTanggalPendek(waktu)}`;
  return `${hari} pukul ${formatJam(waktu)}`;
}

async function ambil(searchParams: Props["searchParams"]) {
  const [{ kuis: q }, p, { demo }] = await Promise.all([searchParams, getProgram(), getPasien()]);
  const baris = p.jawabanKuis;
  const waktuAkhir = (n: number) =>
    baris
      .filter((r) => r.kuis === n)
      .map((r) => r.waktu)
      .sort()
      .pop() ?? null;

  let n = Number(Array.isArray(q) ? q[0] : q);
  if (![1, 2, 3].includes(n)) {
    // Kuis terakhir yang sudah dikerjakan (jawaban paling baru).
    const selesai = p.kuis.filter((k) => k.ada).sort((a, b) => (waktuAkhir(a.n) ?? "").localeCompare(waktuAkhir(b.n) ?? ""));
    n = selesai.pop()?.n ?? 0;
  }
  const lonceng = !p.kuisMingguIni.ada;
  if (!n) return { keadaan: "kosong" as const, lonceng, demo };

  const k = p.kuis[n - 1];
  if (!k.terbuka) return { keadaan: "terkunci" as const, n, lonceng, demo };
  if (!k.ada) return { keadaan: "belum" as const, n, lonceng, demo };

  let butir: Butir[];
  if (n === 1) {
    const akhir = barisTerakhir(baris, 1, KUIS_1.length);
    butir = KUIS_1.map((s, i) => ({ no: String(i + 1), benar: akhir[i]?.benar === true, kunci: s.kunci, modul: s.modul, materi: s.materi }));
  } else if (n === 2) {
    const akhir = barisTerakhir(baris, 2, KUIS_2.length);
    butir = KUIS_2.map((s, i) => ({ no: String(i + 1), benar: akhir[i]?.benar === true, kunci: s.kata, modul: s.modul, materi: s.materi }));
  } else {
    const terakhir = baris.filter((r) => r.kuis === 3).sort((a, b) => a.waktu.localeCompare(b.waktu)).pop();
    const jawab = bacaPasangan(terakhir?.jawaban ?? "");
    butir = KUIS_3_A.map((a) => ({
      no: a.no,
      benar: jawab[a.no] === a.kunci,
      kunci: a.kunci,
      modul: a.modul,
      materi: `${a.kata.toLowerCase()} = ${KUIS_3_B.find((b) => b.kode === a.kunci)?.arti.toLowerCase()}`,
    }));
  }

  // Materi yang perlu dipelajari lagi: soal yang salah, dikelompokkan per modul.
  const kata = n === 3 ? "pasangan" : "soal";
  const perModul = new Map<number, Butir[]>();
  butir.filter((b) => !b.benar).forEach((b) => perModul.set(b.modul, [...(perModul.get(b.modul) ?? []), b]));
  const ulang = [...perModul.entries()].map(([m, daftar]) => {
    const nomor = daftar.map((b) => b.no);
    const sebut = nomor.length > 1 ? `${nomor.slice(0, -1).join(", ")} dan ${nomor[nomor.length - 1]}` : nomor[0];
    return {
      modul: MODUL[m - 1],
      keterangan: `Dari ${kata} ${sebut}: ${[...new Set(daftar.map((b) => b.materi))].join("; ")}`,
    };
  });

  const berikut = p.kuis[n];
  const info = !berikut
    ? "Ini kuis terakhir program FatiCare."
    : berikut.terbuka
      ? `Kuis Minggu ${berikut.n} sudah terbuka.`
      : `Kuis Minggu ${berikut.n} terbuka saat memasuki minggu ${["", "pertama", "kedua", "ketiga"][berikut.n]}.`;

  const w = waktuAkhir(n)!;
  return {
    keadaan: "ada" as const,
    n,
    lonceng,
    demo,
    jenis: KUIS[n - 1].jenis.toLowerCase(),
    href: KUIS[n - 1].href,
    nilai: k.nilai,
    benar: k.benar,
    jumlah: KUIS[n - 1].jumlahSoal,
    selesai: kapan(w),
    butir,
    ulang,
    info,
  };
}

type Data = Extract<Awaited<ReturnType<typeof ambil>>, { keadaan: "ada" }>;

async function Hasil({ searchParams }: Props) {
  const d = await ambil(searchParams);

  if (d.keadaan !== "ada") {
    const catatanDemo = d.demo ? " (Mode contoh: jawaban kuis tidak disimpan.)" : "";
    const kartu =
      d.keadaan === "terkunci"
        ? { judul: `Kuis ini terbuka di minggu ke-${d.n}`, isi: `Hasil Kuis ${d.n} bisa dilihat setelah kuisnya terbuka dan dikerjakan.`, gembok: true }
        : d.keadaan === "belum"
          ? { judul: `Kuis ${d.n} belum dikerjakan`, isi: `Kerjakan Kuis Minggu ${d.n} terlebih dahulu untuk melihat hasilnya.${catatanDemo}`, gembok: false }
          : { judul: "Belum ada hasil kuis", isi: `Kerjakan kuis minggu ini terlebih dahulu untuk melihat hasilnya.${catatanDemo}`, gembok: false };
    const judul = d.keadaan === "kosong" ? "Hasil Kuis" : `Hasil Kuis Minggu ${d.n}`;
    return (
      <>
        <HalamanHp judul={judul} sub="Nilai tiap minggu tersimpan sebagai riwayat." lonceng={d.lonceng}>
          <KartuInfo {...kartu} />
        </HalamanHp>
        <HalamanWeb judul={judul} sub="Nilai tiap minggu tersimpan sebagai riwayat.">
          <KartuInfo web {...kartu} />
        </HalamanWeb>
      </>
    );
  }

  const sub = `Kuis Minggu ${d.n} (${d.jenis}), diselesaikan ${d.selesai}.`;
  return (
    <>
      <TampilanHp d={d} sub={sub} />
      <TampilanWeb d={d} sub={sub} />
    </>
  );
}

/* ---------- HP-09 ---------- */
function TampilanHp({ d, sub }: { d: Data; sub: string }) {
  const kolom = d.n === 2 ? "grid-cols-4" : "grid-cols-5";
  return (
    <HalamanHp judul={`Hasil Kuis Minggu ${d.n}`} sub={sub} lonceng={d.lonceng}>
      {/* Skor */}
      <div className="flex flex-col items-center gap-2 rounded-[22px] border border-line bg-[#feeee8] p-5">
        <p className="text-[15px] font-bold">Skor Minggu {d.n}</p>
        <p className="text-center font-extrabold">
          <span className="text-[72px]">{d.nilai}</span>
          <span className="text-[26px]">/100</span>
        </p>
        <p className="text-[15px]">
          {d.benar} dari {d.jumlah} jawaban benar
        </p>
        <div className="flex w-full flex-col gap-1 rounded-2xl bg-white p-4 text-center">
          <p className="text-[18px] leading-[1.3] font-extrabold">Tetap semangat karena kami selalu ada</p>
          <p className="text-[13px] text-ink-2">Nilai ini tersimpan sebagai riwayat Minggu {d.n}.</p>
        </div>
      </div>

      {/* Jawaban per soal */}
      <div className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white p-4">
        <h2 className="text-[17px] font-extrabold">{d.n === 3 ? "Jawaban per pasangan" : "Jawaban per soal"}</h2>
        <div className={`grid gap-1.5 ${kolom}`}>
          {d.butir.map((b) => (
            <div key={b.no} className={`flex flex-col items-center gap-px rounded-[10px] py-2 ${b.benar ? "bg-teal-soft" : "bg-red-soft"}`}>
              <p className="text-[15px] font-extrabold">{b.no}</p>
              <p className={`text-[11px] font-bold ${b.benar ? "text-teal-dark" : "text-red-dark"}`}>{b.benar ? "Benar" : "Ulang"}</p>
            </div>
          ))}
        </div>
      </div>

      {d.ulang.length > 0 && <h2 className="text-[17px] font-extrabold">Materi yang perlu dipelajari lagi</h2>}
      {d.ulang.map((u) => (
        <div key={u.modul.n} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3.5">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#feeee8] text-[15px] font-extrabold">
              {u.modul.n}
            </span>
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="text-[15px] font-extrabold">{u.modul.judul}</p>
              <p className="text-[13px] leading-[1.45] text-ink-2">{u.keterangan}</p>
            </div>
          </div>
          <Link
            href={u.modul.href}
            className="flex h-14 items-center justify-center rounded-2xl border border-orange bg-[#feeee8] px-7 text-[18px] font-bold text-orange-dark transition hover:brightness-95"
          >
            Baca lagi
          </Link>
        </div>
      ))}

      {/* Kunci jawaban */}
      <div className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white p-4">
        <h2 className="text-[17px] font-extrabold">Kunci jawaban</h2>
        <div className={`grid gap-[5px] ${d.n === 2 ? "grid-cols-2" : "grid-cols-5"}`}>
          {d.butir.map((b) => (
            <div key={b.no} className="flex flex-col items-center gap-px rounded-[10px] border border-line bg-[#fafaf9] py-1.5">
              <p className="text-[11px] font-semibold text-ink-2">{b.no}</p>
              <p className="text-[15px] font-extrabold">{b.kunci}</p>
            </div>
          ))}
        </div>
        <p className="text-[12px] leading-[1.45] text-ink-2">Mohon dicek ulang oleh perawat atau pembimbing sebelum dipakai.</p>
      </div>

      <div className="flex flex-col gap-2.5">
        <Link
          href={d.href}
          className="flex h-14 items-center justify-center rounded-2xl bg-red px-7 text-[18px] font-bold text-white transition hover:brightness-95"
        >
          Ulangi kuis
        </Link>
        <Link
          href="/dashboard"
          className="flex h-14 items-center justify-center rounded-2xl border-2 border-line bg-white px-7 text-[18px] font-bold transition hover:bg-cream"
        >
          Ke dashboard
        </Link>
      </div>
    </HalamanHp>
  );
}

/* ---------- Web-09 ---------- */
function TampilanWeb({ d, sub }: { d: Data; sub: string }) {
  const kolom = d.n === 2 ? "grid-cols-4" : "grid-cols-5";
  const kolomKunci = d.n === 2 ? "grid-cols-4" : "grid-cols-5 xl:grid-cols-10";
  return (
    <HalamanWeb judul={`Hasil Kuis Minggu ${d.n}`} sub={sub}>
      <div className="relative flex items-stretch gap-5 xl:gap-6">
        {/* Skor */}
        <div className="flex w-[340px] shrink-0 flex-col items-center gap-3.5 rounded-[28px] border border-line bg-[#feeee8] p-7 xl:w-[420px] xl:p-9">
          <p className="text-lg font-bold">Skor Minggu {d.n}</p>
          <p className="text-center font-extrabold whitespace-nowrap">
            <span className="text-[80px] xl:text-[96px]">{d.nilai}</span>
            <span className="text-[28px] xl:text-[32px]">/100</span>
          </p>
          <p className="text-[17px]">
            {d.benar} dari {d.jumlah} jawaban benar
          </p>
          <div className="flex w-full flex-col gap-1.5 rounded-[20px] bg-paper p-5 text-center">
            <p className="text-[20px] leading-[1.3] font-extrabold xl:text-[22px]">Tetap semangat karena kami selalu ada</p>
            <p className="text-[15px] leading-[1.5] text-ink-2">
              Nilai ini tersimpan sebagai riwayat Minggu {d.n}. {d.info}
            </p>
          </div>
          <div className="flex-1" />
          <div className="flex w-full flex-col gap-2.5 xl:flex-row">
            <Link
              href={d.href}
              className="flex h-14 min-w-0 flex-1 items-center justify-center rounded-2xl bg-red px-7 text-lg font-bold whitespace-nowrap text-white transition hover:brightness-95"
            >
              Ulangi kuis
            </Link>
            <Link
              href="/dashboard"
              className="flex h-14 min-w-0 flex-1 items-center justify-center rounded-2xl border-2 border-line bg-white px-7 text-lg font-bold whitespace-nowrap transition hover:bg-cream"
            >
              Ke dashboard
            </Link>
          </div>
        </div>

        {/* Rincian */}
        <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-3xl border border-line bg-white p-6">
          <h2 className="text-xl font-extrabold">{d.n === 3 ? "Jawaban per pasangan" : "Jawaban per soal"}</h2>
          <div className={`grid gap-2 whitespace-nowrap ${kolom}`}>
            {d.butir.map((b) => (
              <div key={b.no} className={`flex flex-col items-center gap-0.5 rounded-xl py-2.5 ${b.benar ? "bg-teal-soft" : "bg-red-soft"}`}>
                <p className="text-[17px] font-extrabold">{b.no}</p>
                <p className={`text-[13px] font-bold ${b.benar ? "text-teal-dark" : "text-red-dark"}`}>{b.benar ? "Benar" : "Coba lagi"}</p>
              </div>
            ))}
          </div>

          {d.ulang.length > 0 && <h2 className="text-xl font-extrabold">Materi yang perlu dipelajari lagi</h2>}
          {d.ulang.map((u) => (
            <div key={u.modul.n} className="flex items-center gap-4 rounded-[18px] border-2 border-line bg-white px-[18px] py-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#feeee8] text-base font-extrabold">
                {u.modul.n}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-base font-extrabold">{u.modul.judul}</p>
                <p className="text-sm text-ink-2">{u.keterangan}</p>
              </div>
              <Link
                href={u.modul.href}
                className="flex h-14 shrink-0 items-center justify-center rounded-2xl border border-orange bg-[#feeee8] px-5 text-lg font-bold whitespace-nowrap text-orange-dark transition hover:brightness-95 xl:px-7"
              >
                Baca lagi
              </Link>
            </div>
          ))}

          <h2 className="text-xl font-extrabold">Kunci jawaban</h2>
          <div className={`grid gap-2 whitespace-nowrap ${kolomKunci}`}>
            {d.butir.map((b) => (
              <div key={b.no} className="flex flex-col items-center gap-0.5 rounded-xl border border-line bg-paper py-2">
                <p className="text-[13px] font-semibold text-ink-2">{b.no}</p>
                <p className="text-lg font-extrabold">{b.kunci}</p>
              </div>
            ))}
          </div>
          <p className="text-[13px] text-ink-2">
            Kunci sudah disesuaikan dengan isi soal. Mohon dicek ulang oleh perawat atau pembimbing sebelum dipakai.
          </p>
        </div>
      </div>
    </HalamanWeb>
  );
}
