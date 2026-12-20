import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminIsi, AdminJudul, BannerContoh } from "@/components/admin-ui";
import { getAdmin, getDataAdmin } from "@/lib/admin";
import { olah } from "@/lib/olah-admin";
import { DaftarPasien } from "./daftar-pasien";

export const metadata: Metadata = { title: "Daftar pasien" };

/* Web-14 Admin · Daftar pasien (dari faticare2/admin-pasien.html + HALAMAN.pasien di admin.js). */
export default function AdminPasienPage() {
  return (
    <>
      <AdminJudul judul="Daftar pasien" sub="Biodata pasien yang terdaftar di FatiCare beserta data pretest." />
      <AdminIsi>
        <Suspense fallback={<div className="bg-white rounded-[22px] p-6 text-ink-2" role="status">Memuat data…</div>}>
          <Isi />
        </Suspense>
      </AdminIsi>
    </>
  );
}

async function Isi() {
  const [{ demo }, raw] = await Promise.all([getAdmin(), getDataAdmin()]);
  const d = olah(raw);
  return (
    <>
      <BannerContoh demo={demo} />
      <DaftarPasien pasien={d.pasien} mingguAktif={d.mingguAktif} />
    </>
  );
}
