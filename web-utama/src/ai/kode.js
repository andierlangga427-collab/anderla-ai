// AI untuk bantuan kode
function codeMode(messages, media) {
  if (media && media.length) return false;
  const last = messages[messages.length - 1];
  return !!last && /^Kamu sedang dalam Mode Kode/i.test(String(last.content || ""));
}

const CODE_CHAIN = [
  {
    name: "zai",
    enabled: (env) => !!env.ZAI_API_KEY,
    run: (env, m) =>
      openAICompatible(
        "https://api.z.ai/api/paas/v4/chat/completions",
        env.ZAI_API_KEY,
        env.ZAI_CODE_MODEL || "glm-4.7-flash",
        m,
      ),
  },
  {
    name: "aihubmix",
    enabled: (env) => !!env.AIHUBMIX_API_KEY,
    run: (env, m) =>
      openAICompatible(
        "https://aihubmix.com/v1/chat/completions",
        env.AIHUBMIX_API_KEY,
        env.AIHUBMIX_CODE_MODEL || "coding-glm-5.3-flash-free",
        m,
      ),
  },
  {
    name: "cf-kode",
    enabled: (env) => !!env.AI,
    run: async (env, m) => {
      const out = await env.AI.run(env.CF_CODE_MODEL || "@cf/qwen/qwen2.5-coder-32b-instruct", {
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
];

async function askCode(env, messages, media) {
  const ms = parseInt(env.CODE_MS || "40000", 10);
  for (const p of CODE_CHAIN) {
    if (!p.enabled(env)) continue;
    try {
      const reply = await ensLimit(p.run(env, messages), ms);
      if (typeof reply === "string" && reply.trim()) return { reply, provider: p.name };
    } catch (e) {
      console.log("kode-gagal", p.name, String(e && e.message).slice(0, 120));
    }
  }
  return askAIBase(env, messages, media);
}
