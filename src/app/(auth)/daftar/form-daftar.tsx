"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { KolomSandi, PesanForm } from "@/components/form-ui";
import { daftar, type FormState } from "../actions";

const KOLOM_HP =
  "flex h-[54px] items-center gap-3 rounded-[14px] border-[1.5px] border-line bg-white px-4 transition focus-within:border-teal";
const INPUT_HP = "h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-2/80";
const INPUT_WEB =
  "h-[clamp(44px,5.8vh,56px)] rounded-[14px] border-2 border-line bg-white px-[18px] text-[clamp(15px,1.8vh,17px)] text-ink outline-none transition placeholder:text-ink-2 focus:border-teal";

export function FormDaftar() {
  const [state, action, pending] = useActionState<FormState, FormData>(daftar, {});
  const [sandi, setSandi] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const beda = konfirmasi !== "" && konfirmasi !== sandi;

  return (
    <>
      {/* HP-02 Daftar */}
      <main className="hp-frame flex flex-col bg-red lg:hidden">
        <header className="relative -mb-7 h-[276px] shrink-0 overflow-hidden">
          <img
            src="/img/daftar-ilustrasi-header.svg"
            alt=""
            width={200}
            height={220}
            className="absolute top-[50px] left-[196px] h-[220px] w-[200px]"
          />
          <Link href="/" aria-label="Kembali" className="absolute top-[58px] left-6 size-[26px]">
            <img src="/img/daftar-icon-back.svg" alt="" width={26} height={26} className="size-full" />
          </Link>
          <h1 className="absolute top-[106px] left-6 text-[38px] font-extrabold whitespace-nowrap text-white">Daftar</h1>
          <p className="absolute top-[162px] left-6 w-[186px] text-[15px] leading-[1.5] font-semibold text-white">
            Buat akun untuk mulai mengelola lelahmu bersama FatiCare.
          </p>
        </header>

        <form action={action} className="relative flex flex-1 flex-col gap-3.5 rounded-t-[28px] bg-white px-6 pt-[30px] pb-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="hp-nama" className="text-sm font-semibold">Nama lengkap</label>
            <div className={KOLOM_HP}>
              <img src="/img/daftar-icon-user.svg" alt="" width={20} height={20} className="size-5 shrink-0" />
              <input id="hp-nama" name="nama" type="text" autoComplete="name" required placeholder="Masukkan nama lengkap" defaultValue={state.fields?.nama} className={INPUT_HP} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="hp-telepon" className="text-sm font-semibold">Nomor HP</label>
            <div className={KOLOM_HP}>
              <img src="/img/daftar-icon-phone.svg" alt="" width={20} height={20} className="size-5 shrink-0" />
              <input id="hp-telepon" name="telepon" type="tel" inputMode="tel" autoComplete="tel" required placeholder="Masukkan nomor HP" defaultValue={state.fields?.telepon} className={INPUT_HP} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="hp-sandi" className="text-sm font-semibold">Kata sandi</label>
            <KolomSandi
              id="hp-sandi"
              name="sandi"
              autoComplete="new-password"
              minLength={6}
              required
              placeholder="Buat kata sandi (min. 6 karakter)"
              value={sandi}
              onChange={(e) => setSandi(e.target.value)}
              kelasBingkai={KOLOM_HP}
              kelasInput={INPUT_HP}
              ikonDepan="/img/daftar-icon-lock.svg"
              ikonSembunyi="/img/daftar-icon-eyeoff.svg"
              ikonTampil="/img/web/daftar-icon-eye.svg"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="hp-konfirmasi" className="text-sm font-semibold">Konfirmasi kata sandi</label>
            <KolomSandi
              id="hp-konfirmasi"
              name="konfirmasi_sandi"
              autoComplete="new-password"
              minLength={6}
              required
              placeholder="Ulangi kata sandi"
              value={konfirmasi}
              onChange={(e) => {
                setKonfirmasi(e.target.value);
                e.target.setCustomValidity(e.target.value && e.target.value !== sandi ? "Kata sandi tidak sama." : "");
              }}
              aria-invalid={beda}
              kelasBingkai={KOLOM_HP + (beda ? " !border-red" : "")}
              kelasInput={INPUT_HP}
              ikonDepan="/img/daftar-icon-lock.svg"
              ikonSembunyi="/img/daftar-icon-eyeoff.svg"
              ikonTampil="/img/web/daftar-icon-eye.svg"
            />
          </div>
          <div className="flex items-start gap-2.5">
            <input
              id="hp-setuju"
              name="setuju"
              type="checkbox"
              required
              className="mt-px size-5 shrink-0 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-line bg-white bg-center bg-no-repeat checked:border-red checked:bg-red checked:bg-[url('/img/icon-check-putih-12.svg')] focus-visible:outline-2 focus-visible:outline-teal"
            />
            <label htmlFor="hp-setuju" className="flex-1 text-[13px] leading-[1.5] text-ink-2">
              Saya setuju dengan <a href="#" className="font-bold text-red">Syarat Penggunaan</a> dan{" "}
              <a href="#" className="font-bold text-red">Kebijakan Privasi</a> FatiCare.
            </label>
          </div>
          <PesanForm teks={state.error} />
          <button
            type="submit"
            disabled={pending}
            className="flex h-14 shrink-0 items-center justify-center rounded-[14px] bg-red text-[17px] font-bold text-white transition hover:brightness-95 disabled:opacity-60"
          >
            {pending ? "Membuat akun…" : "Buat akun"}
          </button>
          <p className="flex justify-center gap-1.5 text-[15px] whitespace-nowrap">
            <span className="text-ink-2">Sudah punya akun?</span>
            <Link href="/masuk" className="font-bold text-red">Masuk sekarang</Link>
          </p>
        </form>
      </main>

      {/* Web-02 Daftar (Website · Desktop, >= 1024px) */}
      <div className="web-frame hidden h-dvh items-stretch overflow-hidden bg-latar lg:flex">
        <section className="relative flex w-[46%] shrink-0 flex-col justify-between gap-[clamp(12px,3vh,32px)] overflow-hidden bg-red px-12 py-[clamp(24px,6.7vh,64px)] text-white xl:w-[620px] xl:px-16">
          <img src="/img/web/daftar-dekor-kuning.svg" alt="" width={260} height={260} className="pointer-events-none absolute -top-[110px] -right-[110px] size-[clamp(160px,27vh,260px)]" />
          <img src="/img/web/daftar-dekor-titik.svg" alt="" width={30} height={30} className="pointer-events-none absolute top-[19.8%] right-20 size-[30px]" />
          <img src="/img/web/daftar-dekor-biru.svg" alt="" width={160} height={160} className="pointer-events-none absolute -bottom-10 -left-[70px] size-[clamp(100px,16.7vh,160px)]" />
          <Link href="/" className="relative flex shrink-0 flex-col gap-1.5 self-start">
            <span className="flex items-center gap-2.5">
              <img src="/img/web/daftar-pita-kanker.svg" alt="" width={34} height={48} className="h-[clamp(36px,5vh,47.6px)] w-auto" />
              <span className="text-[28px] font-extrabold tracking-[-0.56px] whitespace-nowrap">FatiCare</span>
            </span>
            <span className="text-[13px] whitespace-nowrap italic">Care for Your Energy, Care for Your Life</span>
          </Link>
          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            <img src="/img/web/daftar-ilustrasi.svg" alt="" width={400} height={440} className="h-auto max-h-full w-auto max-w-full object-contain" />
          </div>
          <div className="relative flex shrink-0 flex-col gap-[clamp(8px,2vh,20px)]">
            <p className="max-w-[460px] text-[clamp(24px,4.6vh,44px)] leading-[1.15] font-extrabold tracking-[-0.44px]">Anda tidak sendirian.</p>
            <p className="max-w-[460px] text-[clamp(14px,2vh,19px)] leading-[1.55]">
              Hampir 8 dari 10 pasien kemoterapi mengalami rasa lelah yang sama. Mari belajar mengelolanya bersama.
            </p>
          </div>
        </section>

        <section className="flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-y-auto px-8 py-[clamp(16px,5vh,48px)]">
          <form action={action} className="my-auto flex w-full max-w-[480px] flex-col gap-[clamp(10px,2.3vh,22px)]">
            <h1 className="text-[clamp(28px,4.2vh,40px)] leading-tight font-extrabold tracking-[-0.4px]">Buat akun</h1>
            <p className="text-[clamp(14px,1.8vh,17px)] leading-[1.5] text-ink-2">Cukup tiga data. Biodata lain bisa dilengkapi nanti.</p>
            <div className="flex flex-col gap-[clamp(4px,0.8vh,8px)]">
              <label htmlFor="web-nama" className="text-[clamp(14px,1.7vh,16px)] font-bold">Nama lengkap</label>
              <input id="web-nama" name="nama" type="text" autoComplete="name" required placeholder="Contoh: Sari Wulandari" defaultValue={state.fields?.nama} className={INPUT_WEB} />
            </div>
            <div className="flex flex-col gap-[clamp(4px,0.8vh,8px)]">
              <label htmlFor="web-telepon" className="text-[clamp(14px,1.7vh,16px)] font-bold">Nomor HP</label>
              <input id="web-telepon" name="telepon" type="tel" inputMode="tel" autoComplete="tel" required placeholder="08xx xxxx xxxx" defaultValue={state.fields?.telepon} className={INPUT_WEB} />
            </div>
            <div className="flex flex-col gap-[clamp(4px,0.8vh,8px)]">
              <label htmlFor="web-sandi" className="text-[clamp(14px,1.7vh,16px)] font-bold">Buat kata sandi</label>
              <KolomSandi
                id="web-sandi"
                name="sandi"
                autoComplete="new-password"
                minLength={6}
                required
                placeholder="Minimal 6 karakter"
                kelasBingkai="flex h-[clamp(44px,5.8vh,56px)] items-center gap-3 rounded-[14px] border-2 border-line bg-white px-[18px] transition focus-within:border-teal"
                kelasInput="h-full min-w-0 flex-1 bg-transparent text-[clamp(15px,1.8vh,17px)] text-ink outline-none placeholder:text-ink-2"
                kelasTombol="size-[22px]"
                ukuranIkon={22}
                ikonSembunyi="/img/web/daftar-icon-eye.svg"
                ikonTampil="/img/daftar-icon-eyeoff.svg"
              />
            </div>
            <PesanForm teks={state.error} />
            <button
              type="submit"
              disabled={pending}
              className="flex h-[clamp(44px,5.8vh,56px)] shrink-0 items-center justify-center rounded-[14px] bg-red px-7 text-[clamp(16px,1.9vh,18px)] font-bold text-white transition hover:brightness-95 disabled:opacity-60"
            >
              {pending ? "Membuat akun…" : "Buat akun"}
            </button>
            <p className="flex justify-center gap-1.5 text-[clamp(14px,1.7vh,16px)] whitespace-nowrap">
              <span className="text-ink-2">Sudah punya akun?</span>
              <Link href="/masuk" className="font-bold text-red hover:underline">Masuk</Link>
            </p>
          </form>
        </section>
      </div>
    </>
  );
}
