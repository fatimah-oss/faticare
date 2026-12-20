import Link from "next/link";
import { AdminIsi, AdminJudul, Kartu } from "@/components/admin-ui";

/* Pasien dengan id ini tidak ada (sama seperti pesan di HALAMAN.detail admin.js). */
export default function PasienTidakDitemukan() {
  return (
    <>
      <AdminJudul judul="Detail pasien" />
      <AdminIsi>
        <Kartu>
          <p className="text-ink-2">
            Pasien tidak ditemukan.{" "}
            <Link href="/admin/pasien" className="text-red font-bold">
              Kembali ke daftar pasien
            </Link>
          </p>
        </Kartu>
      </AdminIsi>
    </>
  );
}
