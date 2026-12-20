import type { CookieOptions } from "@supabase/ssr";

/**
 * Desain FatiCare: "Demi keamanan data kesehatan Anda, Anda perlu masuk ulang setiap membuka aplikasi."
 * Karena itu cookie sesi dibuat tanpa masa berlaku (maxAge/expires dihapus), sehingga hilang
 * saat browser ditutup. Dipakai oleh server.ts dan src/proxy.ts.
 */
export function cookieSesi(options: CookieOptions): CookieOptions {
  // Cookie yang sedang dihapus (maxAge 0) dibiarkan apa adanya.
  if (options.maxAge === 0) return options;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { maxAge, expires, ...sisa } = options;
  return sisa;
}
