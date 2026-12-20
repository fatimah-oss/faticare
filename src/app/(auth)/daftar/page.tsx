import type { Metadata } from "next";
import { FormDaftar } from "./form-daftar";

export const metadata: Metadata = { title: "Daftar" };

/* HP-02 / Web-02 Daftar (dari faticare2/daftar.html) */
export default function DaftarPage() {
  return <FormDaftar />;
}
