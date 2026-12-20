import Link from "next/link";
import type { ReactNode } from "react";

/*
 * Potongan tampilan dashboard admin (dari fungsi kartuStat, kartu, tabel, dll. di
 * faticare2/assets/js/admin.js). Tanpa "use client" dan tanpa data server, jadi bisa dipakai
 * di Server Component maupun komponen client.
 */

const IKON = {
  pantau: <path d="M18.3 10H15l-2.5 7.5-5-15L5 10H1.7" />,
  pasien: (
    <>
      <circle cx="7.5" cy="6.7" r="3.3" />
      <path d="M1.7 17.5v-1.7a3.3 3.3 0 0 1 3.3-3.3h5a3.3 3.3 0 0 1 3.3 3.3v1.7M13.3 3.4a3.3 3.3 0 0 1 0 6.5M18.3 17.5v-1.7a3.3 3.3 0 0 0-2.5-3.2" />
    </>
  ),
  kuis: (
    <path d="M5 7.5H3.8a2 2 0 0 1 0-4H5M15 7.5h1.3a2 2 0 0 0 0-4H15M3.3 18.3h13.4M8.3 12.2v1.9c0 .5-.4.9-.8 1.1-1 .4-1.7 1.7-1.7 3.1M11.7 12.2v1.9c0 .5.4.9.8 1.1 1 .4 1.7 1.7 1.7 3.1M15 1.7H5v5.8a5 5 0 0 0 10 0Z" />
  ),
  jadwal: (
    <>
      <rect x="2.5" y="3.3" width="15" height="14.2" rx="2" />
      <path d="M13.3 1.7v3.3M6.7 1.7v3.3M2.5 8.3h15M10 11.7v2.5" />
    </>
  ),
  keluar: <path d="M7.5 17.5H4.2a1.7 1.7 0 0 1-1.7-1.7V4.2a1.7 1.7 0 0 1 1.7-1.7h3.3M13.3 14.2 17.5 10l-4.2-4.2M17.5 10h-10" />,
};
export type NamaIkon = keyof typeof IKON;

export function Ikon({ nama, ukuran = 20 }: { nama: NamaIkon; ukuran?: number }) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {IKON[nama]}
    </svg>
  );
}

export function IkonUnduh() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 10v2.7A1.3 1.3 0 0 1 12.7 14H3.3A1.3 1.3 0 0 1 2 12.7V10M4.7 6.7 8 10l3.3-3.3M8 10V2" />
    </svg>
  );
}

/** Judul halaman putih di atas pita teal. */
export function AdminJudul({ judul, sub }: { judul: string; sub?: string }) {
  return (
    <div className="relative flex flex-col gap-1.5 text-white">
      <h1 className="text-[28px] lg:text-[34px] font-extrabold leading-tight">{judul}</h1>
      <p className="text-base lg:text-[17px]">{sub}</p>
    </div>
  );
}

/** Wadah isi halaman di bawah judul. */
export function AdminIsi({ children }: { children: ReactNode }) {
  return <div className="relative flex flex-col gap-6">{children}</div>;
}

/** Fallback Suspense: judul tetap tampil, isi "Memuat data…". */
export function AdminMemuat({ judul, sub }: { judul: string; sub?: string }) {
  return (
    <>
      <AdminJudul judul={judul} sub={sub} />
      <AdminIsi>
        <div className="flex flex-col gap-4" role="status" aria-busy="true" aria-label="Memuat data">
          <div className="grid grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="shimmer h-[104px] rounded-[22px]" />
            ))}
          </div>
          <div className="flex flex-col gap-3 rounded-[22px] bg-white p-6">
            <div className="shimmer h-5 w-1/4 rounded-md" />
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="shimmer h-10 rounded-xl" />
            ))}
          </div>
        </div>
      </AdminIsi>
    </>
  );
}

export function BannerContoh({ demo }: { demo: boolean }) {
  if (!demo) return null;
  return (
    <div className="bg-lavender-soft border border-lavender rounded-2xl px-4 py-3 text-sm">
      <b>Mode contoh.</b> Database Supabase belum dihubungkan (<code>FATICARE_DEMO=1</code> di .env.local), jadi
      halaman ini menampilkan data contoh.
    </div>
  );
}

export function KartuStat({ warna, label, nilai, ket }: { warna: string; label: string; nilai: ReactNode; ket: ReactNode }) {
  return (
    <div className={`${warna} rounded-[20px] px-5 py-[18px] flex flex-col gap-1.5`}>
      <p className="text-[13px] font-semibold">{label}</p>
      <p className="text-[30px] font-extrabold leading-tight">{nilai}</p>
      <p className="text-xs text-ink-2">{ket}</p>
    </div>
  );
}

export function Kartu({ children, kelas = "" }: { children: ReactNode; kelas?: string }) {
  return <section className={`min-w-0 bg-white rounded-[22px] px-5 py-[18px] ${kelas}`}>{children}</section>;
}

export type Kolom = { t: string; w?: string; c?: string };

export function Tabel({
  kolom,
  baris,
  kosong = "Belum ada data.",
  lebar = "min-w-[900px]",
}: {
  kolom: Kolom[];
  baris: { kunci: string; sel: ReactNode[] }[];
  kosong?: string;
  lebar?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${lebar} border-separate border-spacing-0`}>
        <thead className="bg-paper">
          <tr>
            {kolom.map((k, i) => (
              <th
                key={i}
                scope="col"
                className={`px-3 py-3 text-left text-xs font-semibold text-ink-2 whitespace-nowrap first:rounded-l-xl last:rounded-r-xl ${k.w ?? ""}`}
              >
                {k.t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {baris.length ? (
            baris.map((r) => (
              <tr key={r.kunci}>
                {r.sel.map((c, i) => (
                  <td key={i} className={`px-3 py-3 text-sm align-top ${kolom[i].c ?? ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={kolom.length} className="px-3 py-6 text-sm text-ink-2 text-center">
                {kosong}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function LinkDetail({ id }: { id: string }) {
  return (
    <Link href={`/admin/pasien/${encodeURIComponent(id)}`} className="text-red hover:underline whitespace-nowrap">
      Detail →
    </Link>
  );
}

export function TeksKuis({ k }: { k: { ada: boolean; terbuka: boolean; nilai: number } }) {
  if (k.ada) return <>{k.nilai}</>;
  if (!k.terbuka) return <span className="text-abu">Terkunci</span>;
  return <span className="text-red">Belum</span>;
}
