import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieSesi } from "@/lib/supabase/cookie";

/* Halaman pasien yang hanya boleh dibuka setelah masuk. */
const PASIEN = ["/dashboard", "/biodata", "/belajar", "/modul", "/kuis", "/bantuan", "/akun"];
const AUTH_PASIEN = ["/", "/masuk", "/daftar"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Mode contoh (FATICARE_DEMO=1, hanya npm run dev) atau Supabase belum diatur: semua halaman bisa dibuka.
  const demo = process.env.NODE_ENV === "development" && process.env.FATICARE_DEMO === "1";
  if (demo || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, cookieSesi(options)),
          );
          Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    },
  );

  // Memperbarui sesi bila perlu, sekaligus memeriksa apakah pengguna sudah masuk.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;
  const path = request.nextUrl.pathname;

  const alihkan = (tujuan: string) => {
    const url = request.nextUrl.clone();
    url.pathname = tujuan;
    url.search = "";
    return NextResponse.redirect(url);
  };

  if (!signedIn) {
    if (PASIEN.some((p) => path === p || path.startsWith(p + "/") || path.startsWith(p + "-"))) {
      return alihkan("/masuk");
    }
    if ((path === "/admin" || path.startsWith("/admin/")) && path !== "/admin/masuk") {
      return alihkan("/admin/masuk");
    }
  } else if (AUTH_PASIEN.includes(path)) {
    // Admin yang membuka halaman pasien dialihkan lagi oleh getPasien() ke /admin.
    return alihkan("/dashboard");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|img/|.*\\.svg$).*)"],
};
