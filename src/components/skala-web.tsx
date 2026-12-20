"use client";

import { useEffect } from "react";

/* Skala tampilan Website (lihat .web-skala di globals.css).
   Lebar desain Figma 1440px: di layar lebih sempit, tampilan diperkecil sebanding
   (paling kecil 80%); di layar 1440px ke atas tetap ukuran asli. */
const LEBAR_DESAIN = 1440;
const SKALA_MIN = 0.8;

export function SkalaWeb() {
  useEffect(() => {
    const atur = () => {
      const s = Math.min(1, Math.max(SKALA_MIN, window.innerWidth / LEBAR_DESAIN));
      document.documentElement.style.setProperty("--skala", s.toFixed(4));
    };
    atur();
    window.addEventListener("resize", atur);
    return () => window.removeEventListener("resize", atur);
  }, []);
  return null;
}
