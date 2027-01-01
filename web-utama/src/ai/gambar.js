// AI untuk membaca gambar
function visionMode(messages, media) {
  return !!(media && media.length) && media.every((m) => m.kind === "image") && messages.length > 0;
}

function visionMessages(messages, media) {
  const msgs = messages.slice();
  const last = msgs[msgs.length - 1];
  msgs[msgs.length - 1] = {
    role: "user",
    content: [
      { type: "text", text: String(last.content || "") },
      ...media.map((m) => ({
        type: "image_url",
        image_url: { url: "data:" + m.mime + ";base64," + m.data },
      })),
    ],
  };
  return msgs;
}

const VISION_CHAIN = [
  {
    name: "zai-visi",
    enabled: (env) => !!env.ZAI_API_KEY,
    run: (env, m) =>
      openAICompatible(
        "https://api.z.ai/api/paas/v4/chat/completions",
        env.ZAI_API_KEY,
        env.ZAI_VISION_MODEL || "glm-4.6v-flash",
        m,
      ),
  },
  {
    name: "cf-visi",
    enabled: (env) => !!env.AI,
    run: async (env, m) => {
      const out = await env.AI.run(env.CF_VISION_MODEL || "@cf/meta/llama-4-scout-17b-16e-instruct", {
        messages: m,
      });
      const text =
        out &&
        (out.response ||
          (out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content));
      if (!text) throw new Error("respon kosong");
      return text;
    },
  },
  {
    name: "aihubmix-visi",
    enabled: (env) => !!env.AIHUBMIX_API_KEY && !!env.AIHUBMIX_VISION_MODEL,
    run: (env, m) =>
      openAICompatible(
        "https://aihubmix.com/v1/chat/completions",
        env.AIHUBMIX_API_KEY,
        env.AIHUBMIX_VISION_MODEL,
        m,
      ),
  },
];

async function askVision(env, messages, media) {
  const ms = parseInt(env.VISION_MS || "40000", 10);
  const msgs = visionMessages(messages, media);
  for (const p of VISION_CHAIN) {
    if (!p.enabled(env)) continue;
    try {
      const reply = await ensLimit(p.run(env, msgs), ms);
      if (typeof reply === "string" && reply.trim()) return { reply, provider: p.name };
    } catch (e) {
      console.log("visi-gagal", p.name, String(e && e.message).slice(0, 120));
    }
  }
  return askAIBase(env, messages, media);
}
