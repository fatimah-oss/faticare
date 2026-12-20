import type { ReactNode } from "react";
import type { Metadata } from "next";

/* Semua halaman admin/peneliti: tidak diindeks mesin pencari. */
export const metadata: Metadata = {
  title: { default: "FatiCare Admin", template: "%s · FatiCare Admin" },
  robots: { index: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
