"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { simpanKuis } from "@/app/(pasien)/actions";
import {
  HalamanHp,
  HalamanWeb,
  Indikator,
  KartuTenang,
  TombolLanjut,
  TombolSebelumnya,
} from "@/components/kuis-ui";
import { toast } from "@/components/toast";
import { KUIS_1, labelSoal, type Huruf } from "@/lib/soal-kuis";

/* Kuis 1 · Pilihan ganda (faticare2/kuis-1.html), 10 soal berurutan.
   Ketuk opsi → tandai terpilih, cek benar/salah, tampilkan umpan balik, simpan ke kuis_jawaban
   (satu baris per ketukan, seperti script lama; nilai memakai jawaban terakhir tiap soal). */

const HURUF: Huruf[] = ["A", "B", "C", "D"];
const JUMLAH = KUIS_1.length;

export function KuisPilihanGanda({ awal, lonceng }: { awal: (Huruf | null)[]; lonceng: boolean }) {
  const router = useRouter();
  const [jawaban, setJawaban] = useState<(Huruf | null)[]>(awal);
  // Lanjutkan dari soal pertama yang belum dijawab.
  const [kini, setKini] = useState(() => Math.max(0, awal.findIndex((j) => !j)));
  const [sibuk, setSibuk] = useState(false);
  const antrean = useRef<Promise<unknown>[]>([]);

  const soal = KUIS_1[kini];
  const dipilih = jawaban[kini];
  const benar = jawaban.filter((j, i) => j && j === KUIS_1[i].kunci).length;
  const dijawab = jawaban.filter(Boolean).length;
  const terakhir = kini === JUMLAH - 1;

  function pilih(h: Huruf) {
    if (h === dipilih) return;
    const salin = [...jawaban];
    salin[kini] = h;
    setJawaban(salin);
    const p = simpanKuis({ kuis: 1, soal: labelSoal(1, kini), jawaban: h, benar: h === soal.kunci }).then((r) => {
      if (!r.ok) toast(r.pesan);
    });
    antrean.current.push(p);
  }

  function pindah(ke: number) {
    setKini(ke);
    window.scrollTo({ top: 0 });
  }

  async function lanjut() {
    if (!terakhir) return pindah(kini + 1);
    setSibuk(true);
    await Promise.allSettled(antrean.current);
    router.push("/kuis-hasil?kuis=1");
  }

  const opsiProps = { soal, dipilih, pilih };
  const umpanProps = { soal, dipilih };

  return (
    <>
      {/* HP-08 */}
      <HalamanHp judul="Kuis Minggu 1" sub="Belajar sedikit demi sedikit, kamu pasti bisa!" lonceng={lonceng}>
        <div className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-[18px]">
          <div className="flex items-center justify-between text-[13px] font-bold whitespace-nowrap">
            <p className="text-ink-2">
              Soal {kini + 1} dari {JUMLAH}
            </p>
            <p className="text-teal-dark">
              Skor: <span>{benar}</span> benar
            </p>
          </div>
          <Indikator jumlah={JUMLAH} kini={kini} terjawab={(i) => !!jawaban[i]} />

          <h2 className="text-[20px] leading-[1.35] font-extrabold">{soal.tanya}</h2>

          <Opsi {...opsiProps} web={false} />
          <Umpan {...umpanProps} web={false} />

          <div className="flex flex-col gap-2.5">
            <TombolLanjut onClick={lanjut} sibuk={sibuk} teks={terakhir ? "Lihat hasil" : "Soal berikutnya"} />
            {kini > 0 && <TombolSebelumnya onClick={() => pindah(kini - 1)} />}
          </div>
        </div>
        <KartuTenang />
      </HalamanHp>

      {/* Web-08 */}
      <HalamanWeb judul="Kuis Minggu 1" sub="Belajar sedikit demi sedikit, kamu pasti bisa!">
        <div className="relative flex items-stretch gap-5 xl:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-5 rounded-[26px] border border-line bg-white px-7 py-8 xl:px-11 xl:py-9">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[15px] font-bold whitespace-nowrap text-ink-2">
                Soal {kini + 1} dari {JUMLAH}
              </p>
              <Indikator web jumlah={JUMLAH} kini={kini} terjawab={(i) => !!jawaban[i]} />
            </div>

            <h2 className="max-w-[760px] text-[24px] leading-[1.35] font-extrabold xl:text-[26px]">{soal.tanya}</h2>

            <Opsi {...opsiProps} web />
            <Umpan {...umpanProps} web />

            <div className="flex-1" />
            <div className="flex justify-end gap-3">
              {kini > 0 && <TombolSebelumnya web onClick={() => pindah(kini - 1)} />}
              <TombolLanjut web onClick={lanjut} sibuk={sibuk} teks={terakhir ? "Lihat hasil" : "Soal berikutnya"} />
            </div>
          </div>

          <aside className="flex w-[260px] shrink-0 flex-col gap-4 self-start xl:w-[320px]">
            <KartuTenang web />
            <div className="flex flex-col gap-1.5 rounded-[22px] bg-[#feeee8] p-5 font-extrabold xl:p-[22px]">
              <p className="text-lg xl:text-xl">Skor sementara</p>
              <p>
                <span className="text-[40px] xl:text-[44px]">{benar}</span>
                <span className="text-xl"> / {dijawab} benar</span>
              </p>
            </div>
          </aside>
        </div>
      </HalamanWeb>
    </>
  );
}

