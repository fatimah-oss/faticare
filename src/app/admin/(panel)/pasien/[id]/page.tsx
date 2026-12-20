import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminIsi, AdminJudul, AdminMemuat, BannerContoh, Kartu } from "@/components/admin-ui";
import { TombolUnduh, type SelCsv } from "@/components/admin-unduh";
import { getAdmin, getDataAdmin } from "@/lib/admin";
import {
  HARI_PENDEK,
  hariDalamMinggu,
  kategoriFatigue,
  KUIS,
  LABEL_MODUL,
  MODUL,
  olah,
  relatifLog,
  tambahHari,
  teksKuisCsv,
  waktuLengkap,
  type KuisAdmin,
} from "@/lib/olah-admin";
import { formatJam, formatTanggalPendek, tanggalWib, type StatusModul } from "@/lib/program";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const raw = await getDataAdmin();
  const p = raw.pasien.find((x) => x.id === id);
  const b = raw.biodata.find((x) => x.user_id === id);
  return { title: p ? b?.nama || p.nama : "Detail pasien" };
}

/* Web-15 Admin · Detail pasien (dari faticare2/admin-detail.html + HALAMAN.detail di admin.js). */
export default function AdminDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<AdminMemuat judul="Detail pasien" />}>
      <Detail params={params} />
    </Suspense>
  );
}

const GAYA: Record<StatusModul, string> = {
  selesai: "bg-teal-soft text-teal-dark",
  dibaca: "bg-[#feeee8] text-orange-dark",
  belum: "bg-cream text-ink-2",
};
const warnaKuis = (k: KuisAdmin) => (k.ada ? "bg-teal-soft" : k.terbuka ? "bg-lavender-soft" : "bg-cream");
const moodWarna = (m: string) => (/buruk|kurang/i.test(m) ? "bg-red-soft" : /baik/i.test(m) ? "bg-teal-soft" : "bg-cream");

function Baris({ k, v }: { k: string; v: string | number | null | undefined }) {
  return (
    <div className="flex justify-between gap-6 text-sm">
      <dt className="text-ink-2">{k}</dt>
      <dd className="font-semibold text-right">{v === undefined || v === null || v === "" ? "–" : v}</dd>
    </div>
  );
}

