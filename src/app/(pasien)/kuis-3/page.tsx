import type { Metadata } from "next";
import { Suspense } from "react";
import { KuisTerkunci } from "@/components/kuis-ui";
import { KuisMenjodohkan } from "@/components/kuis-menjodohkan";
import { Memuat } from "@/components/memuat";
import { getProgram } from "@/lib/pasien";

export const metadata: Metadata = { title: "Kuis Minggu 3 · Menjodohkan" };

/* HP-08c / Web-08c Kuis 3 - Menjodohkan (dari faticare2/kuis-3.html). */
export default function Kuis3Page() {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi />
    </Suspense>
  );
}

async function Isi() {
  const p = await getProgram();
  const lonceng = !p.kuisMingguIni.ada;
  if (!p.kuis[2].terbuka) return <KuisTerkunci n={3} judul="Kuis Minggu 3" lonceng={lonceng} />;
  return <KuisMenjodohkan lonceng={lonceng} />;
}
