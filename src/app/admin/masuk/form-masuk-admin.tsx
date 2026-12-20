"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/app/(auth)/actions";
import { masukAdmin } from "../actions";

/* Formulir masuk admin (gaya mengikuti halaman Masuk Website). */
export function FormMasukAdmin({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(masukAdmin, {});

  return (
    <main className="min-h-dvh flex items-center justify-center px-5 py-6">
      <form
        action={action}
        className="w-full max-w-[380px] bg-white rounded-[24px] px-6 py-6 flex flex-col gap-3.5 shadow-[0_16px_32px_rgba(26,13,5,0.08)]"
      >
        <div className="flex items-center gap-2">
          <img src="/img/web/pita-kanker-sidebar.svg" alt="" width={20} height={28} />
          <span className="text-base font-extrabold">FatiCare Admin</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[22px] font-extrabold leading-tight">Masuk admin</h1>
          <p className="text-sm text-ink-2">Khusus tim peneliti dan perawat untuk memantau pasien.</p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold">Username</span>
          <input
            name="username"
            type="text"
            autoComplete="username"
            required
            placeholder="Masukkan username"
            defaultValue={state.fields?.username}
            className="h-11 px-3.5 rounded-xl border-2 border-line bg-white text-[15px] outline-none focus:border-teal"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold">Kata sandi</span>
          <input
            name="sandi"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Masukkan kata sandi"
            className="h-11 px-3.5 rounded-xl border-2 border-line bg-white text-[15px] outline-none focus:border-teal"
          />
        </label>
        <p className="text-sm font-semibold empty:hidden" role="alert">
          {state.error ? (
            <span className="text-red">{state.error}</span>
          ) : demo ? (
            <span className="text-ink-2">
              Database Supabase belum dihubungkan.{" "}
              <Link href="/admin" className="font-bold text-teal-dark underline">
                Lihat mode contoh
              </Link>
            </span>
          ) : null}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="mt-1 h-12 rounded-xl bg-red text-base font-bold text-white hover:brightness-95 transition disabled:opacity-60"
        >
          {pending ? "Memeriksa…" : "Masuk"}
        </button>
        <Link href="/" className="text-center text-[13px] font-semibold text-ink-2 hover:underline">
          Bukan admin? Kembali ke FatiCare
        </Link>
      </form>
    </main>
  );
}
