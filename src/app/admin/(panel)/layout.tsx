import { Suspense, type ReactNode } from "react";
import { AdminSidebar, AdminSidebarAktif } from "@/components/admin-sidebar";
import { getAdmin } from "@/lib/admin";

/* Kerangka halaman admin (dari kerangka() di faticare2/assets/js/admin.js): sidebar + pita teal. */
export default function PanelLayout({ children }: { children: ReactNode }) {
  const nama = (
    <Suspense fallback={null}>
      <NamaAdmin />
    </Suspense>
  );
  return (
    <div className="web-skala min-h-dvh flex flex-col lg:flex-row items-stretch bg-latar">
      <Suspense fallback={<AdminSidebar aktif={null} nama={nama} />}>
        <AdminSidebarAktif nama={nama} />
      </Suspense>
      <main className="relative flex-1 min-w-0 flex flex-col gap-6 px-5 lg:px-10 pt-7 lg:pt-9 pb-10">
        <div className="absolute inset-x-0 top-0 h-[158px] bg-teal rounded-b-[32px]" aria-hidden="true" />
        {children}
      </main>
    </div>
  );
}

async function NamaAdmin() {
  const { profil, demo } = await getAdmin();
  const nama = demo ? "Mode contoh" : profil.nama || profil.username;
  return nama ? <p className="px-3.5 text-xs text-ink-2">{nama}</p> : null;
}
