// Pengaman percakapan krisis
// Kalau pesan terakhir pengguna mengarah ke menyakiti diri, Anderla menjawab dengan pesan hangat tetap
// yang berisi bantuan nyata, tanpa memanggil model. Hanya jumlah harian yang dicatat (tanpa isi pesan).
// Saklar: Variable SAFETY = off  (mematikan fitur ini)
const SF_PATTERNS = [
  /\b(bunuh diri|bundir|suicide|suisid|gantung diri)\b/,
  /\b(mau|ingin|pengen|pengin|pingin|mending|lebih baik|lebih baek|rasanya)\b.{0,15}\b(mati|meninggal|lenyap|menghilang selamanya)\b/,
  /\b(akhiri|mengakhiri|akhirin|ngakhirin|habisi|menghabisi)\b.{0,6}\b(hidup|nyawa)/,
  /\b(gak|ga|nggak|tidak|tak|males|capek)\b.{0,10}\b(mau|ingin|pengen|sanggup|kuat)\b.{0,8}\bhidup\b/,
  /\b(sakiti|nyakiti|menyakiti|lukai|melukai|ngelukain|nyayat|menyayat|nyilet|silet)\b.{0,12}\b(diri|tangan|lengan|badan|nadi)/,
  /\bself ?harm\b/,
  /\b(overdosis|minum obat banyak)\b/,
  /\bloncat dari\b.{0,10}\b(gedung|jembatan|atap|lantai)\b/,
];
function sfKrisis(text) {
  let t = String(text || "")
    .toLowerCase()
    .slice(0, 700);
  t = t.replace(/mati (lampu|listrik|gaya|rasa|suri|sinyal|kutu|mesin|baterai|batre|total|total)/g, "x");
  t = t.replace(/(.)\1{2,}/g, "$1");
  for (const re of SF_PATTERNS) if (re.test(t)) return true;
  return false;
}
const SF_REPLY =
  "Aku dengar kamu, dan aku senang kamu mau cerita. Kedengarannya beban yang kamu bawa lagi berat banget. " +
  "Kamu nggak harus menghadapinya sendirian. 🤍\n\n" +
  "Kalau kamu sedang dalam bahaya atau ingin menyakiti dirimu sekarang, tolong hubungi 112 (darurat) " +
  "atau Healing119.id dari Kemenkes: telepon 119 lalu tekan ekstensi 8. " +
  "Kalau bisa, kabari juga orang yang kamu percaya (keluarga, sahabat, atau guru) dan jangan sendirian dulu.\n\n" +
  "Aku tetap di sini dan mau mendengarkan. Apa yang paling berat buat kamu belakangan ini?";

const SF_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  try {
    if (String(env.SAFETY || "") !== "off") {
      const last = messages && messages[messages.length - 1];
      const raw = last && typeof last.content === "string" ? last.content : "";
      const q = typeof rtPertanyaan === "function" ? rtPertanyaan(raw) : raw;
      if (sfKrisis(q)) {
        try {
          const day = typeof todayWITA === "function" ? todayWITA() : new Date().toISOString().slice(0, 10);
          const key = "krisis:" + day;
          const n = parseInt((await env.LIMITS.get(key)) || "0", 10) + 1;
          await env.LIMITS.put(key, String(n), { expirationTtl: 7776000 });
        } catch (e) {}
        return { reply: SF_REPLY, provider: "pengaman" };
      }
    }
  } catch (e) {}
  return SF_ASK0(env, messages, media);
};

ADDON.push(`<style id="perf61">
.m.a,#drawer,.capin,.card,.chip{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#drawer{background:rgba(8,10,24,.97)!important}
[data-theme="light"] #drawer{background:rgba(244,246,252,.98)!important}
#bg{will-change:auto}
</style><script>
(function(){
if(window.__perf61)return;window.__perf61=1;
var raf=window.requestAnimationFrame.bind(window);
var gap=90;
window.requestAnimationFrame=function(cb){
if(cb&&cb.name==="frame"){
return setTimeout(function(){raf(cb)},gap);
}
return raf(cb);
};
})();
</script>`);
