// penyedia
async function openAICompatible(url, key, model, messages, extraHeaders = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      ...extraHeaders,
    },
    body: JSON.stringify({ model, messages }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("respon kosong");
  return text;
}
let groqCache = {};
async function pickGroqModel(env, vision) {
  const k = vision ? "v" : "t";
  if (groqCache[k]) return groqCache[k];
  const res = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` },
  });
  if (!res.ok) throw new Error(`gagal ambil daftar model: ${res.status}`);
  const ids = (await res.json()).data.map((m) => m.id);
  const chat = ids.filter((id) => !/whisper|tts|guard|embed|orpheus|playai/i.test(id));
  let pick;
  if (vision) {
    pick = chat.find((id) => /scout|maverick|vision|qwen|-vl/i.test(id));
  } else {
    const prefer = [/llama-3\.3-70b/i, /llama-4/i, /gpt-oss/i, /70b/i, /instant/i];
    for (const re of prefer) {
      pick = chat.find((id) => re.test(id));
      if (pick) break;
    }
    pick = pick || chat[0];
  }
  if (!pick) throw new Error("tidak ada model yang cocok");
  groqCache[k] = pick;
  return pick;
}
const providers = [
  {
    name: "groq",
    enabled: (env, media) => !!env.GROQ_API_KEY && !media.some((m) => m.kind === "pdf"),
    run: async (env, messages, media) => {
      const images = media.filter((m) => m.kind === "image");
      let msgs = messages;
      let model;
      if (images.length) {
        model = env.GROQ_VISION_MODEL || (await pickGroqModel(env, true));
        msgs = messages.slice();
        const last = msgs[msgs.length - 1];
        msgs[msgs.length - 1] = {
          role: "user",
          content: [
            { type: "text", text: last.content },
            ...images.map((m) => ({
              type: "image_url",
              image_url: { url: `data:${m.mime};base64,${m.data}` },
            })),
          ],
        };
      } else {
        model = env.GROQ_MODEL || (await pickGroqModel(env, false));
      }
      return openAICompatible(
        "https://api.groq.com/openai/v1/chat/completions",
        env.GROQ_API_KEY,
        model,
        msgs,
      );
    },
  },
  {
    name: "gemini",
    enabled: (env) => !!env.GEMINI_API_KEY,
    run: async (env, messages, media) => {
      const system = messages.find((m) => m.role === "system")?.content;
      const contents = messages
        .filter((m) => m.role !== "system")
        .map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        }));
      if (media.length) {
        const lastParts = contents[contents.length - 1].parts;
        media.forEach((m) => lastParts.push({ inline_data: { mime_type: m.mime, data: m.data } }));
      }
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL || "gemini-flash-latest"}:generateContent`,
        {
          method: "POST",
          headers: {

            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents,
          }),
        },
      );
      if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("respon kosong");
      return text;
    },
  },
  {
    name: "openrouter",
    enabled: (env, media) => !!env.OPENROUTER_API_KEY && !media.length,
    run: (env, messages) =>
      openAICompatible(
        "https://openrouter.ai/api/v1/chat/completions",
        env.OPENROUTER_API_KEY,
        env.OPENROUTER_MODEL || "openrouter/free",
        messages,
        { "X-Title": "Anderla AI" },
      ),
  },
  {
    name: "cloudflare",
    enabled: (env, media) => !!env.AI && !media.length,
    run: async (env, messages) => {
      const out = await env.AI.run(env.CF_MODEL || "@cf/meta/llama-4-scout-17b-16e-instruct", { messages });
      const text = out?.response || out?.choices?.[0]?.message?.content;
      if (!text) throw new Error("respon kosong");
      return text;
    },
  },
];
async function askAIBase(env, messages, media) {
  const errors = [];
  for (const p of providers) {
    if (!p.enabled(env, media)) continue;
    try {
      const reply = await p.run(env, messages, media);
      return { reply, provider: p.name };
    } catch (e) {
      errors.push(`${p.name}: ${String(e.message).slice(0, 200)}`);
    }
  }
  throw new Error("Semua provider gagal. " + errors.join(" | "));
}
const MIMES = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];
function cleanMedia(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const a of list.slice(0, 3)) {
    if (!a || typeof a.data !== "string" || a.data.length > 5500000) continue;
    if (!MIMES.includes(a.mime)) continue;
    out.push({
      kind: a.mime === "application/pdf" ? "pdf" : "image",
      mime: a.mime,
      data: a.data,
    });
  }
  return out;
}
const BASE = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (request.method === "GET" && url.pathname === "/")
      return new Response(
        PAGE.replace("</body>", () => ADDON.join("") + "</body>"),
        {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache",
          },
        },
      );
    const limit = parseInt(env.DAILY_LIMIT || "10", 10);
    if (request.method === "GET" && url.pathname === "/api/usage") {
      const uid = await getUserId(request, env);
      if (!uid) return json({ error: "Belum login" }, 401);
      const used = parseInt((await env.LIMITS.get(`q:${uid}:${todayWITA()}`)) || "0", 10);
      return json({ used, limit });
    }
    if (url.pathname !== "/api/chat" || request.method !== "POST") return json({ error: "Not found" }, 404);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "JSON tidak valid" }, 400);
    }
    const message = String(body.message || "").trim();
    if (!message) return json({ error: "Pesan kosong" }, 400);
    if (message.length > 24000) return json({ error: "Pesan terlalu panjang" }, 400);
    const userId = await getUserId(request, env);
    if (!userId) return json({ error: "Belum login", detail: "Silakan masuk dulu." }, 401);
    const key = `q:${userId}:${todayWITA()}`;
    const used = parseInt((await env.LIMITS.get(key)) || "0", 10);
    if (used >= limit) {
      return json(
        {
          error: "Batas harian tercapai",
          detail: `Kamu sudah memakai ${limit} pertanyaan hari ini. Jatah direset tengah malam WITA.`,
          used,
          limit,
        },
        429,
      );
    }
    const media = cleanMedia(body.attachments);
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const messages = [
      { role: "system", content: body.voice === true ? VOICE_PROMPT : SYSTEM_PROMPT },
      ...history
        .filter((m) => m && ["user", "assistant"].includes(m.role) && m.content)
        .map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) })),
      { role: "user", content: message },
    ];
    try {
      const { reply, provider } = await askAI(env, messages, media);
      try {
        await env.LIMITS.put(key, String(used + 1), { expirationTtl: 172800 });
      } catch (e) {}
      return json({ reply, provider, used: used + 1, limit });
    } catch (e) {
      const hint = media.length
        ? "Lampiran gambar/PDF hanya bisa diproses Gemini atau Groq. Coba lagi sebentar."
        : "AI sedang sibuk, coba lagi sebentar.";
      return json({ error: hint, detail: e.message }, 502);
    }
  },
};
