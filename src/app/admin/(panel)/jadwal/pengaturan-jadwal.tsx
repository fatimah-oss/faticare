"use client";

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { simpanPengaturan } from "@/app/admin/actions";
import { Ikon, Kartu } from "@/components/admin-ui";
import { toast } from "@/components/toast";

const PESAN_CONTOH = "Mode contoh: perubahan tidak disimpan.";

/* Kartu "Jadwal intervensi 3 minggu" dengan formulir ubah tanggal mulai. */
export function KartuJadwal({
  mulai,
  keterangan,
  demo,
  children,
}: {
  mulai: string;
  keterangan: string;
  demo: boolean;
  children: ReactNode;
}) {
  const [buka, setBuka] = useState(false);
  const [tanggal, setTanggal] = useState(mulai);
  const [pesan, setPesan] = useState("");
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const ubah = () => {
    setTanggal(mulai);
    setPesan("");
    setBuka(true);
    setTimeout(() => input.current?.focus());
  };

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (demo) {
      setPesan("");
      toast(PESAN_CONTOH);
      return;
    }
    setPesan("Menyimpan…");
    startTransition(async () => {
      const res = await simpanPengaturan({ tanggal_mulai: tanggal }).catch(() => ({
        ok: false as const,
        pesan: "Tidak bisa terhubung ke server. Periksa koneksi internet Anda.",
      }));
      if (res.ok) {
        setPesan("");
        setBuka(false);
        toast("Tersimpan");
      } else {
        setPesan(res.pesan);
      }
    });
  };

  return (
    <Kartu>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-extrabold">Jadwal intervensi 3 minggu</h2>
          <p className="text-[13px] text-ink-2">{keterangan}</p>
        </div>
        <button
          type="button"
          onClick={ubah}
          className="shrink-0 h-9 px-4 rounded-xl border border-line bg-white flex items-center gap-2 text-[13px] font-bold text-teal-dark hover:bg-teal-soft transition"
        >
          <Ikon nama="jadwal" ukuran={16} />
          Ubah tanggal mulai
        </button>
      </div>
      {buka && (
        <form onSubmit={simpan} className="mt-3 flex flex-wrap items-center gap-2">
          <label className="text-sm font-semibold" htmlFor="tgl-mulai">
            Tanggal mulai baru
          </label>
          <input
            ref={input}
            id="tgl-mulai"
            type="date"
            required
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="h-10 px-3 rounded-xl border-2 border-line text-sm outline-none focus:border-teal"
          />
          <button type="submit" disabled={pending} className="h-10 px-4 rounded-xl bg-teal text-white text-sm font-bold disabled:opacity-60">
            Simpan
          </button>
          <button type="button" onClick={() => setBuka(false)} className="h-10 px-4 rounded-xl border border-line text-sm font-bold">
            Batal
          </button>
          <span className="text-sm" role="status">
            {pesan}
          </span>
        </form>
      )}
      {children}
    </Kartu>
  );
}

/* Sakelar notifikasi otomatis; tiap perubahan langsung disimpan. */
export function DaftarNotif({
  notif,
  aturan,
  demo,
}: {
  notif: { kunci: string; judul: string; ket: string }[];
  aturan: Record<string, boolean>;
  demo: boolean;
}) {
  const [nilai, setNilai] = useState(aturan);
  const [, startTransition] = useTransition();

  const ganti = (kunci: string, aktif: boolean) => {
    setNilai((v) => ({ ...v, [kunci]: aktif }));
    if (demo) {
      toast(PESAN_CONTOH);
      return;
    }
    startTransition(async () => {
      const res = await simpanPengaturan({ [kunci]: aktif }).catch(() => ({
        ok: false as const,
        pesan: "Tidak bisa terhubung ke server. Periksa koneksi internet Anda.",
      }));
      if (res.ok) {
        toast("Tersimpan");
      } else {
        setNilai((v) => ({ ...v, [kunci]: !aktif }));
        toast(res.pesan || "Gagal menyimpan.");
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {notif.map((n) => (
        <label key={n.kunci} className="bg-paper rounded-[14px] px-3.5 py-3 flex items-center gap-4 cursor-pointer">
          <span className="flex-1 min-w-0 flex flex-col gap-0.5">
            <span className="text-sm font-semibold">{n.judul}</span>
            <span className="text-xs text-ink-2">{n.ket}</span>
          </span>
          <input
            type="checkbox"
            className="peer sr-only"
            checked={!!nilai[n.kunci]}
            onChange={(e) => ganti(n.kunci, e.target.checked)}
          />
          <span className="relative shrink-0 w-11 h-6 rounded-full bg-line peer-checked:bg-teal transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-teal-dark" />
        </label>
      ))}
    </div>
  );
}
