import type { ReactNode } from "react";
import { TautanBiodataKlien } from "@/components/biodata-dialog";
import { getPasien } from "@/lib/pasien";

/**
 * Tautan ke Biodata yang di layar lebar membuka dialog Biodata (lihat biodata-dialog.tsx).
 * Komponen server: biodata awal diambil dari getPasien() (di-cache per permintaan),
 * jadi harus berada di dalam <Suspense>.
 */
export async function TautanBiodata({
  className,
  children,
  bukaDariHash,
}: {
  className?: string;
  children: ReactNode;
  bukaDariHash?: boolean;
}) {
  const { profil, biodata } = await getPasien();
  return (
    <TautanBiodataKlien biodata={biodata} namaAkun={profil.nama} className={className} bukaDariHash={bukaDariHash}>
      {children}
    </TautanBiodataKlien>
  );
}
