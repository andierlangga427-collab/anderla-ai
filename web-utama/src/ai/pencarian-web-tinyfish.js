// Pencarian web dengan TinyFish
async function tinyfishFetch(env, query) {
  if (!env.TINYFISH_API_KEY) return null;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 7000);
  try {
    const u = new URL("https://api.search.tinyfish.ai/");
    u.searchParams.set("query", query.slice(0, 380));
    u.searchParams.set("location", "ID");
    u.searchParams.set("language", "id");
    u.searchParams.set("purpose", "Menjawab pertanyaan pengguna dengan informasi terbaru");
    const res = await fetch(u.toString(), {
      signal: ctl.signal,
      headers: { "X-API-Key": env.TINYFISH_API_KEY },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const rs = (data && Array.isArray(data.results) ? data.results : [])
      .filter((r) => r && r.url && r.snippet)
      .slice(0, 6)
      .map((r) => ({ title: r.title || r.site_name || "Sumber", url: r.url, content: r.snippet }));
    return rs.length ? rs : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function webSearch(env, query) {
  const a = await tinyfishFetch(env, query);
  if (a) return a;
  if (!env.TAVILY_API_KEY) return null;
  return tavilyFetch(env, query);
}
