// teks ke suara
const TTS_STYLE = "Ucapkan dengan hangat, ramah, jelas, dan natural dalam bahasa Indonesia.";

const TTS_STYLES = {
  anime:
    "Ucapkan seperti karakter gadis anime yang ceria, usil, dan playful: nada tinggi, ekspresif, tempo lincah, sesekali tertawa kecil, penuh semangat, dalam bahasa Indonesia.",
  anak: "Ucapkan seperti anak kecil yang riang dan menggemaskan: nada tinggi, polos, antusias, tempo agak cepat, dalam bahasa Indonesia.",
  imut: "Ucapkan seperti maskot kucing robot yang imut dan manja: nada tinggi, lembut, ceria, dalam bahasa Indonesia.",
};

function b64ToBytes(b) {
  const s = atob(b);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}

function wavWrap(pcm, rate) {
  const h = new ArrayBuffer(44);
  const v = new DataView(h);
  const w = (o, t) => {
    for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i));
  };
  w(0, "RIFF");
  v.setUint32(4, 36 + pcm.length, true);
  w(8, "WAVE");
  w(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, "data");
  v.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length);
  out.set(new Uint8Array(h), 0);
  out.set(pcm, 44);
  return out;
}

async function handleTTS(request, env) {
  if (request.method !== "POST") return json({ error: "Not found" }, 404);
  const uid = await getUserId(request, env);
  if (!uid) return json({ error: "Belum login" }, 401);
  if (!env.GEMINI_API_KEY) return json({ error: "Suara AI belum aktif" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "JSON tidak valid" }, 400);
  }
  const text = String(body.text || "")
    .trim()
    .slice(0, 1000);
  if (!text) return json({ error: "Teks kosong" }, 400);
  const voice = /^[A-Za-z]{3,20}$/.test(body.voice || "") ? body.voice : env.TTS_VOICE || "Kore";
  const limit = parseInt(env.TTS_LIMIT || "60", 10);
  const key = `t:${uid}:${todayWITA()}`;
  const used = parseInt((await env.LIMITS.get(key)) || "0", 10);
  if (used >= limit) return json({ error: "Batas suara AI hari ini tercapai" }, 429);
  const model = env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const bodies = [
    {
      contents: [
        {
          parts: [
            {
              text,
              speech_metadata: {
                style: Object.hasOwn(TTS_STYLES, body.style) ? TTS_STYLES[body.style] : TTS_STYLE,
              },
            },
          ],
        },
      ],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { voice } } },
    },
    {
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
      },
    },
  ];
  let lastErr = "";
  for (const b of bodies) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify(b),
    });
    if (!res.ok) {
      lastErr = res.status + " " + (await res.text()).slice(0, 200);
      if (res.status === 400 || res.status === 404) continue;
      break;
    }
    const data = await res.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const part = parts.find((p) => p.inlineData || p.inline_data);
    const inl = part && (part.inlineData || part.inline_data);
    if (!inl || !inl.data) {
      lastErr = "respon kosong";
      continue;
    }
    let bytes = b64ToBytes(inl.data);
    const isWav = bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70;
    if (!isWav) {
      const m = String(inl.mimeType || inl.mime_type || "").match(/rate=(\d+)/);
      bytes = wavWrap(bytes, m ? parseInt(m[1], 10) : 24000);
    }
    try {
      await env.LIMITS.put(key, String(used + 1), { expirationTtl: 172800 });
    } catch (e) {}
    return new Response(bytes, {
      headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store", ...CORS },
    });
  }
  return json({ error: "Suara AI gagal", detail: lastErr }, 502);
}
