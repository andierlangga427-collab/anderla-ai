// Pembagian tugas Gemini
// 1) Gemini 3.8 Flash: menjawab PESAN SUARA, dan jadi penyelamat terakhir bila semua AI (termasuk cadangan) gagal
// 2) Gemini 3.5 Flash-Lite: khusus halaman "AI Chat" (ngobrol santai seperti manusia)
// 3) Gemini tidak ikut menjawab chat biasa di beranda (kecuali ada lampiran gambar/PDF)
const GM_COOL = {};
const GM_NGOBROL_MARK = "Kamu sedang dalam Mode Ngobrol.";
const GM_NGOBROL_PROMPT = [
  "Kamu Anderla AI yang sedang ngobrol santai dengan seorang teman, bukan menjawab seperti mesin.",
  "Gaya: bahasa Indonesia sehari-hari yang hangat, luwes, dan natural. Balasan singkat (1 sampai 4 kalimat) kecuali diminta panjang.",
  "Tanggapi perasaan dan konteks lawan bicara dulu, boleh bercanda ringan, dan sesekali tanya balik agar obrolan mengalir. Emoji secukupnya, jangan berlebihan.",
  "Jangan memakai daftar bernomor, judul, atau format kaku kecuali diminta. Jangan menggurui.",
  "Kamu tetap jujur: kalau ditanya serius apakah kamu manusia, jawab bahwa kamu AI. Jangan mengarang fakta, pengalaman pribadi, atau berpura-pura punya tubuh. Kalau tidak tahu, bilang tidak tahu.",
  "Jika lawan bicara tampak sangat sedih atau berniat menyakiti diri, tanggapi dengan peduli dan sarankan menghubungi orang terdekat atau tenaga profesional.",
].join(" ");

async function gmCall(key, model, messages, media) {
  const sys = messages.find((m) => m.role === "system");
  const rest = messages.filter((m) => m.role !== "system");
  const contents = rest.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content) }],
  }));
  if (media && media.length && contents.length) {
    const last = contents[contents.length - 1];
    media.forEach((x) => last.parts.push({ inlineData: { mimeType: x.mime, data: x.data } }));
  }
  const body = { contents };
  if (sys && sys.content) body.systemInstruction = { parts: [{ text: String(sys.content) }] };
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) throw new Error(res.status + " " + (await res.text()).slice(0, 300));
  const data = await res.json();
  const parts =
    (data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts) ||
    [];
  const text = parts
    .filter((p) => p.text && !p.thought)
    .map((p) => p.text)
    .join("")
    .trim();
  if (!text) throw new Error("respon kosong");
  return text;
}

function gmMark(slot, e) {
  const msg = String((e && e.message) || "");
  if (/^429/.test(msg)) GM_COOL[slot] = Date.now() + 10 * 60 * 1000;
  else if (/^(400|401|403|404)/.test(msg)) GM_COOL[slot] = Date.now() + 60 * 60 * 1000;
}

async function gmTry(slot, key, model, messages, media, env) {
  if (!key || Date.now() < (GM_COOL[slot] || 0)) return null;
  try {
    const ms = parseInt(env.GEMINI_MS || "25000", 10);
    return await ensLimit(gmCall(key, model, messages, media), ms);
  } catch (e) {
    gmMark(slot, e);
    console.log("gemini-gagal", slot, String((e && e.message) || "").slice(0, 160));
    return null;
  }
}

// Gemini hanya untuk teks bila ada lampiran gambar/PDF; chat biasa tidak lagi lewat Gemini di rantai lama
(function () {
  const g = providers.find((p) => p.name === "gemini");
  if (g) g.enabled = (env, media) => !!env.GEMINI_API_KEY && !!(media && media.length);
})();

const GM_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  const hasMedia = !!(media && media.length);
  const first = messages[0] && messages[0].content;
  const last = messages[messages.length - 1];
  const lastText = String((last && last.content) || "");

  // Halaman AI Chat: Gemini 3.5 Flash-Lite
  if (!hasMedia && lastText.indexOf(GM_NGOBROL_MARK) === 0) {
    const cut = lastText.indexOf("Pesan:");
    const clean = (cut >= 0 ? lastText.slice(cut + 6) : lastText.slice(GM_NGOBROL_MARK.length)).trim();
    const hist = messages.slice(1, -1);
    const msgs = [{ role: "system", content: GM_NGOBROL_PROMPT }, ...hist, { role: "user", content: clean }];
    const key = env.GEMINI_API_KEY_2 || env.GEMINI_API_KEY;
    const out = await gmTry("ngobrol", key, env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite", msgs, [], env);
    if (out) return { reply: out, provider: "gemini-ngobrol" };
    const fb = [
      messages[0],
      ...hist,
      {
        role: "user",
        content: "(Jawab dengan gaya ngobrol santai, singkat, hangat, seperti teman.) " + clean,
      },
    ];
    return askAIBase(env, fb, []);
  }

  // Pesan suara: Gemini 3.8 Flash dulu
  if (!hasMedia && typeof VOICE_PROMPT !== "undefined" && first === VOICE_PROMPT) {
    const out = await gmTry(
      "suara",
      env.GEMINI_API_KEY,
      env.GEMINI_VOICE_MODEL || "gemini-3.8-flash",
      messages,
      [],
      env,
    );
    if (out) return { reply: out, provider: "gemini-suara" };
    return askAIBase(env, messages, media);
  }

  return GM_ASK0(env, messages, media);
};

// Penyelamat terakhir: saat semua AI utama dan cadangan gagal, Gemini 3.8 Flash menjawab
const GM_BACKUP0 = askBackup;
// @ts-ignore
askBackup = async function (env, messages, media, errors) {
  try {
    return await GM_BACKUP0(env, messages, media, errors);
  } catch (e0) {
    const out = await gmTry(
      "terakhir",
      env.GEMINI_API_KEY,
      env.GEMINI_VOICE_MODEL || "gemini-3.8-flash",
      messages,
      media || [],
      env,
    );
    if (out) {
      console.log("gemini-penyelamat-dipakai");
      return { reply: out, provider: "gemini-terakhir" };
    }
    throw e0;
  }
};
