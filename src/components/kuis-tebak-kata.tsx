"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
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
import { KUIS_2, labelSoal } from "@/lib/soal-kuis";

/* Kuis 2 · Tebak kata (faticare2/kuis-2.html), 8 soal berurutan.
   Ketik huruf di kotak biru; fokus pindah otomatis; jawaban dicek saat semua kotak terisi.
   Disimpan 2 detik setelah huruf terakhir diubah (sekali per jawaban berbeda), atau langsung saat pindah soal. */

const JUMLAH = KUIS_2.length;

function kosongkan(i: number) {
  const s = KUIS_2[i];
  return s.kata.split("").map((h, p) => (s.diberi.includes(p) ? h : ""));
}

function lengkap(isi: string[]) {
  return isi.every((h) => h !== "");
}

export function KuisTebakKata({ awal, lonceng }: { awal: (string | null)[]; lonceng: boolean }) {
  const router = useRouter();
  const [huruf, setHuruf] = useState<string[][]>(() =>
    KUIS_2.map((s, i) => {
      const lama = awal[i];
      return lama && lama.length === s.kata.length ? lama.toUpperCase().split("") : kosongkan(i);
    }),
  );
  const [kini, setKini] = useState(() => Math.max(0, awal.findIndex((j) => !j)));
  const [sibuk, setSibuk] = useState(false);
  const kotak = useRef<Record<string, HTMLInputElement | null>>({});
  const tunda = useRef<Record<number, number>>({});
  const terkirim = useRef<Record<number, string>>(
    Object.fromEntries(awal.map((j, i) => [i, j ?? ""])),
  );
  const antrean = useRef<Promise<unknown>[]>([]);

  const soal = KUIS_2[kini];
  const isi = huruf[kini];
  const penuh = lengkap(isi);
  const tepat = penuh && isi.join("") === soal.kata;
  const benar = huruf.filter((h, i) => lengkap(h) && h.join("") === KUIS_2[i].kata).length;
  const dijawab = huruf.filter(lengkap).length;
  const terakhir = kini === JUMLAH - 1;

  function kirim(i: number, kata: string) {
    window.clearTimeout(tunda.current[i]);
    delete tunda.current[i];
    if (terkirim.current[i] === kata) return;
    terkirim.current[i] = kata;
    const p = simpanKuis({ kuis: 2, soal: labelSoal(2, i), jawaban: kata, benar: kata === KUIS_2[i].kata }).then((r) => {
      if (!r.ok) toast(r.pesan);
    });
    antrean.current.push(p);
  }

  function ubah(pos: number, nilai: string) {
    const salin = huruf.map((h) => [...h]);
    salin[kini][pos] = nilai;
    setHuruf(salin);
    const baru = salin[kini];
    window.clearTimeout(tunda.current[kini]);
    if (lengkap(baru)) {
      const i = kini;
      const kata = baru.join("");
      tunda.current[i] = window.setTimeout(() => kirim(i, kata), 2000);
    }
  }

  function kosongBerikut(pos: number, arah: 1 | -1) {
    for (let p = pos + arah; p >= 0 && p < soal.kata.length; p += arah) if (!soal.diberi.includes(p)) return p;
    return -1;
  }

  function fokus(web: boolean, pos: number) {
    const el = kotak.current[`${web ? "w" : "h"}${pos}`];
    el?.focus();
    el?.select();
  }

  function ketik(web: boolean, pos: number, nilai: string) {
    const h = nilai.replace(/[^a-z]/gi, "").slice(-1).toUpperCase();
    ubah(pos, h);
    const lanjutPos = kosongBerikut(pos, 1);
    if (h && lanjutPos >= 0) fokus(web, lanjutPos);
  }

  function tombol(web: boolean, pos: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Backspace" || isi[pos]) return;
    const sebelum = kosongBerikut(pos, -1);
    if (sebelum < 0) return;
    e.preventDefault();
    ubah(sebelum, "");
    fokus(web, sebelum);
  }

  function simpanSoalIni() {
    if (penuh) kirim(kini, isi.join(""));
  }

  function pindah(ke: number) {
    simpanSoalIni();
    setKini(ke);
    window.scrollTo({ top: 0 });
  }

  async function lanjut() {
    if (!terakhir) return pindah(kini + 1);
    simpanSoalIni();
    setSibuk(true);
    await Promise.allSettled(antrean.current);
    router.push("/kuis-hasil?kuis=2");
  }

  function kotakHuruf({ web }: { web: boolean }) {
    const ukuran = web ? "h-16 w-14 rounded-xl text-[26px]" : "h-[46px] w-[38px] rounded-[10px] text-[20px]";
    const warna = penuh && !tepat ? "border-red bg-red-soft text-red-dark" : "border-teal bg-teal-soft text-teal-dark";
    return (
      <div className={`flex ${web ? "gap-2.5" : "gap-1.5"}`}>
        {soal.kata.split("").map((h, p) =>
          soal.diberi.includes(p) ? (
            <span
              key={p}
              className={`flex items-center justify-center border-[1.5px] border-line bg-cream font-extrabold ${ukuran}`}
            >
              {h}
            </span>
          ) : (
            <input
              key={p}
              ref={(el) => {
                kotak.current[`${web ? "w" : "h"}${p}`] = el;
              }}
              aria-label={`Huruf ${p + 1}`}
              maxLength={2}
              autoComplete="off"
              autoCapitalize="characters"
              value={isi[p]}
              onFocus={(e) => e.target.select()}
              onChange={(e) => ketik(web, p, e.target.value)}
              onKeyDown={(e) => tombol(web, p, e)}
              className={`border-[1.5px] text-center font-extrabold uppercase outline-none focus:ring-2 focus:ring-teal/40 ${ukuran} ${warna}`}
            />
          ),
        )}
      </div>
    );
  }

  function umpan({ web }: { web: boolean }) {
    if (!penuh) return null;
    return (
      <div
        aria-live="polite"
        className={`${tepat ? "bg-teal-soft" : "bg-red-soft"} ${web ? "rounded-[14px] px-[18px] py-4" : "rounded-xl px-3.5 py-3"}`}
      >
        <p className={`${web ? "text-[15px]" : "text-[13px]"} ${tepat ? "" : "text-red-dark"}`}>
          {tepat ? (
            <>
              <span className="font-bold">Tepat sekali!</span> Jawabannya: {soal.tampil}.
            </>
          ) : (
            <>
              <span className="font-bold">Belum tepat.</span> Coba periksa lagi hurufnya.
            </>
          )}
        </p>
      </div>
    );
  }

  const teksLanjut = terakhir ? "Lihat hasil" : "Soal berikutnya";

  return (
    <>
      {/* HP-08b */}
      <HalamanHp
        judul={
          <>
            Kuis Minggu 2
            <br />
            Tebak Kata
          </>
        }
        sub="Lengkapi huruf yang kosong."
        lonceng={lonceng}
      >
        <div className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-[18px]">
          <div className="flex items-center justify-between text-[13px] font-bold whitespace-nowrap">
            <p className="text-ink-2">
              Soal {kini + 1} dari {JUMLAH}
            </p>
            <p className="text-teal-dark">
              Skor: <span>{benar}</span> benar
            </p>
          </div>
          <Indikator jumlah={JUMLAH} kini={kini} terjawab={(i) => lengkap(huruf[i])} />

          <p className="text-[11px] font-bold text-ink-2">PETUNJUK</p>
          <h2 className="text-[18px] leading-[1.35] font-extrabold">{soal.petunjuk}</h2>

          {kotakHuruf({ web: false })}
          <p className="text-[12px] text-ink-2">Huruf abu-abu sudah diberikan.</p>

          {umpan({ web: false })}

          <div className="flex flex-col gap-2.5">
            <TombolLanjut onClick={lanjut} sibuk={sibuk} teks={teksLanjut} />
            {kini > 0 && <TombolSebelumnya onClick={() => pindah(kini - 1)} />}
          </div>
        </div>
        <KartuTenang />
      </HalamanHp>

      {/* Web-08b */}
      <HalamanWeb
        kecil
        judul={
          <>
            Kuis Minggu 2
            <br />
            Tebak Kata
          </>
        }
        sub="Baca petunjuknya, lalu lengkapi huruf yang kosong."
      >
        <div className="relative flex items-start gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-5 rounded-[26px] border border-line bg-white px-8 py-9 xl:px-11">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[15px] font-bold whitespace-nowrap text-ink-2">
                Soal {kini + 1} dari {JUMLAH}
              </p>
              <Indikator web jumlah={JUMLAH} kini={kini} terjawab={(i) => lengkap(huruf[i])} />
            </div>
            <p className="text-xs font-bold text-ink-2">PETUNJUK</p>
            <h2 className="text-[22px] leading-[1.3] font-extrabold xl:text-[26px]">{soal.petunjuk}</h2>
            <p className="text-sm font-semibold text-ink-2">Tebak kata</p>

            {kotakHuruf({ web: true })}
            <p className="text-[13px] text-ink-2">
              Huruf berwarna abu-abu sudah diberikan. Ketik huruf pada kotak yang kosong.
            </p>

            {umpan({ web: true })}

            <div className="flex justify-end gap-3">
              {kini > 0 && <TombolSebelumnya web onClick={() => pindah(kini - 1)} />}
              <TombolLanjut web onClick={lanjut} sibuk={sibuk} teks={teksLanjut} />
            </div>
          </div>

          <div className="flex w-[260px] shrink-0 flex-col gap-4 xl:w-[320px]">
            <KartuTenang web kecilPadding />
            <div className="flex flex-col gap-1.5 rounded-[22px] bg-[#feeee8] p-[22px] font-extrabold">
              <p className="text-lg xl:text-xl">Skor sementara</p>
              <p className="text-[36px] xl:text-[44px]">
                <span>{benar}</span> / {dijawab} benar
              </p>
            </div>
          </div>
        </div>
      </HalamanWeb>
    </>
  );
}
