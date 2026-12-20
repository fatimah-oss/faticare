"use client";

import { useMemo, useState } from "react";
import { Kartu, LinkDetail, Tabel } from "@/components/admin-ui";
import { TombolUnduh } from "@/components/admin-unduh";
import type { PasienAdmin } from "@/lib/olah-admin";

/* Pencarian + filter + tabel daftar pasien (state di browser, data dari server). */
export function DaftarPasien({ pasien, mingguAktif }: { pasien: PasienAdmin[]; mingguAktif: number }) {
  const [cari, setCari] = useState("");
  const [status, setStatus] = useState("");
  const [kanker, setKanker] = useState("");

  const jenis = useMemo(() => [...new Set(pasien.map((p) => p.kankerLengkap).filter(Boolean))], [pasien]);
  const q = cari.trim().toLowerCase();
  const daftar = pasien.filter(
    (p) =>
      (!q || p.nama.toLowerCase().includes(q)) &&
      (!status || (status === "aktif" ? p.tidakLogin < 3 : p.tidakLogin >= 3)) &&
      (!kanker || p.kankerLengkap === kanker),
  );

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <label className="flex-1 min-w-[240px] h-[43px] bg-white rounded-[14px] flex items-center gap-2.5 px-[18px]">
          <img src="/img/web/icon-search.svg" alt="" width={18} height={18} />
          <span className="sr-only">Cari nama pasien</span>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama pasien…"
            className="flex-1 min-w-0 bg-transparent text-[15px] outline-none placeholder:text-abu"
          />
        </label>
        <Pilih
          label="Semua status"
          nilai={status}
          ubah={setStatus}
          opsi={[
            ["aktif", "Aktif"],
            ["tidak", "Tidak login ≥ 3 hari"],
          ]}
        />
        <Pilih label="Semua jenis kanker" nilai={kanker} ubah={setKanker} opsi={jenis.map((j) => [j, j])} />
      </div>
      <Kartu>
        <div className="flex items-center justify-between gap-4 pb-2">
          <h2 className="text-lg font-extrabold">{pasien.length} pasien terdaftar</h2>
          <TombolUnduh
            namaFile="faticare-daftar-pasien.csv"
            kepala={["ID", "Nama", "Nomor HP", "Usia", "Jenis kelamin", "Alamat", "Pejuang sejak", "Jenis kanker", "Stadium", "Siklus kemoterapi", "Fatigue pretest", "Pernah dapat info", "Sumber info", "Sumber lain", "Status"]}
            baris={() =>
              daftar.map((p) => {
                const b = p.bio;
                return [
                  p.id,
                  p.nama,
                  p.telepon,
                  b?.usia,
                  b?.jenis_kelamin,
                  b?.alamat,
                  b?.pejuang_sejak,
                  b?.jenis_kanker,
                  b?.stadium,
                  b?.siklus_kemoterapi,
                  b?.fatigue_pretest,
                  b?.pernah_dapat_info,
                  b?.sumber_info?.join(", "),
                  b?.sumber_lain,
                  p.tidakLogin >= 3 ? `Tidak login ${p.tidakLogin >= 99 ? "sama sekali" : p.tidakLogin + " hari"}` : "Aktif",
                ];
              })
            }
          />
        </div>
        <Tabel
          kolom={[
            { t: "Pasien" },
            { t: "Usia" },
            { t: "Jenis kanker" },
            { t: "Stadium" },
            { t: "Siklus" },
            { t: "Fatigue pretest" },
            { t: "Info manajemen kelelahan" },
            { t: "Minggu" },
            { t: "Status" },
            { t: "", c: "text-right" },
          ]}
          baris={daftar.map((p) => ({
            kunci: p.id,
            sel: [
              <span key="n" className="font-semibold">{p.nama}</span>,
              p.usia || "–",
              p.kanker || "–",
              p.stadium || "–",
              p.siklus || "–",
              p.fatigue ?? "–",
              p.info,
              `Minggu ${mingguAktif}`,
              p.tidakLogin >= 3 ? (
                <span key="s" className="text-red whitespace-nowrap">
                  Tidak login {p.tidakLogin >= 99 ? "sama sekali" : `${p.tidakLogin} hari`}
                </span>
              ) : (
                <span key="s" className="text-teal-dark">Aktif</span>
              ),
              <LinkDetail key="d" id={p.id} />,
            ],
          }))}
          kosong={pasien.length ? "Tidak ada pasien yang cocok dengan pencarian." : "Belum ada pasien yang mendaftar."}
        />
        <p className="pt-3 text-[13px] text-ink-2">
          Menampilkan {daftar.length} dari {pasien.length} pasien
        </p>
      </Kartu>
    </>
  );
}

function Pilih({ label, nilai, ubah, opsi }: { label: string; nilai: string; ubah: (v: string) => void; opsi: [string, string][] }) {
  return (
    <label className="relative shrink-0">
      <span className="sr-only">{label}</span>
      <select
        value={nilai}
        onChange={(e) => ubah(e.target.value)}
        className="appearance-none h-[43px] pl-4 pr-10 rounded-[14px] bg-white text-[15px] font-semibold outline-none border border-white focus:border-teal"
      >
        <option value="">{label}</option>
        {opsi.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      <img
        src="/img/web/biodata-icon-chev.svg"
        alt=""
        width={16}
        height={16}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
      />
    </label>
  );
}
