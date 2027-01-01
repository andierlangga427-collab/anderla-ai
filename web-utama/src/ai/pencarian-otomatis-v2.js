// Pencarian otomatis (penyempurnaan)
const W3_NEED =
  /\b(terbaru|terkini|terupdate|sekarang|saat ini|hari ini|kemarin|besok|minggu ini|bulan ini|tahun ini|barusan|baru saja|berita|kabar|cuaca|harga|kurs|skor|jadwal|trending|viral|update|latest|today|news|weather|price|diusulkan|usulkan|dilantik|terpilih|pengganti|mundur|ditangkap|meninggal|wafat|klasemen|hasil pemilu|hasil pilkada)\b/i;
const W3_OFFICE =
  /\b(siapa|who)\b[^?.!]{0,60}\b(presiden|wakil presiden|wapres|menteri|gubernur|bupati|walikota|wali kota|ketua|ceo|direktur|juara|pemenang|pelatih)\b/i;
const W3_YEAR = /\b(2025|2026|2027)\b/;

function needsWeb3(q) {
  return W3_NEED.test(q) || W3_OFFICE.test(q) || W3_YEAR.test(q);
}

async function autoChat3(request, env) {
  if (!(env.TINYFISH_API_KEY || env.TAVILY_API_KEY)) return cacheChat(request, env);
  let body;
  try {
    body = await request.clone().json();
  } catch (e) {
    return cacheChat(request, env);
  }
  const q = String((body && body.message) || "").trim();
  if (!q || q.length > 400 || body.voice === true) return cacheChat(request, env);
  if (Array.isArray(body.attachments) && body.attachments.length) return cacheChat(request, env);
  if (/^Kamu sedang dalam Mode/i.test(q) || !needsWeb3(q)) return cacheChat(request, env);

  let userId = null;
  try {
    userId = await getUserId(request, env);
  } catch (e) {}
  if (!userId) return BASE.fetch(request, env);

  const limit = parseInt(env.DAILY_LIMIT || "15", 10);
  const day = todayWITA();
  const wkey = "w:" + userId + ":" + day;
  let used = 0,
    wused = 0;
  try {
    used = parseInt((await env.LIMITS.get("q:" + userId + ":" + day)) || "0", 10);
    wused = parseInt((await env.LIMITS.get(wkey)) || "0", 10);
  } catch (e) {}
  if (used >= limit) return BASE.fetch(request, env);

  const addNote = async (res, text) => {
    if (!res.ok) return res;
    try {
      const d = await res.clone().json();
      if (d && typeof d.reply === "string") {
        d.reply += "\n\n_" + text + "_";
        return json(d);
      }
    } catch (e) {}
    return res;
  };

  if (wused >= web3Limit(env)) {
    return addNote(
      await BASE.fetch(request, env),
      "Catatan: jatah pencarian web hari ini habis, jadi jawaban ini berdasarkan pengetahuan AI dan bisa belum terbaru.",
    );
  }

  let query = q;
  if (q.length < 45) {
    const hist = Array.isArray(body.history) ? body.history : [];
    const lastUser = hist.filter((m) => m && m.role === "user" && m.content).pop();
    if (lastUser) query = (String(lastUser.content).slice(0, 200) + " " + q).trim();
  }
  const results = await webSearch(env, query);
  if (!results) {
    return addNote(
      await BASE.fetch(request, env),
      "Catatan: pencarian web sedang tidak tersedia, jadi jawaban ini berdasarkan pengetahuan AI dan bisa belum terbaru.",
    );
  }

  let ctx = "";
  results.forEach((r, i) => {
    ctx +=
      "[" +
      (i + 1) +
      "] " +
      String(r.title || "Sumber").slice(0, 120) +
      "\n" +
      String(r.content).slice(0, 600) +
      "\n\n";
  });
  const newBody = Object.assign({}, body, {
    message:
      q +
      "\n\n[HASIL PENCARIAN WEB TERBARU, tanggal " +
      day +
      ". Jawab pertanyaan di atas berdasarkan hasil ini, sebut sumbernya dengan tanda [1], [2]. " +
      "Jika hasilnya tidak memuat jawabannya atau saling bertentangan, katakan terus terang dan jangan mengarang.]\n\n" +
      ctx,
  });
  const newReq = new Request(request.url, {
    method: "POST",
    headers: request.headers,
    body: JSON.stringify(newBody),
  });
  const res = await BASE.fetch(newReq, env);
  if (!res.ok) return res;

  let d;
  try {
    d = await res.clone().json();
  } catch (e) {
    return res;
  }
  if (!d || typeof d.reply !== "string") return res;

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
  d.reply += "\n\n**Sumber:**\n" + links.join("\n");
  d.provider = String(d.provider || "ai") + "+web";
  d.web = true;
  try {
    await env.LIMITS.put(wkey, String(wused + 1), { expirationTtl: 172800 });
  } catch (e) {}
  return json(d);
}
