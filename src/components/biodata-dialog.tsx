"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { PesanForm } from "@/components/form-ui";
import { toast } from "@/components/toast";
import { IsianBiodata, useSimpanBiodata } from "@/components/biodata-form";
import type { Biodata } from "@/lib/pasien";

/*
 * Dialog Biodata desktop (dari faticare2/assets/js/biodata-dialog.js).
 * Di layar >= 1024px tautan "Lengkapi/Ubah biodata" membuka dialog di halaman yang sedang aktif,
 * tanpa pindah halaman. Di layar HP (atau Ctrl/Shift/Cmd+klik) tautan tetap membuka /biodata.
 * `bukaDariHash`: buka otomatis bila alamat berakhiran #biodata (dipakai /biodata di layar lebar).
 */

const LEBAR = "(min-width: 1024px)";

type Props = {
  biodata: Biodata | null;
  namaAkun: string;
  className?: string;
  children: ReactNode;
  bukaDariHash?: boolean;
};

export function TautanBiodataKlien({ biodata, namaAkun, className, children, bukaDariHash }: Props) {
  const [buka, setBuka] = useState(false);
  const tautan = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!bukaDariHash || location.hash !== "#biodata" || !matchMedia(LEBAR).matches) return;
    const t = setTimeout(() => setBuka(true));
    return () => clearTimeout(t);
  }, [bukaDariHash]);

  function klik(e: MouseEvent<HTMLAnchorElement>) {
    if (!matchMedia(LEBAR).matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    setBuka(true);
  }

  function tutup() {
    setBuka(false);
    if (location.hash === "#biodata") history.replaceState(history.state, "", location.pathname + location.search);
    tautan.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <Link ref={tautan} href="/biodata" onClick={klik} className={className}>
        {children}
      </Link>
      {buka && createPortal(<DialogBiodata biodata={biodata} namaAkun={namaAkun} tutup={tutup} />, document.body)}
    </>
  );
}

function DialogBiodata({ biodata, namaAkun, tutup }: { biodata: Biodata | null; namaAkun: string; tutup: () => void }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const { onSubmit, pending, pesan } = useSimpanBiodata(() => {
    tutup();
    toast("Biodata tersimpan");
    router.refresh();
  });

  const tutupTerbaru = useRef(tutup);
  useEffect(() => {
    tutupTerbaru.current = tutup;
  });

  // Saat dibuka: kunci gulir halaman, fokus ke isian pertama, Escape menutup.
  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    if (isi.current) isi.current.scrollTop = 0;
    form.current?.querySelector<HTMLElement>("input, select, button")?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") tutupTerbaru.current();
    };
    document.addEventListener("keydown", esc);
    return () => {
      html.style.overflow = "";
      document.removeEventListener("keydown", esc);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center font-sans text-ink">
      <div onClick={tutup} className="absolute inset-0 bg-ink/60" />
      <form
        ref={form}
        onSubmit={onSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-biodata-web"
        className="relative z-10 flex max-h-[calc(100dvh-2*clamp(12px,4vh,40px))] w-[clamp(640px,62vw,820px)] max-w-[calc(100%-48px)] flex-col gap-[clamp(10px,2vh,18px)] rounded-[24px] bg-white py-[clamp(14px,2.8vh,26px)] shadow-[0_24px_30px_rgba(26,13,5,0.25)]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-[clamp(20px,3.4vh,32px)]">
          <div className="flex flex-col gap-[clamp(2px,0.6vh,6px)]">
            <h1 id="judul-biodata-web" className="text-[clamp(18px,2.6vh,24px)] leading-tight font-extrabold">
              Biodata pasien
            </h1>
            <p className="text-[clamp(12px,1.5vh,15px)] text-ink-2">Data ini membantu perawat memahami kondisi Anda.</p>
          </div>
          <button type="button" onClick={tutup} aria-label="Tutup" className="shrink-0 rounded-lg transition hover:bg-cream">
            <img src="/img/web/biodata-icon-x.svg" alt="" width={28} height={28} />
          </button>
        </div>

        {/* Isi formulir (bisa digulir di dalam modal) */}
        <div
          ref={isi}
          className="flex min-h-0 flex-1 flex-col gap-[clamp(10px,1.8vh,16px)] overflow-y-auto overscroll-contain border-y border-line px-[clamp(20px,3.4vh,32px)] py-[clamp(10px,2vh,18px)]"
        >
          <IsianBiodata varian="dialog" biodata={biodata} namaAkun={namaAkun} />
        </div>

        <div className="flex shrink-0 flex-col gap-3 px-[clamp(20px,3.4vh,32px)]">
          <PesanForm teks={pesan} />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={tutup}
              className="flex h-[clamp(36px,5.2vh,48px)] items-center justify-center rounded-xl border-2 border-line bg-white px-6 text-[clamp(14px,1.7vh,16px)] font-bold transition hover:bg-cream"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={pending}
              className="flex h-[clamp(36px,5.2vh,48px)] items-center justify-center rounded-xl bg-red px-6 text-[clamp(14px,1.7vh,16px)] font-bold text-white transition hover:brightness-95 disabled:opacity-60"
            >
              {pending ? "Menyimpan…" : "Simpan biodata"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
