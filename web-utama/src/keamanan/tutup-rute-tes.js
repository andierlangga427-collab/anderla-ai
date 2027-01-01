// Mematikan log dan rute tes
// 1) Rute tes cache (/cache-test) ditutup: tidak ada lagi yang bisa memicu tes ke Pinecone dari luar
HOOKS.unshift(async (request, env, url) => {
  if (url.pathname === "/cache-test")
    return new Response("Tidak ditemukan", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  return null;
});

// 2) Log debug lama dibungkam (log penting seperti cadangan-gagal / gemini-gagal tetap tampil)
(function () {
  const MUTE = ["askAI", "ens-hasil", "paket-cek", "paket-err", "cache skor", "kode-gagal", "visi-gagal"];
  ["log", "info", "warn", "error", "debug"].forEach((k) => {
    const orig = console[k];
    if (typeof orig !== "function") return;
    console[k] = function (...a) {
      const first = a.length ? String(a[0]) : "";
      for (let i = 0; i < MUTE.length; i++) if (first.indexOf(MUTE[i]) === 0) return;
      return orig.apply(console, a);
    };
  });
})();
