// Beberapa AI menjawab, satu memilih
const ENS_COOL = { openrouter: 0 };

const ENS_MISTRAL = {
  name: "mistral",
  enabled: (env) => !!env.MISTRAL_API_KEY,
  run: (env, messages) =>
    openAICompatible(
      "https://api.mistral.ai/v1/chat/completions",
      env.MISTRAL_API_KEY,
      env.MISTRAL_MODEL || "mistral-small-latest",
      messages,
    ),
};

function ensLimit(p, ms) {
  let t;
  const timeout = new Promise((_, rej) => {
    t = setTimeout(() => rej(new Error("waktu habis")), ms);
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(t));
}

function ensMarkLimit(name, e) {
  if (name === "openrouter" && /^429/.test(String(e && e.message)))
    ENS_COOL.openrouter = Date.now() + 10 * 60 * 1000;
}

function ensWanted(env, messages, media) {
  if (String(env.ENSEMBLE || "") === "off") return false;
  if (media && media.length) return false;
  if (!messages[0] || messages[0].content !== SYSTEM_PROMPT) return false;
  const last = messages[messages.length - 1];
  const q = String((last && last.content) || "");
  if (q.length < 25 || /^Kamu sedang dalam Mode/i.test(q)) return false;
  return true;
}

function ensPool(env) {
  const by = {};
  providers.forEach((p) => (by[p.name] = p));
  const list = [by.groq, ENS_MISTRAL, by.openrouter, by.cloudflare].filter(Boolean);
  return list.filter(
    (p) => p.enabled(env, []) && !(p.name === "openrouter" && Date.now() < ENS_COOL.openrouter),
  );
}

async function ensJudge(env, messages, cands) {
  const q = String(messages[messages.length - 1].content).slice(0, 3500);
  const L = "ABCD";
  let body = "Pertanyaan pengguna:\n" + q + "\n";
  cands.forEach((c, i) => {
    body += "\nJawaban " + L[i] + ":\n" + c.text.slice(0, 3000) + "\n";
  });
  const jm = [
    {
      role: "system",
      content:
        "Kamu hakim yang menilai beberapa jawaban AI. Pilih SATU jawaban yang paling akurat, jujur, relevan, dan jelas. Jawaban yang mengarang fakta, tidak menjawab pertanyaan, atau bertentangan dengan hasil pencarian web di pertanyaan harus kalah. Balas HANYA satu huruf pilihan (" +
        L.slice(0, cands.length).split("").join(", ") +
        "), tanpa penjelasan.",
    },
    { role: "user", content: body },
  ];
  const by = {};
  providers.forEach((p) => (by[p.name] = p));
  const order = [by.openrouter, by.groq, ENS_MISTRAL, by.cloudflare].filter(
    (p) => p && cands.some((c) => c.name === p.name),
  );
  for (const p of order) {
    if (!p.enabled(env, [])) continue;
    if (p.name === "openrouter" && Date.now() < ENS_COOL.openrouter) continue;
    try {
      const out = String(await ensLimit(p.run(env, jm, []), 10000));
      const m = out.match(/^\W*([A-D])\b/i) || out.match(/\b([A-D])\b/);
      if (m) {
        const i = L.indexOf(m[1].toUpperCase());
        if (i >= 0 && i < cands.length) return { index: i, judge: p.name };
      }
    } catch (e) {
      ensMarkLimit(p.name, e);
    }
  }
  return { index: 0, judge: null };
}

async function askAI(env, messages, media) {
  if (visionMode(messages, media)) return askVision(env, messages, media);
  if (codeMode(messages, media)) return askCode(env, messages, media);
  if (!ensWanted(env, messages, media)) return askAIBase(env, messages, media);
  const pool = ensPool(env);
  if (pool.length < 2) return askAIBase(env, messages, media);
  const ms = parseInt(env.ENSEMBLE_MS || "12000", 10);
  const settled = await Promise.allSettled(pool.map((p) => ensLimit(p.run(env, messages, []), ms)));
  console.log(
    "ens-hasil",
    settled
      .map(
        (r, i) =>
          pool[i].name +
          ":" +
          (r.status === "fulfilled" ? "ok" : String(r.reason && r.reason.message).slice(0, 80)),
      )
      .join(" | "),
  );
  const cands = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled" && typeof r.value === "string" && r.value.trim()) {
      cands.push({ name: pool[i].name, text: r.value });
    } else if (r.status === "rejected") {
      ensMarkLimit(pool[i].name, r.reason);
    }
  });
  if (cands.length === 0) return askAIBase(env, messages, media);
  if (cands.length === 1) return { reply: cands[0].text, provider: cands[0].name };
  const j = await ensJudge(env, messages, cands);
  const win = cands[j.index];
  console.log("ensemble", win.name, cands.length);
  return { reply: win.text, provider: "ensemble:" + win.name };
}
