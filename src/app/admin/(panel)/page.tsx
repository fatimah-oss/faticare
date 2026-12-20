import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminIsi, AdminJudul, AdminMemuat, BannerContoh, Kartu, KartuStat, LinkDetail, Tabel, TeksKuis } from "@/components/admin-ui";
import { TombolUnduh } from "@/components/admin-unduh";
import { getAdmin, getDataAdmin } from "@/lib/admin";
import { angka, MODUL, olah, relatif, teksKuisCsv, teksProgres, waktuLengkap } from "@/lib/olah-admin";
import { formatJam, formatTanggalPendek, selisihHari } from "@/lib/program";

export const metadata: Metadata = { title: "Pemantauan pasien" };

const JUDUL = "Pemantauan pasien";
const SUB = "Intervensi 3 minggu · data login, progres modul, mood, dan kuis tercatat otomatis";

/* Web-13 Admin · Pemantauan pasien (dari faticare2/admin.html + HALAMAN.pantau di admin.js). */
export default function AdminPantauPage() {
  return (
    <Suspense fallback={<AdminMemuat judul={JUDUL} sub={SUB} />}>
      <Pantau />
    </Suspense>
  );
}

async function Pantau() {
  const [{ demo }, raw] = await Promise.all([getAdmin(), getDataAdmin()]);
  const d = olah(raw);
  const total = d.pasien.length;
  const loginHariIni = d.pasien.filter((p) => p.loginTerakhir && selisihHari(d.kini, p.loginTerakhir) === 0).length;
  const rataProgres = total ? d.pasien.reduce((a, p) => a + p.jumlahSelesai, 0) / total : 0;
  const m = d.mingguAktif;
  const kerjaMinggu = d.pasien.filter((p) => p.kuis[m - 1].ada).length;
  const k1 = d.pasien.filter((p) => p.kuis[0].ada);
  const rataK1 = k1.length ? Math.round(k1.reduce((a, p) => a + p.kuis[0].nilai, 0) / k1.length) : 0;

  // Log aktivitas: login, materi selesai, kuis dikerjakan
  const namaPasien = new Map(d.pasien.map((p) => [p.id, p.nama]));
  const log: { w: string; t: string }[] = [];
  raw.login.forEach((r) => log.push({ w: r.waktu, t: `${namaPasien.get(r.user_id) ?? ""} login` }));
  raw.progres.forEach((r) => {
    if (r.status === "selesai")
      log.push({ w: r.waktu, t: `${namaPasien.get(r.user_id) ?? ""} menyelesaikan Modul ${r.modul} · ${MODUL[r.modul - 1]?.judul ?? ""}` });
  });
  d.pasien.forEach((p) =>
    p.kuis.forEach((k) => {
      if (k.ada && k.waktu) log.push({ w: k.waktu, t: `${p.nama} mengerjakan Kuis Minggu ${k.n} · nilai ${k.nilai}/100` });
    }),
  );
  const logTerbaru = log
    .filter((l) => l.w)
    .sort((a, b) => Date.parse(b.w) - Date.parse(a.w))
    .slice(0, 8);

  const csv = d.pasien.map((p) => [
    p.nama,
    p.siklus,
    waktuLengkap(p.loginTerakhir),
    p.jumlahSelesai,
    p.modulSekarang || "Selesai",
    p.moodTerakhir,
    p.fatigue ?? "",
    teksKuisCsv(p.kuis[0]),
    teksKuisCsv(p.kuis[1]),
    teksKuisCsv(p.kuis[2]),
  ]);

  return (
    <>
      <AdminJudul
        judul={JUDUL}
        sub={`Intervensi 3 minggu · ${total} pasien terdaftar · data login, progres modul, mood, dan kuis tercatat otomatis`}
      />
      <AdminIsi>
        <BannerContoh demo={demo} />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <KartuStat warna="bg-teal-soft" label="Login hari ini" nilai={`${loginHariIni} / ${total}`} ket="pasien" />
          <KartuStat warna="bg-lavender-soft" label="Rata-rata progres materi" nilai={`${angka(rataProgres, 1)} / 3`} ket="modul selesai" />
          <KartuStat warna="bg-red-soft" label={`Kuis Minggu ${m} dikerjakan`} nilai={`${kerjaMinggu} / ${total}`} ket="pasien" />
          <KartuStat warna="bg-[#feeee8]" label="Rata-rata nilai Kuis 1" nilai={`${k1.length ? rataK1 : "–"} / 100`} ket={`${k1.length} pasien`} />
        </div>
        <Kartu>
          <div className="flex items-center justify-between gap-4 pb-2">
            <h2 className="text-lg font-extrabold">Ringkasan pasien</h2>
            <TombolUnduh
              namaFile="faticare-pemantauan-pasien.csv"
              kepala={["Pasien", "Siklus", "Login terakhir", "Modul selesai", "Modul sekarang", "Mood terakhir", "Fatigue pretest", "Kuis 1", "Kuis 2", "Kuis 3"]}
              baris={csv}
            />
          </div>
          <Tabel
            kolom={[
              { t: "Pasien", w: "w-[210px]" },
              { t: "Login terakhir" },
              { t: "Progres materi" },
              { t: "Mood" },
              { t: "Fatigue pretest" },
              { t: "Kuis 1" },
              { t: "Kuis 2" },
              { t: "Kuis 3" },
              { t: "", c: "text-right" },
            ]}
            baris={d.pasien.map((p) => ({
              kunci: p.id,
              sel: [
                <span key="n" className="font-semibold">
                  {p.nama}
                  {p.siklus ? ` · siklus ${p.siklus}` : ""}
                </span>,
                <span key="l" className={p.tidakLogin >= 3 ? "text-red" : ""}>
                  {relatif(p.loginTerakhir, d.kini)}
                </span>,
                teksProgres(p),
                p.moodTerakhir || "–",
                p.fatigue ?? "–",
                <TeksKuis key="k1" k={p.kuis[0]} />,
                <TeksKuis key="k2" k={p.kuis[1]} />,
                <TeksKuis key="k3" k={p.kuis[2]} />,
                <LinkDetail key="d" id={p.id} />,
              ],
            }))}
            kosong="Belum ada pasien yang mendaftar."
          />
        </Kartu>
        <Kartu>
          <h2 className="text-lg font-extrabold pb-2.5">Log aktivitas terbaru</h2>
          {logTerbaru.length ? (
            <ul className="flex flex-col gap-2.5">
              {logTerbaru.map((l, i) => (
                <li key={i} className="flex gap-4 text-sm">
                  <span className="shrink-0 min-w-[42px] font-bold text-teal-dark">
                    {selisihHari(d.kini, l.w) === 0 ? formatJam(l.w) : `${formatTanggalPendek(l.w)} ${formatJam(l.w)}`}
                  </span>
                  <span>{l.t}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-2">Belum ada aktivitas.</p>
          )}
        </Kartu>
      </AdminIsi>
    </>
  );
}
