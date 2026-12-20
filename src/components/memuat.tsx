/* Kerangka sederhana saat isi halaman sedang dimuat dari database. */
export function Memuat() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-latar" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <span className="size-10 animate-spin rounded-full border-4 border-teal-soft border-t-teal" />
        <p className="text-sm font-semibold text-ink-2">Memuat…</p>
      </div>
    </div>
  );
}
