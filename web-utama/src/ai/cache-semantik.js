// Jawaban serupa dipakai ulang (Pinecone)
const PC_HOST = "https://INDEX-HOST.pinecone.io";
const PC_VER = "2026-07";
const PC_REALTIME =
  /\b(hari ini|sekarang|saat ini|terbaru|terkini|barusan|baru saja|kemarin|besok|lusa|minggu ini|bulan ini|tahun ini|malam ini|pagi ini|sore ini|cuaca|harga|kurs|skor|jadwal|trending|viral|berita|breaking|update|latest|today|now|current|news|weather|price|tonight|tomorrow|yesterday|this week|this month|this year)\b/i;
const PC_PERSONAL =
  /\b(aku|saya|gue|gua|gw|namaku|punyaku|milikku|rumahku|alamatku|emailku|hpku|anakku|istriku|suamiku|pacarku|temanku|kerjaku|tugasku|kodeku|my|mine|me|password|sandi|token|apikey)\b/i;

function pcBase(env) {
  const h = String(env.PINECONE_HOST || PC_HOST).replace(/\/+$/, "");
  return (
    (/^https?:/.test(h) ? h : "https://" + h) +
    "/namespaces/" +
    encodeURIComponent(env.CACHE_NS || "anderla-v1")
  );
}

function pcHeaders(env, type) {
  return {
    "Api-Key": env.PINECONE_API_KEY,
    "Content-Type": type,
    Accept: "application/json",
    "X-Pinecone-Api-Version": PC_VER,
  };
}

function pcEligible(body) {
  if (!body || body.voice === true || body.nocache === true) return null;
  if (Array.isArray(body.attachments) && body.attachments.length) return null;
  if (Array.isArray(body.history) && body.history.length) return null;
  const q = String(body.message || "")
    .replace(/\s+/g, " ")
    .trim();
  if (q.length < 12 || q.length > 300) return null;
  if (q.split(" ").length < 3) return null;
  if (/^Kamu sedang dalam Mode/i.test(q)) return null;
  if (PC_REALTIME.test(q) || PC_PERSONAL.test(q)) return null;
  if (/\d{6,}|@|https?:|`/.test(q)) return null;
  return q;
}

async function pcId(q) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(q.toLowerCase()));
  return Array.from(new Uint8Array(buf))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function pcSearch(env, q) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 2500);
  try {
    const res = await fetch(pcBase(env) + "/documents/search", {
      method: "POST",
      signal: ctl.signal,
      headers: pcHeaders(env, "application/json"),
      body: JSON.stringify({
        top_k: 1,
        include_fields: ["chunk_text", "answer", "provider", "createdAt"],
        score_by: [{ type: "embed", fields: ["chunk_text"], query: q }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const h = data && data.matches && data.matches[0];
    if (!h) return null;
    return { score: Number(h._score), answer: h.answer, createdAt: Number(h.createdAt) || 0 };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function pcUpsert(env, q, answer, provider) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const rec = { _id: await pcId(q), chunk_text: q, answer, provider, createdAt: Date.now() };
    await fetch(pcBase(env) + "/documents/upsert", {
      method: "POST",
      signal: ctl.signal,
      headers: pcHeaders(env, "application/json"),
      body: JSON.stringify({ documents: [rec] }),
    });
  } catch (e) {
  } finally {
    clearTimeout(timer);
  }
}

async function cacheChat(request, env) {
  if (!env.PINECONE_API_KEY) return BASE.fetch(request, env);
  let body;
  try {
    body = await request.clone().json();
  } catch (e) {
    return BASE.fetch(request, env);
  }
  const q = pcEligible(body);
  if (!q) return BASE.fetch(request, env);

  let userId = null;
  try {
    userId = await getUserId(request, env);
  } catch (e) {}
  if (!userId) return BASE.fetch(request, env);

  const hit = await pcSearch(env, q);
  if (hit) console.log("cache skor", hit.score);
  const min = parseFloat(env.CACHE_MIN || "0.90");
  if (hit && hit.score >= min && typeof hit.answer === "string" && hit.answer) {
    let used = 0;
    try {
      used = parseInt((await env.LIMITS.get("q:" + userId + ":" + todayWITA())) || "0", 10);
    } catch (e) {}
    return json({
      reply: hit.answer,
      provider: "cache",
      cached: true,
      used,
      limit: parseInt(env.DAILY_LIMIT || "10", 10),
    });
  }

  const res = await BASE.fetch(request, env);
  if (res.ok) {
    try {
      const d = await res.clone().json();
      if (d && typeof d.reply === "string" && d.reply.length >= 40 && d.reply.length <= 30000) {
        const p = pcUpsert(env, q, d.reply, String(d.provider || ""));
        if (env.CTX && env.CTX.waitUntil) env.CTX.waitUntil(p);
        else await p;
      }
    } catch (e) {}
  }
  return res;
}
