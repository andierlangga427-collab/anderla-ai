// Pencarian web dengan Tavily dan cadangan
function web2Limit(env) {
  const dl = parseInt(env.DAILY_LIMIT || "15", 10);
  if (dl >= 80) return 30;
  if (dl >= 50) return 10;
  return 3;
}

async function tavilySearch(env, query) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      signal: ctl.signal,
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.TAVILY_API_KEY },
      body: JSON.stringify({
        query: query.slice(0, 380),
        search_depth: "basic",
        topic: "general",
        max_results: 6,
        include_answer: false,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const rs = (data && Array.isArray(data.results) ? data.results : []).filter(
      (r) => r && r.url && r.content,
    );
    return rs.length ? rs : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function handleWeb2(request, env) {
  if (!env.TAVILY_API_KEY) return handleWeb(request, env);
  const backup = request.clone();

  const userId = await getUserId(request, env);
  if (!userId) return json({ error: "Belum login", detail: "Silakan masuk dulu." }, 401);

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: "JSON tidak valid" }, 400);
  }
  const message = String(body.message || "").trim();
  if (!message) return json({ error: "Pesan kosong" }, 400);
  if (message.length > 4000) return json({ error: "Pesan terlalu panjang" }, 400);

  const limit = parseInt(env.DAILY_LIMIT || "15", 10);
  const webLimit = web2Limit(env);
  const day = todayWITA();
  const key = "q:" + userId + ":" + day;
  const wkey = "w:" + userId + ":" + day;
  let used = 0,
    wused = 0;
  try {
    used = parseInt((await env.LIMITS.get(key)) || "0", 10);
    wused = parseInt((await env.LIMITS.get(wkey)) || "0", 10);
  } catch (e) {}

  if (used >= limit) {
    return json(
      {
        error: "Batas harian tercapai",
        detail: "Kamu sudah memakai " + limit + " pertanyaan hari ini. Jatah direset tengah malam WITA.",
        used,
        limit,
      },
      429,
    );
  }
  if (wused >= webLimit) {
    return json(
      {
        error: "Batas pencarian web tercapai",
        detail:
          "Pencarian web dibatasi " +
          webLimit +
          " kali per hari untuk paketmu. Jatah direset tengah malam WITA.",
        used,
        limit,
      },
      429,
    );
  }

  const history = (Array.isArray(body.history) ? body.history : [])
    .filter((m) => m && ["user", "assistant"].includes(m.role) && m.content)
    .slice(-6)
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 1500) }));

  let query = message;
  if (message.length < 45) {
    const lastUser = history.filter((m) => m.role === "user").pop();
    if (lastUser) query = (lastUser.content.slice(0, 200) + " " + message).trim();
  }

  const results = await tavilySearch(env, query);
  if (!results) return handleWeb(backup, env);

  let ctx = "";
  results.forEach((r, i) => {
    ctx +=
      "[" +
      (i + 1) +
      "] " +
      String(r.title || "Sumber").slice(0, 120) +
      "\n" +
      String(r.content).slice(0, 700) +
      "\n\n";
  });

  const sys =
    "Kamu Anderla AI. Hari ini " +
    day +
    ". Jawab dalam bahasa Indonesia memakai HANYA hasil pencarian web di bawah. " +
    "Tulis jawaban ringkas dan jelas, sebut fakta penting beserta tanggal bila ada, dan beri tanda sumber seperti [1] atau [2]. " +
    "Jika hasil pencarian tidak memuat jawabannya atau saling bertentangan, katakan terus terang. Jangan mengarang.";
  const messages = [{ role: "system", content: sys }].concat(history, [
    { role: "user", content: "Pertanyaan: " + message + "\n\nHasil pencarian web:\n" + ctx },
  ]);

  let out;
  try {
    out = await askAI(env, messages, []);
  } catch (e) {
    return json(
      {
        error: "Jawaban belum bisa disusun. Coba lagi sebentar lagi.",
        detail: String(e.message || e).slice(0, 200),
      },
      502,
    );
  }

  const seen = new Set();
  const links = [];
  for (const r of results) {
    if (seen.has(r.url)) continue;
    seen.add(r.url);
    links.push(
      links.length + 1 + ". [" + String(r.title || "Sumber").replace(/[\[\]]/g, "") + "](" + r.url + ")",
    );
    if (links.length >= 5) break;
  }
  const reply = out.reply + "\n\n**Sumber:**\n" + links.join("\n");

  try {
    await env.LIMITS.put(key, String(used + 1), { expirationTtl: 172800 });
  } catch (e) {}
  try {
    await env.LIMITS.put(wkey, String(wused + 1), { expirationTtl: 172800 });
  } catch (e) {}
  return json({ reply, provider: out.provider + "+web", used: used + 1, limit, web: true });
}
