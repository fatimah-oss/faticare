"use client";

import Link from "next/link";
import { useActionState } from "react";
import { KolomSandi, PesanForm } from "@/components/form-ui";
import { masuk, type FormState } from "../actions";

/* Satu status formulir dipakai bersama oleh tampilan HP dan Website (hanya satu yang terlihat). */
export function FormMasuk() {
  const [state, action, pending] = useActionState<FormState, FormData>(masuk, {});

  return (
    <>
      {/* HP-01 Masuk */}
      <main className="hp-frame flex flex-col bg-teal lg:hidden">
        <header className="relative -mb-7 h-[300px] shrink-0 overflow-hidden bg-teal">
          <img
            src="/img/masuk-ilustrasi-header.svg"
            alt=""
            width={200}
            height={220}
            className="absolute top-[74px] right-[-22px] h-[220px] w-[200px]"
          />
          <Link href="/" aria-label="Kembali" className="absolute top-[58px] left-6 size-[26px]">
            <img src="/img/masuk-icon-back.svg" alt="" width={26} height={26} className="size-full" />
          </Link>
          <h1 className="absolute top-[106px] left-6 text-[38px] font-extrabold text-white">Masuk</h1>
          <p className="absolute top-[162px] left-6 w-[176px] text-[15px] leading-[1.5] font-semibold text-white">
            Selamat datang kembali! Yuk, lanjutkan pendampinganmu.
          </p>
        </header>

        <form action={action} className="relative flex flex-1 flex-col gap-4 rounded-t-[28px] bg-white px-6 pt-[30px] pb-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="hp-nama" className="text-sm font-semibold">Nama lengkap</label>
            <div className="flex h-[54px] items-center gap-3 rounded-[14px] border-[1.5px] border-line bg-white px-4 transition focus-within:border-teal">
              <img src="/img/masuk-icon-user.svg" alt="" width={20} height={20} className="size-5 shrink-0" />
              <input
                id="hp-nama"
                name="nama"
                type="text"
                required
                autoComplete="username"
                placeholder="Masukkan nama lengkap"
                defaultValue={state.fields?.nama}
                className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-2/80"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="hp-sandi" className="text-sm font-semibold">Kata sandi</label>
            <KolomSandi
              id="hp-sandi"
              name="sandi"
              required
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              kelasBingkai="flex h-[54px] items-center gap-3 rounded-[14px] border-[1.5px] border-line bg-white px-4 transition focus-within:border-teal"
              kelasInput="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-2/80"
              ikonDepan="/img/masuk-icon-lock.svg"
              ikonSembunyi="/img/masuk-icon-eyeoff.svg"
              ikonTampil="/img/web/masuk-icon-eye.svg"
            />
          </div>
          <details className="group flex flex-col items-end">
            <summary className="ml-auto cursor-pointer list-none text-sm font-bold text-teal-dark">Lupa kata sandi?</summary>
            <p className="mt-2 rounded-xl bg-teal-soft px-3.5 py-2.5 text-[13px] leading-[1.5] text-teal-dark">
              Hubungi perawat atau tim peneliti FatiCare. Mereka akan mengatur ulang kata sandi Anda.
            </p>
          </details>
          <PesanForm teks={state.error} />
          <button
            type="submit"
            disabled={pending}
            className="h-14 shrink-0 rounded-[14px] bg-teal text-[17px] font-bold text-white transition hover:brightness-95 disabled:opacity-60"
          >
            {pending ? "Memeriksa…" : "Masuk"}
          </button>
          <div className="flex items-center gap-2">
            <img src="/img/masuk-icon-shield.svg" alt="" width={16} height={16} className="size-4 shrink-0" />
            <p className="flex-1 text-xs leading-[1.5] text-ink-2">
              Demi keamanan data kesehatan Anda, Anda perlu masuk ulang setiap membuka aplikasi.
            </p>
          </div>
          <div className="flex-1" />
          <p className="flex justify-center gap-1.5 text-[15px] whitespace-nowrap">
            <span className="text-ink-2">Belum punya akun?</span>
            <Link href="/daftar" className="font-bold text-teal-dark">Daftar sekarang</Link>
          </p>
        </form>
      </main>

      {/* Web-01 Masuk (Website · Desktop, >= 1024px) */}
      <div className="web-frame hidden h-dvh items-stretch overflow-hidden bg-latar lg:flex">
        <section className="relative flex w-[46%] shrink-0 flex-col justify-between gap-[clamp(12px,3vh,32px)] overflow-hidden bg-teal px-12 py-[clamp(24px,6.7vh,64px)] xl:w-[620px] xl:px-16">
          <div aria-hidden="true" className="absolute top-[-110px] right-[-110px] size-[clamp(160px,27vh,260px)] rounded-full bg-lavender" />
          <div aria-hidden="true" className="absolute top-[clamp(110px,19.8vh,190px)] right-20 size-[30px] rounded-full bg-white" />
          <div aria-hidden="true" className="absolute bottom-[-40px] left-[-70px] size-[clamp(100px,16.7vh,160px)] rounded-full bg-orange" />

          <Link href="/" className="relative flex shrink-0 flex-col gap-1.5 self-start text-white">
            <span className="flex items-center gap-2.5">
              <img src="/img/web/masuk-pita-kanker.svg" alt="" width={34} height={48} className="h-[clamp(34px,5vh,47.6px)] w-auto" />
              <span className="text-[clamp(22px,2.9vh,28px)] font-extrabold tracking-[-0.56px]">FatiCare</span>
            </span>
            <span className="text-[13px] italic">Care for Your Energy, Care for Your Life</span>
          </Link>

          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            <img src="/img/web/masuk-ilustrasi.svg" alt="" width={400} height={440} className="h-auto max-h-full w-auto max-w-full object-contain" />
          </div>

          <div className="relative flex shrink-0 flex-col gap-[clamp(8px,2vh,20px)] text-white">
            <p className="max-w-[10.5em] text-[clamp(24px,4.6vh,44px)] leading-[1.15] font-extrabold tracking-[-0.44px]">
              Kenali tubuh Anda. Kelola energi Anda.
            </p>
            <p className="max-w-[460px] text-[clamp(14px,2vh,19px)] leading-[1.55]">
              Pendamping digital untuk memahami dan mengelola rasa lelah selama kemoterapi.
            </p>
          </div>
        </section>

        <section className="flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-y-auto px-8 py-[clamp(16px,5vh,48px)]">
          <form action={action} className="my-auto flex w-full max-w-[480px] flex-col gap-[clamp(10px,2.3vh,22px)]">
            <h1 className="text-[clamp(26px,4.2vh,40px)] leading-tight font-extrabold tracking-[-0.4px]">Masuk</h1>
            <p className="text-[clamp(14px,1.8vh,17px)] leading-[1.5] text-ink-2">
              Selamat datang kembali. Isi nama lengkap dan kata sandi Anda.
            </p>
            <div className="flex flex-col gap-[clamp(4px,0.8vh,8px)]">
              <label htmlFor="web-nama" className="text-[clamp(14px,1.7vh,16px)] font-bold">Nama lengkap</label>
              <input
                id="web-nama"
                name="nama"
                type="text"
                required
                autoComplete="username"
                placeholder="Masukkan nama lengkap"
                defaultValue={state.fields?.nama}
                className="h-[clamp(44px,5.8vh,56px)] rounded-[14px] border-2 border-line bg-white px-[18px] text-[clamp(15px,1.8vh,17px)] text-ink outline-none transition placeholder:text-ink-2/80 focus:border-teal"
              />
            </div>
            <div className="flex flex-col gap-[clamp(4px,0.8vh,8px)]">
              <label htmlFor="web-sandi" className="text-[clamp(14px,1.7vh,16px)] font-bold">Kata sandi</label>
              <KolomSandi
                id="web-sandi"
                name="sandi"
                required
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                kelasBingkai="flex h-[clamp(44px,5.8vh,56px)] items-center gap-3 rounded-[14px] border-2 border-line bg-white px-[18px] transition focus-within:border-teal"
                kelasInput="h-full min-w-0 flex-1 bg-transparent text-[clamp(15px,1.8vh,17px)] text-ink outline-none placeholder:text-ink-2/80"
                kelasTombol="size-[22px]"
                ukuranIkon={22}
                ikonSembunyi="/img/web/masuk-icon-eye.svg"
                ikonTampil="/img/masuk-icon-eyeoff.svg"
              />
            </div>
            <PesanForm teks={state.error} />
            <button
              type="submit"
              disabled={pending}
              className="h-[clamp(44px,5.8vh,56px)] shrink-0 rounded-[14px] bg-teal px-7 text-[clamp(16px,1.9vh,18px)] font-bold text-white transition hover:brightness-95 disabled:opacity-60"
            >
              {pending ? "Memeriksa…" : "Masuk"}
            </button>
            <div className="flex items-start gap-2.5 rounded-xl border border-line bg-paper px-4 py-[clamp(8px,1.5vh,14px)]">
              <img src="/img/web/masuk-icon-info.svg" alt="" width={20} height={20} className="size-5 shrink-0" />
              <p className="flex-1 text-[clamp(13px,1.6vh,15px)] leading-[1.5] text-ink-2">
                Demi keamanan data Anda, Anda perlu masuk kembali setiap kali membuka FatiCare.
              </p>
            </div>
            <p className="flex justify-center gap-1.5 text-[clamp(14px,1.7vh,16px)] whitespace-nowrap">
              <span className="text-ink-2">Belum punya akun?</span>
              <Link href="/daftar" className="font-bold text-teal-dark hover:underline">Daftar di sini</Link>
            </p>
          </form>
        </section>
      </div>
    </>
  );
}
