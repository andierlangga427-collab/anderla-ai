// TIDAK DIPAKAI (arsip): Rute tes sementara
HOOKS.push(async (request, env, url) => {
  if (url.pathname !== "/cache-test") return null;
  const out = {
    kunci_terpasang: !!env.PINECONE_API_KEY,
    route_terhubung: String(route).includes("cacheChat"),
    fungsi_cache_ada: typeof cacheChat === "function",
  };
  try {
    const up = await fetch(pcBase(env) + "/documents/upsert", {
      method: "POST",
      headers: pcHeaders(env, "application/json"),
      body: JSON.stringify({
        documents: [
          {
            _id: "tes-koneksi",
            chunk_text: "tes koneksi cache anderla",
            answer: "ini hanya tes",
            provider: "tes",
            createdAt: Date.now(),
          },
        ],
      }),
    });
    out.simpan = { status: up.status, isi: (await up.text()).slice(0, 300) };
  } catch (e) {
    out.simpan = { error: String(e) };
  }
  await new Promise((r) => setTimeout(r, 12000));
  try {
    const se = await fetch(pcBase(env) + "/documents/search", {
      method: "POST",
      headers: pcHeaders(env, "application/json"),
      body: JSON.stringify({
        top_k: 1,
        include_fields: ["chunk_text", "answer"],
        score_by: [{ type: "embed", fields: ["chunk_text"], query: "tes koneksi cache anderla" }],
      }),
    });
    out.cari = { status: se.status, isi: (await se.text()).slice(0, 400) };
  } catch (e) {
    out.cari = { error: String(e) };
  }
  return new Response(JSON.stringify(out, null, 2), { headers: { "Content-Type": "application/json" } });
});
