import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Selamat Datang" };

/* HP-00 / Web-00 Selamat Datang (dari faticare2/index.html).
   Pasien yang sudah masuk langsung dialihkan ke /dashboard oleh src/proxy.ts. */
export default function SelamatDatang() {
  return (
    <>
      {/* HP-00 Selamat Datang */}
      <main className="hp-frame flex flex-col bg-white lg:hidden">
        <section className="flex flex-col gap-1.5 px-6 pt-[60px]">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-[14px] bg-red">
              <img src="/img/pita-kanker.svg" alt="" width={26} height={36} />
            </div>
            <p className="text-[40px] leading-none font-extrabold tracking-[-0.8px]">
              <span className="text-lavender">Fati</span>
              <span className="tracking-[-0.32px] text-red">Care</span>
            </p>
          </div>
          <p className="text-sm font-bold text-teal-dark">Care for Your Energy, Care for Your Life</p>
          <div className="h-[18px]" />
          <h1 className="text-[26px] font-extrabold">Selamat Datang!</h1>
          <p className="text-[15px] leading-[1.55] text-ink-2">
            Masuk atau daftar untuk mulai mengelola rasa lelah dan menjaga energi Anda bersama FatiCare.
          </p>
        </section>

        <img src="/img/ilustrasi-selamat-datang.svg" alt="" width={390} height={330} className="h-auto w-full" />

        <section className="flex flex-1 flex-col gap-3 p-6">
          <Link
            href="/masuk"
            className="flex h-[clamp(44px,6.5vh,56px)] shrink-0 items-center justify-center rounded-[14px] bg-teal text-[clamp(15px,2.1vh,17px)] font-bold text-white transition hover:brightness-95"
          >
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="flex h-[clamp(44px,6.5vh,56px)] shrink-0 items-center justify-center rounded-[14px] border-2 border-teal bg-white text-[clamp(15px,2.1vh,17px)] font-bold text-teal-dark transition hover:bg-teal-soft"
          >
            Daftar
          </Link>
          <div className="flex-1" />
          <p className="text-center text-xs leading-normal text-ink-2">
            Dengan masuk atau daftar, Anda menyetujui{" "}
            <a href="#" className="font-bold text-teal-dark">Syarat Penggunaan</a> dan{" "}
            <a href="#" className="font-bold text-teal-dark">Kebijakan Privasi</a> FatiCare.
          </p>
        </section>
      </main>

      {/* Web-00 Selamat Datang (Website · Desktop, >= 1024px) */}
      <div className="web-frame hidden h-dvh items-stretch overflow-hidden bg-latar lg:flex">
        <section className="flex w-[46%] shrink-0 flex-col justify-between gap-[clamp(16px,4vh,40px)] overflow-hidden bg-teal-soft px-12 py-[clamp(24px,6vh,64px)] xl:w-[620px] xl:px-16">
          <div className="flex min-h-0 flex-1 items-center justify-start">
            <img
              src="/img/web/index-ilustrasi-selamat-datang.svg"
              alt=""
              width={585}
              height={495}
              className="h-auto max-h-full w-auto max-w-full object-contain object-left"
            />
          </div>
          <div className="flex shrink-0 flex-col gap-[clamp(8px,2vh,20px)]">
            <p className="max-w-[460px] text-[clamp(24px,4.6vh,44px)] leading-[1.15] font-extrabold tracking-[-0.44px]">
              Kenali tubuh Anda. Kelola energi Anda.
            </p>
            <p className="max-w-[460px] text-[clamp(14px,2vh,19px)] leading-[1.55] text-ink-2">
              Pendamping digital untuk memahami dan mengelola rasa lelah selama kemoterapi.
            </p>
          </div>
        </section>

        <section className="flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-y-auto px-8 py-[clamp(16px,5vh,48px)]">
          <div className="my-auto flex w-full max-w-[480px] flex-col gap-[clamp(6px,1.4vh,14px)]">
            <div className="flex items-center gap-3.5">
              <div className="flex size-[clamp(40px,7vh,60px)] shrink-0 items-center justify-center rounded-2xl bg-red">
                <img src="/img/web/index-pita-kanker.svg" alt="" width={30} height={42} className="h-[70%] w-auto" />
              </div>
              <p className="text-[clamp(32px,6vh,52px)] leading-none font-extrabold tracking-[-0.32px] whitespace-nowrap">
                <span className="text-teal">Fati</span>
                <span className="text-red">Care</span>
              </p>
            </div>
            <p className="text-[clamp(13px,1.9vh,16px)] font-bold text-teal-dark">Care for Your Energy, Care for Your Life</p>
            <div className="h-[clamp(0px,1.6vh,16px)]" />
            <h1 className="text-[clamp(22px,4vh,34px)] font-extrabold">Selamat Datang!</h1>
            <p className="text-[clamp(14px,2.1vh,17px)] leading-[1.55] text-ink-2">
              Masuk atau daftar untuk mulai mengelola rasa lelah dan menjaga energi Anda bersama FatiCare.
            </p>
            <div className="h-[clamp(0px,1.2vh,12px)]" />
            <Link
              href="/masuk"
              className="flex h-[clamp(44px,6.5vh,56px)] shrink-0 items-center justify-center rounded-[14px] bg-teal text-[clamp(15px,2.1vh,17px)] font-bold text-white transition hover:brightness-95"
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              className="flex h-[clamp(44px,6.5vh,56px)] shrink-0 items-center justify-center rounded-[14px] border-2 border-teal bg-white text-[clamp(15px,2.1vh,17px)] font-bold text-teal-dark transition hover:bg-teal-soft"
            >
              Daftar
            </Link>
            <p className="text-[13px] text-ink-2">
              Dengan masuk atau daftar, Anda menyetujui{" "}
              <a href="#" className="font-bold text-teal-dark hover:underline">Syarat Penggunaan</a> dan{" "}
              <a href="#" className="font-bold text-teal-dark hover:underline">Kebijakan Privasi</a> FatiCare.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
