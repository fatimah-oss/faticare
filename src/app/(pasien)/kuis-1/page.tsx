import type { Metadata } from "next";
import { Suspense } from "react";
import { KuisTerkunci } from "@/components/kuis-ui";
import { KuisPilihanGanda } from "@/components/kuis-pilihan-ganda";
import { Memuat } from "@/components/memuat";
import { getProgram } from "@/lib/pasien";
import { jawabanTerakhir, KUIS_1, type Huruf } from "@/lib/soal-kuis";

export const metadata: Metadata = { title: "Kuis Minggu 1" };

/* HP-08 / Web-08 Kuis 1 - Pilihan ganda (dari faticare2/kuis-1.html). */
export default function Kuis1Page() {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi />
    </Suspense>
  );
}

async function Isi() {
  const p = await getProgram();
  const lonceng = !p.kuisMingguIni.ada;
  if (!p.kuis[0].terbuka) return <KuisTerkunci n={1} judul="Kuis Minggu 1" lonceng={lonceng} />;

  const lama = jawabanTerakhir(p.jawabanKuis, 1, KUIS_1.length).map((j) =>
    j && ["A", "B", "C", "D"].includes(j) ? (j as Huruf) : null,
  );
  // Belum selesai → lanjutkan dari jawaban tersimpan. Sudah lengkap → kerjakan ulang dari awal.
  const awal = lama.every(Boolean) ? lama.map(() => null) : lama;
  return <KuisPilihanGanda awal={awal} lonceng={lonceng} />;
}