async function Detail({ params }: Props) {
  const [{ id }, { demo }, raw] = await Promise.all([params, getAdmin(), getDataAdmin()]);
  const d = olah(raw);
  const p = d.pasien.find((x) => x.id === decodeURIComponent(id));
  if (!p) notFound();

  const b = p.bio;
  const fatigue = b?.fatigue_pretest == null ? "" : `${b.fatigue_pretest} · ${kategoriFatigue(b.fatigue_pretest)}`;
  const login = p.login.slice().reverse().slice(0, 6);
  const hariIni = tanggalWib(d.kini);
  const hari7 = [6, 5, 4, 3, 2, 1, 0].map((i) => {
    const h = tambahHari(hariIni, -i);
    const moodHari = p.mood.filter((m) => tanggalWib(m.waktu) === h);
    return { h, mood: moodHari.length ? moodHari[moodHari.length - 1].mood : "" };
  });

  // Isi file "Unduh data pasien"
  const csv: SelCsv[][] = [
    ["Nama", p.nama],
    ["Nomor HP", p.telepon],
  ];
  const KOLOM_BIO = ["usia", "jenis_kelamin", "alamat", "pejuang_sejak", "jenis_kanker", "stadium", "siklus_kemoterapi", "fatigue_pretest", "pernah_dapat_info", "sumber_info", "sumber_lain"] as const;
  KOLOM_BIO.forEach((k) => {
    const v = b?.[k];
    csv.push([k.replace(/_/g, " "), Array.isArray(v) ? v.join(", ") : v]);
  });
  p.modul.forEach((m) => csv.push([`Modul ${m.modul}`, LABEL_MODUL[m.status] + (m.waktu ? " · " + waktuLengkap(m.waktu) : "")]));
  p.kuis.forEach((k) => csv.push([`Kuis ${k.n}`, teksKuisCsv(k)]));
  p.mood.forEach((m) => csv.push([`Mood ${waktuLengkap(m.waktu)}`, m.mood]));
  p.login.forEach((w) => csv.push(["Login", waktuLengkap(w)]));

  return (
    <>
      <AdminJudul
        judul={p.nama}
        sub={`Pasien${p.usia ? ` · ${p.usia} tahun` : ""} · Minggu ${d.mingguAktif} intervensi (hari ke-${Math.min(d.hariKe, 21)} dari 21)`}
      />
      <AdminIsi>
        <BannerContoh demo={demo} />
        <div className="grid lg:grid-cols-[400px_1fr] gap-5 items-start">
          <div className="flex flex-col gap-5">
            <Kartu>
              <h2 className="text-lg font-extrabold pb-3">Biodata &amp; pretest</h2>
              <dl className="flex flex-col gap-2.5">
                <Baris k="Jenis kelamin" v={b?.jenis_kelamin} />
                <Baris k="Usia" v={b?.usia} />
                <Baris k="Nomor HP" v={p.telepon} />
                <Baris k="Pejuang kanker sejak" v={b?.pejuang_sejak} />
                <Baris k="Alamat" v={b?.alamat} />
                <Baris k="Jenis kanker" v={b?.jenis_kanker} />
                <Baris k="Stadium" v={b?.stadium} />
                <Baris k="Siklus kemoterapi" v={p.siklus ? `Ke-${p.siklus}` : ""} />
                <Baris k="Fatigue saat pretest" v={fatigue} />
                <Baris k="Pernah dapat info manajemen kelelahan" v={b?.pernah_dapat_info} />
                <Baris k="Sumber informasi" v={[...(b?.sumber_info ?? []), b?.sumber_lain].filter(Boolean).join(", ")} />
              </dl>
              {!b && <p className="pt-3 text-sm text-red">Pasien belum mengisi biodata.</p>}
            </Kartu>
            <Kartu>
              <h2 className="text-lg font-extrabold pb-3">Riwayat login</h2>
              {login.length ? (
                <ul className="flex flex-col gap-2.5 text-sm">
                  {login.map((w, i) => (
                    <li key={i}>{relatifLog(w, d.kini)}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-2">Belum ada riwayat login.</p>
              )}
            </Kartu>
          </div>
          <div className="flex flex-col gap-5">
            <Kartu>
              <h2 className="text-lg font-extrabold pb-3">Progres modul ({p.jumlahSelesai} dari 3)</h2>
              <div className="flex flex-col gap-3">
                {p.modul.map((m) => (
                  <div key={m.modul} className="bg-paper rounded-[14px] px-3.5 py-3 flex items-center gap-3">
                    <span className={`size-8 rounded-[10px] flex items-center justify-center text-sm font-extrabold ${GAYA[m.status]}`}>{m.modul}</span>
                    <span className="flex-1 min-w-0 text-[15px] font-semibold">
                      Modul {m.modul}. {MODUL[m.modul - 1].judul}
                    </span>
                    <span className={`rounded-lg px-2 py-1 text-xs font-bold ${GAYA[m.status]}`}>{LABEL_MODUL[m.status]}</span>
                    <span className="w-[86px] text-right text-xs text-ink-2">
                      {m.status === "selesai" && m.waktu ? `${formatTanggalPendek(m.waktu)}, ${formatJam(m.waktu)}` : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </Kartu>
            <Kartu>
              <h2 className="text-lg font-extrabold pb-3">Nilai kuis mingguan</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {p.kuis.map((k) => (
                  <div key={k.n} className={`${warnaKuis(k)} rounded-[16px] px-4 py-3.5 flex flex-col gap-1`}>
                    <p className="text-[13px] font-semibold">
                      Minggu {k.n} · {KUIS[k.n - 1].jenis}
                    </p>
                    <p className="text-[26px] font-extrabold">{k.ada ? `${k.nilai} /100` : k.terbuka ? "0 /100" : "—"}</p>
                    <p className={`text-xs ${!k.ada && k.terbuka ? "text-orange-dark" : "text-ink-2"}`}>
                      {k.ada ? `Selesai · ${k.waktu ? formatTanggalPendek(k.waktu) : ""}` : k.terbuka ? "Belum dikerjakan" : "Terkunci"}
                    </p>
                  </div>
                ))}
              </div>
            </Kartu>
            <Kartu>
              <h2 className="text-lg font-extrabold pb-3">Mood 7 hari terakhir</h2>
              <div className="grid grid-cols-7 gap-2">
                {hari7.map((x) => (
                  <div key={x.h} className={`${x.mood ? moodWarna(x.mood) : "bg-cream"} rounded-xl px-1 py-2 text-center`}>
                    <p className="text-xs text-ink-2">{HARI_PENDEK[hariDalamMinggu(x.h)]}</p>
                    <p className="text-xs font-bold leading-tight">{x.mood || "–"}</p>
                  </div>
                ))}
              </div>
            </Kartu>
            <div>
              <TombolUnduh
                namaFile={`faticare-${p.nama.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`}
                kepala={["Data", "Nilai"]}
                baris={csv}
                teks="Unduh data pasien"
                putih
              />
            </div>
          </div>
        </div>
      </AdminIsi>
    </>
  );
}
