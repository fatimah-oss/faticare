import Link from "next/link";

/* Navigasi area pasien (sama di semua halaman faticare2):
   - <NavBawah>   : bilah bawah tampilan HP (Beranda, Belajar, Kuis, Bantuan)
   - <SidebarWeb> : sidebar kiri tampilan Website (Dashboard, Belajar, Kuis, Bantuan, Akun) */

export type MenuAktif = "dashboard" | "belajar" | "kuis" | "bantuan" | "akun" | null;

const MENU_HP = [
  { kunci: "dashboard", href: "/dashboard", label: "Beranda", ikon: "home" },
  { kunci: "belajar", href: "/belajar", label: "Belajar", ikon: "book" },
  { kunci: "kuis", href: "/kuis", label: "Kuis", ikon: "trophy" },
  { kunci: "bantuan", href: "/bantuan", label: "Bantuan", ikon: "help" },
] as const;

const MENU_WEB = [
  { kunci: "dashboard", href: "/dashboard", label: "Dashboard", ikon: "home" },
  { kunci: "belajar", href: "/belajar", label: "Belajar", ikon: "book" },
  { kunci: "kuis", href: "/kuis", label: "Kuis", ikon: "trophy" },
  { kunci: "bantuan", href: "/bantuan", label: "Bantuan", ikon: "help" },
  { kunci: "akun", href: "/akun", label: "Akun", ikon: "user" },
] as const;

export function NavBawah({ aktif }: { aktif: MenuAktif }) {
  return (
    <nav className="sticky bottom-0 z-20 flex h-[84px] items-center justify-between border-t border-line bg-white px-2.5 pt-2 pb-[18px]">
      {MENU_HP.map((m) => {
        const ya = m.kunci === aktif;
        return (
          <Link
            key={m.kunci}
            href={m.href}
            aria-current={ya ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 ${ya ? "bg-teal-soft" : ""}`}
          >
            <img src={`/img/icon-${m.ikon}${ya ? "-aktif" : ""}.svg`} alt="" width={24} height={24} />
            <span className={`text-[11px] ${ya ? "font-bold text-teal-dark" : "font-semibold text-ink-2"}`}>
              {m.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function SidebarWeb({ aktif }: { aktif: MenuAktif }) {
  return (
    <nav
      className="web-sidebar flex w-[104px] shrink-0 flex-col items-center border-r border-line bg-white px-2.5 py-6"
      aria-label="Navigasi utama"
    >
      <div className="flex w-full flex-col items-center gap-2">
        <Link href="/dashboard" className="pb-5" aria-label="FatiCare">
          <img src="/img/web/pita-kanker-sidebar.svg" alt="" width={30} height={42} />
        </Link>
        {MENU_WEB.map((m) => {
          const ya = m.kunci === aktif;
          return (
            <Link
              key={m.kunci}
              href={m.href}
              aria-current={ya ? "page" : undefined}
              className={`flex w-full flex-col items-center gap-1.5 rounded-2xl px-0.5 py-3 ${ya ? "bg-teal-soft" : "transition hover:bg-cream"}`}
            >
              <img src={`/img/web/icon-${m.ikon}${ya ? "-aktif" : ""}.svg`} alt="" width={26} height={26} />
              <span className={`text-xs font-semibold ${ya ? "text-teal-dark" : "text-ink-2"}`}>{m.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
