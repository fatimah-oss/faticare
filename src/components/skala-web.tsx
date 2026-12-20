"use client";

import { useEffect } from "react";

/* Skala tampilan Website (lihat .web-skala di globals.css).
   Desain Figma dibuat untuk lebar 1440px dan masih rapi sampai ruang 1024px.
   - >= 1152px : diperkecil sebanding dengan lebar 1440px (paling kecil 80%)
   - 820–1152px: tetap 80%
   - 640–820px : diperkecil lagi agar ruang desain tidak pernah kurang dari 1024px,
                 sehingga jendela Chrome yang diperkecil tetap memakai desain Website.
   Di bawah 640px dipakai desain HP (tanpa skala). */
const LEBAR_DESAIN = 1440;
const LEBAR_MINIMAL = 1024;
const SKALA_MIN = 0.8;

export function hitungSkala(lebar: number) {
  return Math.min(1, Math.max(lebar / LEBAR_DESAIN, Math.min(SKALA_MIN, lebar / LEBAR_MINIMAL)));
}

export function SkalaWeb() {
  useEffect(() => {
    const atur = () => {
      document.documentElement.style.setProperty("--skala", hitungSkala(window.innerWidth).toFixed(4));
    };
    atur();
    window.addEventListener("resize", atur);
    return () => window.removeEventListener("resize", atur);
  }, []);
  return null;
}
