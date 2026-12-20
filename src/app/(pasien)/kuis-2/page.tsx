import type { Metadata } from "next";
import { Suspense } from "react";
import { KuisTerkunci } from "@/components/kuis-ui";
import { KuisTebakKata } from "@/components/kuis-tebak-kata";
import { Memuat } from "@/components/memuat";
import { getProgram } from "@/lib/pasien";
import { jawabanTerakhir, KUIS_2 } from "@/lib/soal-kuis";

export const metadata: Metadata = { title: "Kuis Minggu 2 · Tebak Kata" };

/* HP-08b / Web-08b Kuis 2 - Tebak kata (dari faticare2/kuis-2.html). */
export default function Kuis2Page() {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi />
    </Suspense>
  );
}

async function Isi() {
  const p = await getProgram();
  const lonceng = !p.kuisMingguIni.ada;
  if (!p.kuis[1].terbuka) return <KuisTerkunci n={2} judul="Kuis Minggu 2" lonceng={lonceng} />;

  const lama = jawabanTerakhir(p.jawabanKuis, 2, KUIS_2.length);
  // Belum selesai → lanjutkan dari jawaban tersimpan. Sudah lengkap → kerjakan ulang dari awal.
  const awal = lama.every(Boolean) ? lama.map(() => null) : lama;
  return <KuisTebakKata awal={awal} lonceng={lonceng} />;
}
