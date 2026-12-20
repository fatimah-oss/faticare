"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { IsianBiodata, useSimpanBiodata } from "@/components/biodata-form";
import { PesanForm } from "@/components/form-ui";
import type { Biodata } from "@/lib/pasien";

type Props = { biodata: Biodata | null; namaAkun: string };

/** HP-11: bottom sheet biodata. Tersimpan → kembali ke Beranda. */
export function FormBiodataHp({ biodata, namaAkun }: Props) {
  const router = useRouter();
  const { onSubmit, pending, pesan } = useSimpanBiodata(() => router.push("/dashboard"));
  return (
    <form
      onSubmit={onSubmit}
      className="relative z-10 mt-14 flex flex-1 flex-col gap-3.5 rounded-t-[28px] bg-white px-5 pt-2.5 pb-7"
    >
      <div className="flex justify-center">
        <div className="h-[5px] w-11 rounded-[3px] bg-line" />
      </div>

      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-[22px] font-extrabold">Biodata pasien</h1>
          <p className="text-sm text-ink-2">Membantu perawat memahami kondisi Anda.</p>
        </div>
        <Link href="/dashboard" aria-label="Tutup">
          <img src="/img/icon-x.svg" alt="" width={24} height={24} />
        </Link>
      </div>

      <IsianBiodata varian="hp" biodata={biodata} namaAkun={namaAkun} />

      <PesanForm teks={pesan} />
      <div className="flex gap-2.5 pt-1">
        <Link
          href="/dashboard"
          className="flex h-14 flex-1 items-center justify-center rounded-2xl border-2 border-line bg-white text-lg font-bold transition hover:bg-cream"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="flex h-14 flex-1 items-center justify-center rounded-2xl bg-red text-lg font-bold text-white transition hover:brightness-95 disabled:opacity-60"
        >
          {pending ? "Menyimpan…" : "Simpan"}
        </button>
      </div>
    </form>
  );
}

/** Web-11: modal biodata. Tersimpan → kembali ke Dashboard. */
export function FormBiodataWeb({ biodata, namaAkun }: Props) {
  const router = useRouter();
  const { onSubmit, pending, pesan } = useSimpanBiodata(() => router.push("/dashboard"));
  return (
    <form
      onSubmit={onSubmit}
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-biodata-web"
      className="relative z-10 my-10 flex w-[760px] max-w-[calc(100%-48px)] flex-col gap-[18px] rounded-[28px] bg-white p-8 shadow-[0_24px_30px_rgba(26,13,5,0.25)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 id="judul-biodata-web" className="text-[26px] font-extrabold">
            Biodata pasien
          </h1>
          <p className="text-base text-ink-2">Data ini membantu perawat memahami kondisi Anda.</p>
        </div>
        <Link href="/dashboard" aria-label="Tutup" className="shrink-0 rounded-lg transition hover:bg-cream">
          <img src="/img/web/biodata-icon-x.svg" alt="" width={28} height={28} />
        </Link>
      </div>

      <IsianBiodata varian="web" biodata={biodata} namaAkun={namaAkun} />

      <PesanForm teks={pesan} />
      <div className="flex justify-end gap-3 pt-1.5">
        <Link
          href="/dashboard"
          className="flex h-14 items-center justify-center rounded-2xl border-2 border-line bg-white px-7 text-lg font-bold transition hover:bg-cream"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="flex h-14 items-center justify-center rounded-2xl bg-red px-7 text-lg font-bold text-white transition hover:brightness-95 disabled:opacity-60"
        >
          {pending ? "Menyimpan…" : "Simpan biodata"}
        </button>
      </div>
    </form>
  );
}

/**
 * Seperti biodata.html: di layar lebar (>= 1024px) Biodata tampil sebagai dialog di atas Dashboard,
 * jadi halaman ini langsung dialihkan ke /dashboard#biodata (dialog terbuka otomatis di sana).
 */
export function AlihkanLayarLebar() {
  useEffect(() => {
    if (matchMedia("(min-width: 1024px)").matches) location.replace("/dashboard#biodata");
  }, []);
  return null;
}
