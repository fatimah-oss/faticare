"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { simpanKuis } from "@/app/(pasien)/actions";
import { HalamanHp, HalamanWeb, KartuTenang, TombolLanjut } from "@/components/kuis-ui";
import { toast } from "@/components/toast";
import { KUIS_3_A, KUIS_3_B, SOAL_KUIS_3, tulisPasangan } from "@/lib/soal-kuis";

/* Kuis 3 · Menjodohkan (faticare2/kuis-3.html), tap-to-pair:
   ketuk kata di Kolom A (kuning = terpilih), lalu ketuk arti di Kolom B.
   Ketuk kata yang sudah berpasangan untuk melepas & memilihnya lagi.
   Satu keadaan dipakai bersama tampilan HP dan Website. Disimpan satu baris saat selesai. */

const GAYA = {
  hp: {
    item: "w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] border ",
    kode: "size-[26px] shrink-0 rounded-[7px] flex items-center justify-center text-[12px] font-extrabold ",
    label: "flex-1 text-[13px] font-semibold",
    labelPasang: "flex-1 text-[13px] font-semibold",
    badge: "shrink-0 rounded-[7px] px-2 py-[3px] text-[11px] font-bold ",
    bar: "flex-1 h-1.5 rounded-[3px] ",
  },
  web: {
    item: "w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border-[1.5px] hover:brightness-[.98] transition ",
    kode: "size-[30px] shrink-0 rounded-lg flex items-center justify-center text-[13px] font-extrabold ",
    label: "flex-1 min-w-0 text-sm font-semibold",
    labelPasang: "flex-1 min-w-0 text-sm font-semibold text-ink-2",
    badge: "shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ",
    bar: "w-5 xl:w-7 h-2 rounded ",
  },
};
type Gaya = (typeof GAYA)["hp"];

