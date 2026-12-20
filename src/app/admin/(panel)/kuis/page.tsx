import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminIsi, AdminJudul, BannerContoh } from "@/components/admin-ui";
import { getAdmin, getDataAdmin } from "@/lib/admin";
import { KUIS, olah, waktuLengkap } from "@/lib/olah-admin";
import { formatJam, formatTanggalPendek } from "@/lib/program";
import { HasilKuis, type MingguKuis } from "./hasil-kuis";

export const metadata: Metadata = { title: "Hasil kuis mingguan" };

/* Web-16 Admin · Hasil kuis mingguan (dari faticare2/admin-kuis.html + HALAMAN.kuis di admin.js). */
export default function AdminKuisPage({ searchParams }: { searchParams: Promise<{ minggu?: string | string[] }> }) {
  return (
    <>
      <AdminJudul judul="Hasil kuis mingguan" sub="Nilai tiap minggu tersimpan sebagai riwayat dan tidak tertimpa kuis berikutnya." />
      <AdminIsi>
        <Suspense fallback={<div className="bg-white rounded-[22px] p-6 text-ink-2" role="status">Memuat data…</div>}>
          <Isi searchParams={searchParams} />
        </Suspense>
      </AdminIsi>
    </>
  );
}

async function Isi({ searchParams }: { searchParams: Promise<{ minggu?: string | string[] }> }) {
  const [{ minggu }, { demo }, raw] = await Promise.all([searchParams, getAdmin(), getDataAdmin()]);
  const d = olah(raw);

  const data: MingguKuis[] = KUIS.map(({ n, jenis, jumlahSoal }) => {
    const sudah = d.pasien.filter((p) => p.kuis[n - 1].ada);
    const nilai = sudah.map((p) => p.kuis[n - 1].nilai);
    const maks = nilai.length ? Math.max(...nilai) : null;
    const min = nilai.length ? Math.min(...nilai) : null;
    const rata = nilai.length ? Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length) : null;

    // Soal yang paling sering salah (Minggu 1 & 2 dicatat per soal)
    const stat: Record<string, { b: number; t: number }> = {};
    sudah.forEach((p) => {
      Object.entries(p.kuis[n - 1].perSoal).forEach(([s, benar]) => {
        stat[s] ??= { b: 0, t: 0 };
        stat[s].t++;
        if (benar) stat[s].b++;
      });
    });
    const soal = Object.entries(stat)
      .map(([s, x]) => ({ s, p: Math.round((x.b / x.t) * 100) }))
      .sort((a, b) => a.p - b.p)
      .slice(0, 4);

    return {
      n,
      jenis,
      kunci: n > d.mingguAktif && !d.pasien.some((p) => p.kuis[n - 1].ada),
      total: d.pasien.length,
      rata,
      maks,
      min,
      jumlahMaks: nilai.filter((v) => v === maks).length,
      jumlahMin: nilai.filter((v) => v === min).length,
      soal,
      baris: sudah.map((p) => {
        const k = p.kuis[n - 1];
        return {
          id: p.id,
          nama: p.nama,
          tanggal: k.waktu ? `${formatTanggalPendek(k.waktu)}, ${formatJam(k.waktu)}` : "",
          benar: `${k.benar}/${jumlahSoal}`,
          nilai: k.nilai,
          salah: k.salah.length ? k.salah.join(", ") : "—",
        };
      }),
      csv: sudah.map((p) => {
        const k = p.kuis[n - 1];
        return [p.nama, waktuLengkap(k.waktu), `${k.benar}/${jumlahSoal}`, k.nilai, k.salah.join(", ")];
      }),
    };
  });

  const diminta = Number(Array.isArray(minggu) ? minggu[0] : minggu);
  const awal = diminta >= 1 && diminta <= 3 ? Math.floor(diminta) : Math.max(1, Math.min(d.mingguAktif, 3));

  return (
    <>
      <BannerContoh demo={demo} />
      <HasilKuis data={data} awal={awal} />
    </>
  );
}
