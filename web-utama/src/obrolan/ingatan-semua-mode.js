// Ingatan dari semua mode
// Penyebab: pesan dari tombol maskot/AI Chat membawa teks tambahan (aturan karakter, "Mode Ngobrol", jenjang belajar)
// sehingga pembaca ingatan menganggap pesan terlalu panjang atau tidak cocok. Di sini teks tambahan dibuang dulu.
// Juga menambah: "aku alergi ...", "aku vegetarian/vegan". Tidak mengubah login, kuota, atau data lain.
function mmBersih(text) {
  let s = String(text || "");
  const a = s.indexOf("[Aturan karakter");
  if (a >= 0) s = s.slice(0, a);
  for (let n = 0; n < 2; n++) {
    s = s.trim().replace(/^\(Jenjang pengguna:[^)]*\)\s*/, "");
    const p = s.indexOf("Pesan: ");
    if (p >= 0 && p < 80 && s.indexOf("Mode Ngobrol") >= 0 && s.indexOf("Mode Ngobrol") < p)
      s = s.slice(p + 7);
  }
  return s.trim();
}
const MM_FACTS80 = mmFacts;
// @ts-ignore
mmFacts = function (text) {
  const c = mmBersih(text);
  const out = MM_FACTS80(c);
  try {
    const t = c.toLowerCase().replace(/\s+/g, " ");
    if (t && t.length <= 160 && !MM_SENS.test(t) && !out.some((f) => f.k.indexOf("i:") === 0)) {
      const m = /\b(?:aku|saya|gue|gw)\s+(?:punya\s+)?(alergi|vegetarian|vegan)\b\s*([^.,!?\n]{0,40})/.exec(
        t,
      );
      if (m) {
        const x = mmCut(m[2]);
        if (m[1] === "alergi" && x.length >= 2)
          out.push({ k: "a:" + mmHash(x), teks: "Pengguna alergi " + x });
        else if (m[1] !== "alergi") out.push({ k: "diet:" + m[1], teks: "Pengguna seorang " + m[1] });
      }
    }
  } catch (e) {}
  return out;
};
const MM_CMD80 = mmCmd;
// @ts-ignore
mmCmd = function (t) {
  return MM_CMD80(mmBersih(t));
};