export function KuisMenjodohkan({ lonceng }: { lonceng: boolean }) {
  const router = useRouter();
  const [pasangan, setPasangan] = useState<Record<string, string>>({});
  const [dipilih, setDipilih] = useState<string | null>(KUIS_3_A[0].no);
  const [sibuk, setSibuk] = useState(false);

  const terpakai = Object.fromEntries(Object.entries(pasangan).map(([a, b]) => [b, a]));
  const n = Object.keys(pasangan).length;
  const benar = KUIS_3_A.filter((a) => pasangan[a.no] === a.kunci).length;

  function klikA(no: string) {
    const salin = { ...pasangan };
    if (salin[no]) delete salin[no];
    setPasangan(salin);
    setDipilih(dipilih === no ? null : no);
  }

  function klikB(kode: string) {
    if (!dipilih) return;
    const salin = { ...pasangan };
    const lama = terpakai[kode];
    if (lama) delete salin[lama];
    salin[dipilih] = kode;
    setPasangan(salin);
    // Pilih otomatis kata berikutnya yang belum berpasangan.
    setDipilih(KUIS_3_A.find((a) => !salin[a.no])?.no ?? null);
  }

  async function selesai() {
    setSibuk(true);
    const r = await simpanKuis({
      kuis: 3,
      soal: SOAL_KUIS_3,
      jawaban: tulisPasangan(pasangan),
      skor: `${benar}/${KUIS_3_A.length}`,
    });
    if (!r.ok) {
      toast(r.pesan);
      setSibuk(false);
      return;
    }
    router.push("/kuis-hasil?kuis=3");
  }

  function indikator(g: Gaya) {
    return KUIS_3_A.map((_, i) => {
      const w = i < n ? "bg-teal" : i === n ? "bg-orange" : "bg-cream";
      return <div key={i} className={g.bar + w} />;
    });
  }

  function kolomA(g: Gaya) {
    return KUIS_3_A.map((a) => {
      const p = pasangan[a.no];
      const aktif = dipilih === a.no;
      const item = p ? "bg-teal-soft border-teal" : aktif ? "bg-lavender-soft border-lavender" : "bg-white border-line";
      const kode = p ? "bg-teal text-white" : "bg-cream text-ink";
      return (
        <button key={a.no} type="button" aria-pressed={aktif} onClick={() => klikA(a.no)} className={g.item + item}>
          <span className={g.kode + kode}>{a.no}</span>
          <span className={g.label}>{a.kata}</span>
          {p ? (
            <span className={g.badge + "bg-white text-teal-dark"}>{p}</span>
          ) : (
            <span className={g.badge + "bg-cream text-abu"}>?</span>
          )}
        </button>
      );
    });
  }

  function kolomB(g: Gaya) {
    return KUIS_3_B.map((b) => {
      const pakai = terpakai[b.kode];
      const item = pakai ? "bg-teal-soft border-teal" : "bg-white border-line";
      const kode = pakai ? "bg-teal text-white" : "bg-cream text-ink";
      return (
        <button key={b.kode} type="button" onClick={() => klikB(b.kode)} className={g.item + item}>
          <span className={g.kode + kode}>{b.kode}</span>
          <span className={pakai ? g.labelPasang : g.label}>{b.arti}</span>
        </button>
      );
    });
  }

  const judul = (
    <>
      Kuis Minggu 3
      <br />
      Menjodohkan
    </>
  );

  return (
    <>
      {/* HP-08c */}
      <HalamanHp judul={judul} sub="Pasangkan kata dengan artinya." lonceng={lonceng}>
        <div className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-[18px]">
          <div className="flex items-center justify-between text-[13px] font-bold whitespace-nowrap">
            <p className="text-ink-2">
              <span>{n}</span> dari 10 pasangan
            </p>
            <p className="text-teal-dark">
              Skor: <span>{benar}</span> benar
            </p>
          </div>
          <div className="flex gap-[5px]" aria-hidden="true">
            {indikator(GAYA.hp)}
          </div>
          <h2 className="text-[17px] leading-[1.35] font-extrabold">Pilih kata di Kolom A, lalu pilih artinya di Kolom B.</h2>
          <p className="text-[13px] font-bold text-ink-2">Kolom A</p>
          <div className="flex flex-col gap-1.5">{kolomA(GAYA.hp)}</div>
          <p className="text-[13px] font-bold text-ink-2">Kolom B</p>
          <div className="flex flex-col gap-1.5">{kolomB(GAYA.hp)}</div>
          <div className="flex flex-col">
            <TombolLanjut onClick={selesai} sibuk={sibuk} teks="Lihat hasil" />
          </div>
        </div>
        <KartuTenang />
      </HalamanHp>

      {/* Web-08c */}
      <HalamanWeb kecil judul={judul} sub="Pasangkan kata di Kolom A dengan arti yang tepat di Kolom B.">
        <div className="relative flex items-start gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-5 rounded-[26px] border border-line bg-white px-8 py-9 xl:px-11">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[15px] font-bold whitespace-nowrap text-ink-2">
                <span>{n}</span> dari 10 pasangan terjawab
              </p>
              <div className="flex gap-1.5" aria-hidden="true">
                {indikator(GAYA.web)}
              </div>
            </div>
            <h2 className="text-xl font-extrabold xl:text-2xl">Pilih kata di Kolom A, lalu pilih artinya di Kolom B.</h2>
            <div className="flex flex-col items-start gap-6 xl:flex-row">
              <div className="flex w-full min-w-0 flex-col gap-2 xl:flex-1">
                <p className="text-sm font-bold text-ink-2">Kolom A</p>
                <div className="flex flex-col gap-2">{kolomA(GAYA.web)}</div>
              </div>
              <div className="flex w-full min-w-0 flex-col gap-2 xl:flex-1">
                <p className="text-sm font-bold text-ink-2">Kolom B</p>
                <div className="flex flex-col gap-2">{kolomB(GAYA.web)}</div>
              </div>
            </div>
            <div className="flex justify-end">
              <TombolLanjut web onClick={selesai} sibuk={sibuk} teks="Lihat hasil" />
            </div>
          </div>

          <div className="sticky top-9 flex w-[260px] shrink-0 flex-col gap-4 xl:w-[320px]">
            <KartuTenang web kecilPadding />
            <div className="flex flex-col gap-1.5 rounded-[22px] bg-[#feeee8] p-[22px] font-extrabold">
              <p className="text-lg xl:text-xl">Skor sementara</p>
              <p className="text-[36px] xl:text-[44px]">
                <span>{benar}</span> / <span>{n}</span> benar
              </p>
            </div>
          </div>
        </div>
      </HalamanWeb>
    </>
  );
}
