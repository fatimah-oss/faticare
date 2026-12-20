"use client";

import { useSyncExternalStore } from "react";
import { formatHariTanggal, formatJam } from "@/lib/program";

/* Jam & tanggal real time (WIB) untuk topbar. Diperbarui tiap 15 detik. */

function langganan(cb: () => void) {
  const t = setInterval(cb, 15000);
  return () => clearInterval(t);
}
const menitIni = () => Math.floor(Date.now() / 60000);

function useMenit() {
  // Di server (dan saat hidrasi) null agar tidak terjadi beda isi server/browser.
  return useSyncExternalStore(langganan, menitIni, () => null);
}

export function Jam({ className }: { className?: string }) {
  const m = useMenit();
  return (
    <p className={className} suppressHydrationWarning>
      {m === null ? "--:--" : formatJam(new Date(m * 60000))}
    </p>
  );
}

/** "Sabtu,<br/>24 Oktober 2026" */
export function Tanggal({ className }: { className?: string }) {
  const m = useMenit();
  if (m === null) return <p className={className}>&nbsp;</p>;
  const [hari, sisa] = formatHariTanggal(new Date(m * 60000)).split(", ");
  return (
    <p className={className}>
      {hari},<br />
      {sisa}
    </p>
  );
}
