"use client";

import { useEffect } from "react";
import { AdminIsi, Kartu } from "@/components/admin-ui";

/* Data admin gagal dimuat (mis. koneksi ke Supabase terputus). */
export default function GalatAdmin({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <AdminIsi>
      <Kartu>
        <p className="text-red font-semibold">
          Data tidak bisa dimuat dari database. Periksa koneksi internet Anda, lalu coba lagi beberapa saat lagi.
        </p>
        <button type="button" onClick={() => retry()} className="mt-3 h-10 px-4 rounded-xl bg-teal text-white text-sm font-bold">
          Coba lagi
        </button>
      </Kartu>
    </AdminIsi>
  );
}
