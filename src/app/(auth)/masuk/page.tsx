import type { Metadata } from "next";
import { FormMasuk } from "./form-masuk";

export const metadata: Metadata = { title: "Masuk" };

/* HP-01 / Web-01 Masuk (dari faticare2/masuk.html) */
export default function MasukPage() {
  return <FormMasuk />;
}
