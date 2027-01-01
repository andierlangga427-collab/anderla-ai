// Jeda saat Gemini kena limit
// Sebelumnya sekali kena limit Gemini dimatikan 10 menit penuh, padahal limit per menit pulih dalam 1 menit.
const GM_HIT = {};
// @ts-ignore
gmMark = function (slot, e) {
  const msg = String((e && e.message) || "");
  const now = Date.now();
  if (/^429/.test(msg)) {
    const h = GM_HIT[slot] || { n: 0, t: 0 };
    const n = now - h.t > 30 * 60 * 1000 ? 1 : h.n + 1;
    GM_HIT[slot] = { n, t: now };
    const wait = n <= 1 ? 75 * 1000 : n === 2 ? 10 * 60 * 1000 : 60 * 60 * 1000;
    GM_COOL[slot] = now + wait;
  } else if (/^(400|401|403|404)/.test(msg)) {
    GM_COOL[slot] = now + 60 * 60 * 1000;
  }
};
