import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Memuat } from "@/components/memuat";
import { demoAktif } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import { FormMasukAdmin } from "./form-masuk-admin";

export const metadata: Metadata = { title: "Masuk admin" };

/* Masuk Admin / Peneliti (dari faticare2/admin-masuk.html). Sudah masuk sebagai admin → /admin. */
export default function AdminMasukPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi />
    </Suspense>
  );
}

async function Isi() {
  await connection();
  const demo = demoAktif();
  if (!demo) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims) {
      const { data: profil } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.claims.sub)
        .maybeSingle<{ role: string }>();
      if (profil?.role === "admin") redirect("/admin");
    }
  }
  return <FormMasukAdmin demo={demo} />;
}
