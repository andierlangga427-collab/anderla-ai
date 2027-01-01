// TIDAK DIPAKAI (arsip): Rute cek suara yang dobel
HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/cek-suara") return null;
  const t0 = Date.now();
  const H = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  try {
    const a = await edgeSynth("Tes suara Anderla", "female");
    return new Response(JSON.stringify({ ok: true, kode: "100c", byte: a.length, ms: Date.now() - t0 }), {
      headers: H,
    });
  } catch (e) {
    return new Response(
      JSON.stringify({
        ok: false,
        kode: "100c",
        why: String((e && e.message) || e).slice(0, 80),
        ms: Date.now() - t0,
      }),
      { headers: H },
    );
  }
});
