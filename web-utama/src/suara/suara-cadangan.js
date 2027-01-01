// Suara cadangan gratis
// Mesin: layanan baca-teks Microsoft Edge (tidak resmi, bisa berubah sewaktu-waktu; bila gagal, web memakai suara HP seperti biasa).
// Opsional: bila Secret HF_TTS_URL + HF_TTS_TOKEN diisi, dipakai server suara milikmu, bukan Microsoft langsung.
// Batas: HFTTS_USER_CHARS (bawaan 30000 huruf per pengguna per hari), HFTTS_DAY_CHARS (bawaan 400000 per hari untuk semua).
const EDGE_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const EDGE_VER = "1-130.0.2849.68";
async function edgeGec() {
  let t = Math.floor(Date.now() / 1000) + 11644473600;
  t -= t % 300;
  const raw = new TextEncoder().encode(String(t) + "0000000" + EDGE_TOKEN);
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", raw));
  let s = "";
  for (let i = 0; i < h.length; i++) s += ("0" + h[i].toString(16)).slice(-2);
  return s.toUpperCase();
}
function edgeEsc(s) {
  return s
    .split("&")
    .join("&amp;")
    .split("<")
    .join("&lt;")
    .split(">")
    .join("&gt;")
    .split('"')
    .join("&quot;")
    .split("'")
    .join("&apos;");
}
async function edgeSynth(text, gender) {
  const voice = gender === "male" ? "id-ID-ArdiNeural" : "id-ID-GadisNeural";
  const cid = crypto.randomUUID().split("-").join("");
  const url =
    "https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=" +
    EDGE_TOKEN +
    "&ConnectionId=" +
    cid +
    "&Sec-MS-GEC=" +
    (await edgeGec()) +
    "&Sec-MS-GEC-Version=" +
    EDGE_VER;
  const resp = /** @type {any} */ (
    await fetch(url, {
      headers: {
        Upgrade: "websocket",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0",
        Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
        Pragma: "no-cache",
        "Cache-Control": "no-cache",
        "Accept-Language": "en-US,en;q=0.9",
      },
    })
  );
  const ws = resp.webSocket;
  if (!ws) throw new Error("ws " + resp.status);
  ws.accept();
  return await new Promise((resolve, reject) => {
    const parts = [];
    let n = 0,
      done = false;
    const fin = (err) => {
      if (done) return;
      done = true;
      clearTimeout(tm);
      try {
        ws.close();
      } catch (e) {}
      if (err) return reject(err);
      if (!n) return reject(new Error("kosong"));
      const out = new Uint8Array(n);
      let p = 0;
      for (const c of parts) {
        out.set(c, p);
        p += c.length;
      }
      resolve(out);
    };
    const tm = setTimeout(() => fin(new Error("waktu habis")), 10000);
    ws.addEventListener("message", (ev) => {
      const d = ev.data;
      if (typeof d === "string") {
        if (d.indexOf("Path:turn.end") >= 0) fin(null);
        return;
      }
      const b = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d);
      if (b.length < 2) return;
      const hl = (b[0] << 8) | b[1];
      const head = new TextDecoder().decode(b.subarray(2, 2 + hl));
      if (head.indexOf("Path:audio") < 0) return;
      const body = b.subarray(2 + hl);
      if (body.length) {
        parts.push(body.slice());
        n += body.length;
      }
    });
    ws.addEventListener("error", () => fin(new Error("ws error")));
    ws.addEventListener("close", () => fin(null));
    const ts = new Date().toString();
    ws.send(
      "X-Timestamp:" +
        ts +
        "\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n" +
        '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}',
    );
    ws.send(
      "X-RequestId:" +
        cid +
        "\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:" +
        ts +
        "Z\r\nPath:ssml\r\n\r\n" +
        "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='id-ID'><voice name='" +
        voice +
        "'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>" +
        edgeEsc(text) +
        "</prosody></voice></speak>",
    );
  });
}
HOOKS.push(async (request, env, url) => {
  if (url.pathname !== "/api/tts") return null;
  const J = (o, s) =>
    new Response(JSON.stringify(o), {
      status: s || 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  const kv = env.LIMITS;
  const d = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  // Cek kesehatan (tanpa login, tanpa audio, dibatasi 30x per jam): buka https://DOMAINMU/api/tts?cek=1 di browser
  if (request.method === "GET" && url.searchParams.get("cek") === "1") {
    const hk = "hfc:" + new Date().toISOString().slice(0, 13);
    const c = kv ? parseInt((await kv.get(hk)) || "0", 10) : 0;
    if (c >= 30) return J({ ok: false, why: "terlalu sering dicek, coba 1 jam lagi" }, 429);
    if (kv) await kv.put(hk, String(c + 1), { expirationTtl: 7200 });
    const t0 = Date.now();
    try {
      const a = await edgeSynth("Tes suara Anderla", "female");
      return J({ ok: true, jalur: "langsung dari worker", byte: a.length, ms: Date.now() - t0 });
    } catch (e) {
      return J({ ok: false, why: String((e && e.message) || e).slice(0, 80), ms: Date.now() - t0 });
    }
  }
  if (request.method !== "POST") return null;
  let body;
  try {
    body = await request.clone().json();
  } catch (e) {
    return null;
  }
  if (!body || body.engine !== "hf") return null;
  const uid = await getUserId(request, env);
  if (!uid) return J({ error: "Belum login" }, 401);
  const text = String(body.text || "")
    .trim()
    .slice(0, 300);
  if (!text) return J({ error: "Teks kosong" }, 400);
  const gender = body.gender === "male" ? "male" : "female";
  const kU = "hf:" + uid + ":" + d,
    kD = "hfd:" + d;
  let u = 0,
    a = 0;
  if (kv) {
    u = parseInt((await kv.get(kU)) || "0", 10);
    a = parseInt((await kv.get(kD)) || "0", 10);
    if (u + text.length > parseInt(env.HFTTS_USER_CHARS || "30000", 10))
      return J({ error: "Batas suara hari ini tercapai" }, 429);
    if (a + text.length > parseInt(env.HFTTS_DAY_CHARS || "400000", 10))
      return J({ error: "Kuota suara harian habis" }, 429);
  }
  let buf;
  const base = String(env.HF_TTS_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (base && env.HF_TTS_TOKEN && /^https:\/\/[a-z0-9.-]+$/i.test(base)) {
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 12000);
    try {
      const res = await fetch(base + "/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Token": String(env.HF_TTS_TOKEN) },
        body: JSON.stringify({ text, gender }),
        signal: ctl.signal,
      });
      if (!res.ok) return J({ error: "Suara cadangan gagal", status: res.status }, 502);
      buf = await res.arrayBuffer();
    } catch (e) {
      return J({ error: "Suara cadangan tidak terjangkau" }, 504);
    } finally {
      clearTimeout(tm);
    }
  } else {
    try {
      const a2 = await edgeSynth(text, gender);
      buf = a2.buffer.slice(a2.byteOffset, a2.byteOffset + a2.byteLength);
    } catch (e) {
      return J({ error: "Suara cadangan gagal", why: String((e && e.message) || e).slice(0, 60) }, 502);
    }
  }
  if (!buf || !buf.byteLength) return J({ error: "Respons kosong" }, 502);
  if (kv) {
    try {
      await kv.put(kU, String(u + text.length), { expirationTtl: 172800 });
      await kv.put(kD, String(a + text.length), { expirationTtl: 172800 });
    } catch (e) {}
  }
  return new Response(buf, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
});
