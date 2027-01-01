// Cadangan bila semua AI utama gagal
const BACKUP_CHAIN = [
  {
    name: "siliconflow",
    enabled: (env) => !!env.SILICONFLOW_API_KEY && !!env.SILICONFLOW_MODEL,
    run: (env, m) =>
      openAICompatible(
        "https://api.siliconflow.com/v1/chat/completions",
        env.SILICONFLOW_API_KEY,
        env.SILICONFLOW_MODEL,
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
        env.AIHUBMIX_CHAT_MODEL || "gpt-5.5-free",
        m,
      ),
  },
];

async function askBackup(env, messages, media, errors) {
  const errs = Array.isArray(errors) ? errors.slice() : [];
  if (!(media && media.length)) {
    const ms = parseInt(env.BACKUP_MS || "30000", 10);
    for (const p of BACKUP_CHAIN) {
      if (!p.enabled(env)) continue;
      try {
        const reply = await ensLimit(p.run(env, messages), ms);
        if (typeof reply === "string" && reply.trim()) {
          console.log("cadangan-dipakai", p.name);
          return { reply, provider: "cadangan:" + p.name };
        }
      } catch (e) {
        const msg = p.name + ": " + String(e && e.message).slice(0, 200);
        errs.push(msg);
        console.log("cadangan-gagal", msg);
      }
    }
  }
  return askBackup(env, messages, media, errors);
}
