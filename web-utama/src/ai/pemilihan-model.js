// Memilih model ringan atau berat
// Saklar: Variable ROUTER = off  (mematikan perutean, kembali ke perilaku sebelumnya)
const RT_KATA = [
  "hitung",
  "berapa",
  "rumus",
  "soal",
  "persamaan",
  "turunan",
  "integral",
  "akar",
  "pangkat",
  "kuadrat",
  "faktor",
  "matematika",
  "fisika",
  "kimia",
  "biologi",
  "sejarah",
  "ekonomi",
  "ajari",
  "ajarin",
  "belajar",
  "tugas",
  "esai",
  "kode",
  "program",
  "terjemah",
  "translate",
  "jelaskan",
  "jelasin",
  "kenapa",
  "mengapa",
  "bagaimana",
  "gimana",
  "cara",
  "buktikan",
  "selesaikan",
  "luas",
  "keliling",
  "volume",
  "persen",
  "pecahan",
];
function rtBerat(q) {
  const t = String(q || "").toLowerCase();
  if (t.length > 140) return true;
  if (/[0-9]/.test(t)) return true;
  if (/[+*/^=<>]/.test(t)) return true;
  for (const k of RT_KATA) if (t.indexOf(k) >= 0) return true;
  return false;
}
function rtPertanyaan(text) {
  const s = String(text || "");
  const cut = s.indexOf("[Aturan papan tulis");
  return (cut >= 0 ? s.slice(0, cut) : s).trim();
}

const RT_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  const hasMedia = !!(media && media.length);
  const first = messages[0] && messages[0].content;
  const isVoice = typeof VOICE_PROMPT !== "undefined" && first === VOICE_PROMPT;
  if (hasMedia || !isVoice || String(env.ROUTER || "") === "off") return RT_ASK0(env, messages, media);
  const last = messages[messages.length - 1];
  const q = rtPertanyaan(last && last.content);
  if (rtBerat(q)) return RT_ASK0(env, messages, media);
  try {
    const out = await askAIBase(env, messages, []);
    if (out && out.reply) {
      console.log("router-ringan", out.provider);
      return out;
    }
  } catch (e) {
    console.log("router-ringan-gagal", String((e && e.message) || "").slice(0, 120));
  }
  return RT_ASK0(env, messages, media);
};
