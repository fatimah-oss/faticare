"use client";

/** Pesan singkat di bawah layar (sama seperti toast di faticare2/assets/js/api.js). */
export function toast(teks: string) {
  let t = document.querySelector<HTMLDivElement & { _t?: number }>("[data-api-toast]");
  if (!t) {
    t = document.createElement("div");
    t.setAttribute("data-api-toast", "");
    t.setAttribute("role", "status");
    t.className =
      "fixed left-1/2 bottom-24 lg:bottom-8 -translate-x-1/2 z-[120] max-w-[90vw] px-5 py-3 rounded-2xl bg-ink text-white text-sm font-bold shadow-lg transition-opacity duration-300 opacity-0 pointer-events-none";
    document.body.appendChild(t);
  }
  t.textContent = teks;
  t.classList.remove("opacity-0");
  window.clearTimeout(t._t);
  t._t = window.setTimeout(() => t!.classList.add("opacity-0"), 2600);
}
