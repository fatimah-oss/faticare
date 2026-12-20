import type { Metadata } from "next";
import { Suspense } from "react";
import { Memuat } from "@/components/memuat";
import { CatatDibuka, LatihanModul3 } from "@/components/modul-klien";
import { ModulTerkunci } from "@/components/modul-terkunci";
import { NavBawah, SidebarWeb } from "@/components/navigasi";
import { getProgram } from "@/lib/pasien";

export const metadata: Metadata = { title: "Belajar 3 · Bergerak Perlahan" };

/* HP-06 / Web-06 Modul 3 - Latihan fisik ringan (dari faticare2/modul-3.html).
   Pilihan gerakan dan pencatatan "selesai" ada di <LatihanModul3> (client). */
export default function Modul3Page() {
  return (
    <Suspense fallback={<Memuat />}>
      <Modul3 />
    </Suspense>
  );
}

async function Modul3() {
  const { modul } = await getProgram();
  const ini = modul[2];
  if (!ini.terbuka) return <ModulTerkunci n={ini.n} judul={ini.judul} />;
  return (
    <>
      <CatatDibuka n={3} />
      <LatihanModul3 navBawah={<NavBawah aktif="belajar" />} sidebar={<SidebarWeb aktif="belajar" />} />
    </>
  );
}