type Soal = (typeof KUIS_1)[number];

function Opsi({
  soal,
  dipilih,
  pilih,
  web,
}: {
  soal: Soal;
  dipilih: Huruf | null;
  pilih: (h: Huruf) => void;
  web: boolean;
}) {
  return (
    <div className={`flex flex-col ${web ? "gap-5" : "gap-3.5"}`} role="radiogroup" aria-label="Pilihan jawaban">
      {HURUF.map((h) => {
        const keadaan = h !== dipilih ? "netral" : h === soal.kunci ? "benar" : "salah";
        const kotak = { netral: "border-line bg-white", benar: "border-teal bg-teal-soft", salah: "border-red bg-red-soft" }[keadaan];
        const huruf = { netral: "bg-cream", benar: "bg-teal text-white", salah: "bg-red text-white" }[keadaan];
        return (
          <button
            key={h}
            type="button"
            role="radio"
            aria-checked={h === dipilih}
            onClick={() => pilih(h)}
            className={`flex w-full items-center border-2 text-left ${web ? "gap-4 rounded-[18px] px-5 py-[18px]" : "gap-3 rounded-2xl p-3.5"} ${kotak}`}
          >
            <span
              className={`flex shrink-0 items-center justify-center font-extrabold ${web ? "size-10 rounded-xl text-base" : "size-9 rounded-[10px] text-[15px]"} ${huruf}`}
            >
              {h}
            </span>
            <span className={`flex-1 leading-[1.45] ${web ? "min-w-0 text-[17px]" : "text-[15px]"}`}>{soal.opsi[h]}</span>
            <img
              src="/img/icon-check.svg"
              alt=""
              width={web ? 26 : 22}
              height={web ? 26 : 22}
              className={`shrink-0 ${keadaan === "benar" ? "" : "hidden"}`}
            />
          </button>
        );
      })}
    </div>
  );
}

function Umpan({ soal, dipilih, web }: { soal: Soal; dipilih: Huruf | null; web: boolean }) {
  if (!dipilih) return null;
  if (dipilih === soal.kunci)
    return (
      <div
        aria-live="polite"
        className={`flex items-start bg-teal-soft ${web ? "gap-3 rounded-[18px] px-5 py-4" : "gap-2.5 rounded-[14px] p-3.5"}`}
      >
        <img src="/img/icon-okc.svg" alt="" width={web ? 22 : 20} height={web ? 22 : 20} className="mt-0.5 shrink-0" />
        <p className={`flex-1 leading-[1.5] ${web ? "min-w-0 text-base" : "text-[14px]"}`}>
          <span className="font-extrabold">Tepat sekali!</span> {soal.benar}
        </p>
      </div>
    );
  return (
    <div aria-live="polite" className={`bg-red-soft ${web ? "rounded-[18px] px-5 py-4" : "rounded-[14px] p-3.5"}`}>
      <p className={`leading-[1.5] text-red-dark ${web ? "text-base" : "text-[14px]"}`}>
        <span className="font-extrabold">Belum tepat.</span> {soal.salah}
      </p>
    </div>
  );
}
