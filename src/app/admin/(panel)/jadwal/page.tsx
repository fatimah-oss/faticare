import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminIsi, AdminJudul, BannerContoh, Kartu } from "@/components/admin-ui";
import { getAdmin, getDataAdmin } from "@/lib/admin";
import {
  jamTitik,
  NOTIF,
  olah,
  rentang,
  tambahHari,
  tanggalPanjang,
  waktuWib,
  type KunciNotif,
} from "@/lib/olah-admin";
import { formatTanggalPendek, tanggalWib } from "@/lib/program";
import { DaftarNotif, KartuJadwal } from "./pengaturan-jadwal";

export const metadata: Metadata = { title: "Jadwal & notifikasi" };

/* Web-17 Admin · Jadwal & notifikasi (dari faticare2/admin-jadwal.html + HALAMAN.jadwal di admin.js). */
export default function AdminJadwalPage() {
  return (
    <>
      <AdminJudul judul="Jadwal & notifikasi" sub="Atur kapan modul dan kuis terbuka, serta notifikasi yang dikirim ke pasien." />
      <AdminIsi>
        <Suspense fallback={<div className="bg-white rounded-[22px] p-6 text-ink-2" role="status">Memuat data…</div>}>
          <Isi />
        </Suspense>
      </AdminIsi>
    </>
  );
}

async function Isi() {
  const [{ demo }, raw] = await Promise.all([getAdmin(), getDataAdmin()]);
  const d = olah(raw);
  const aturan = Object.fromEntries(
    NOTIF.map(([k, , , bawaan]) => {
      const v = d.pengaturan[k];
      return [k, v === undefined || v === "" ? bawaan : v === "ya" || v === "true"];
    }),
  ) as Record<KunciNotif, boolean>;
  const mulai = d.mulai;
  const total = d.pasien.length;

  const minggu = [1, 2, 3].map((m) => {
    const a = tambahHari(mulai, (m - 1) * 7);
    const b = tambahHari(mulai, m * 7 - 1);
    const st =
      m < d.mingguAktif || (m === d.mingguAktif && d.hariKe > 21)
        ? ["Selesai", "bg-teal-soft", "text-teal-dark"]
        : m === d.mingguAktif
          ? ["Berjalan", "bg-lavender-soft", "text-orange-dark"]
          : ["Akan datang", "bg-cream", "text-ink-2"];
    return { m, rentang: rentang(a, b), st };
  });

  // Notifikasi yang dijadwalkan sistem (sudah lewat), terbaru di atas
  const kejadian: { w: string; t: string; k: string }[] = [];
  for (let m = 1; m <= 3; m++) {
    const buka = waktuWib(tambahHari(mulai, (m - 1) * 7), 8, 0);
    const tglKuis = tambahHari(mulai, m * 7 - 1);
    const kuis = waktuWib(tglKuis, 8, 0);
    if (aturan.notif_modul_baru) kejadian.push({ w: buka, t: `Modul ${m} sudah bisa dibaca`, k: `Ke ${total} pasien` });
    if (aturan.notif_kuis_akhir) kejadian.push({ w: kuis, t: `Kuis Minggu ${m} sudah dibuka`, k: `Ke ${total} pasien` });
    if (aturan.notif_kuis_belum)
      kejadian.push({
        w: waktuWib(tambahHari(tglKuis, 2), 8, 0),
        t: `Pengingat Kuis Minggu ${m} belum dikerjakan`,
        k: `Ke ${d.pasien.filter((p) => !p.kuis[m - 1].ada).length} pasien`,
      });
  }
  if (aturan.notif_tidak_login) {
    d.pasien.forEach((p) => {
      if (p.loginTerakhir && p.tidakLogin >= 3 && p.tidakLogin < 99)
        kejadian.push({
          w: waktuWib(tambahHari(tanggalWib(p.loginTerakhir), 3), 9, 0),
          t: `${p.nama} tidak login ${p.tidakLogin} hari`,
          k: "Ke admin",
        });
    });
  }
  const kini = Date.parse(d.kini);
  const terkirim = kejadian
    .filter((k) => Date.parse(k.w) <= kini)
    .sort((a, b) => Date.parse(b.w) - Date.parse(a.w))
    .slice(0, 6);

  return (
    <>
      <BannerContoh demo={demo} />
      <KartuJadwal mulai={mulai} keterangan={`Tanggal mulai kelompok: ${tanggalPanjang(mulai)} · ${total} pasien`} demo={demo}>
        <div className="mt-4 grid md:grid-cols-3 gap-4">
          {minggu.map(({ m, rentang, st }) => (
            <div key={m} className={`${st[1]} rounded-[20px] px-[18px] py-4 flex flex-col gap-2`}>
              <div className="flex justify-between gap-2">
                <p className="text-lg font-extrabold">Minggu {m}</p>
                <p className={`text-[13px] font-bold ${st[2]}`}>{st[0]}</p>
              </div>
              <p className="text-sm">{rentang}</p>
              <ul className="text-sm flex flex-col gap-1">
                <li>• Modul {m} dibuka hari ke-{(m - 1) * 7 + 1}</li>
                <li>• Kuis {m} dibuka hari ke-{m * 7}</li>
              </ul>
            </div>
          ))}
        </div>
      </KartuJadwal>
      <div className="grid xl:grid-cols-[1fr_420px] gap-5 items-start">
        <Kartu>
          <h2 className="text-xl font-extrabold pb-3">Notifikasi otomatis</h2>
          <DaftarNotif
            notif={NOTIF.map(([kunci, judul, ket]) => ({ kunci, judul, ket }))}
            aturan={aturan}
            demo={demo}
          />
          <p className="pt-3 text-xs text-ink-2">Pengaturan disimpan ke tabel pengaturan di database Supabase.</p>
        </Kartu>
        <Kartu>
          <h2 className="text-xl font-extrabold pb-3">Notifikasi terkirim</h2>
          {terkirim.length ? (
            <ul className="flex flex-col gap-3">
              {terkirim.map((k, i) => (
                <li key={i} className="flex flex-col">
                  <span className="text-[13px] font-bold text-teal-dark">
                    {formatTanggalPendek(k.w)} {jamTitik(k.w)}
                  </span>
                  <span className="text-sm font-semibold">{k.t}</span>
                  <span className="text-xs text-ink-2">{k.k}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-2">Belum ada notifikasi.</p>
          )}
        </Kartu>
      </div>
    </>
  );
}
