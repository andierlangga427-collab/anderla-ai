// TIDAK DIPAKAI (arsip): Perapian beranda lama
{
  const SEEN = new WeakSet();
  const sha64 = async (t) => {
    const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    let s = "";
    new Uint8Array(d).forEach((x) => (s += String.fromCharCode(x)));
    return btoa(s);
  };
  const addHash = (csp, dir, h) => {
    const parts = csp
      .split(";")
      .map((x) => x.trim())
      .filter(Boolean);
    let done = false;
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].split(" ")[0] === dir) {
        if (parts[i].indexOf("'unsafe-inline'") < 0 && parts[i].indexOf("'sha256-" + h + "'") < 0)
          parts[i] += " 'sha256-" + h + "'";
        done = true;
      }
    }
    if (!done) {
      const d = parts.findIndex((x) => x.split(" ")[0] === "default-src");
      if (d >= 0 && parts[d].indexOf("'unsafe-inline'") < 0)
        parts.push(dir + " " + parts[d].split(" ").slice(1).join(" ") + " 'sha256-" + h + "'");
    }
    return parts.join("; ");
  };
  const rep = (s, a, b) => (s.indexOf(a) >= 0 ? s.split(a).join(b) : s);
  const cut = (s, startMark, endMark, repl) => {
    const i = s.indexOf(startMark);
    if (i < 0) return s;
    const j = s.indexOf(endMark, i);
    if (j < 0) return s;
    return s.slice(0, i) + repl + s.slice(j + endMark.length);
  };
  const IC = (p) => '<svg viewBox="0 0 24 24">' + p + "</svg>";
  const CARDS =
    '<div class="cards">' +
    '<div class="card rv">' +
    IC('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>') +
    "<h3>Tanya jawab dan belajar</h3><p>Materi, soal, tulisan, dan kode, dijawab dalam bahasa Indonesia.</p></div>" +
    '<div class="card rv">' +
    IC('<path d="M4 8v8M8 5v14M12 9v6M16 6v12M20 10v4"/>') +
    "<h3>Mode Ngobrol</h3><p>Ngobrol dengan suara bersama maskot yang ekspresif.</p></div>" +
    '<div class="card rv">' +
    IC('<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z"/>') +
    "<h3>Chat dengan teman</h3><p>Kirim pesan, foto, dan pesan suara ke teman di Anderla.</p></div>" +
    '<div class="card rv">' +
    IC(
      '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    ) +
    "<h3>Panggilan suara</h3><p>Telepon teman langsung dari aplikasi.</p></div>" +
    '<div class="card rv">' +
    IC('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3z"/>') +
    "<h3>Video call</h3><p>Tatap muka lewat video, bisa balik kamera.</p></div>" +
    '<div class="card rv">' +
    IC('<path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/>') +
    "<h3>Anderla Member</h3><p>Sumbang pengetahuan, ditinjau dulu sebelum dipakai.</p></div>" +
    "</div>";
  const CLIENT = `<style>
#hc111{display:none!important}
.ib112 a:nth-child(n+2){display:none!important}
</style><script>
(function(){
if(window.__lp113)return;window.__lp113=1;
var n=0;
function fix(){
var e=document.querySelector("section.end"),f=document.querySelector("footer"),k=document.getElementById("kp111");
if(!e||!f||!k)return false;
if(e.nextElementSibling===f)return true;
f.parentNode.insertBefore(e,f);return true}
(function t(){if(fix())return;if(++n<40)setTimeout(t,300)})();
})();
</script>`;
  const self = async (request, env, url) => {
    try {
      if (
        request.method !== "GET" ||
        (url.pathname !== "/" && url.pathname !== "") ||
        url.searchParams.get("app") === "1"
      )
        return null;
      if (SEEN.has(request) || typeof route !== "function") return null;
      SEEN.add(request);
      let res = null;
      for (const h of HOOKS) {
        if (h === self) continue;
        const r = await h(request, env, url);
        if (r) {
          res = r;
          break;
        }
      }
      if (!res) res = await route(request, env, url);
      if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0)
        return res;
      let html = await res.text();
      const hd = new Headers(res.headers);
      hd.delete("content-length");
      if (html.indexOf('id="beranda"') < 0 || html.indexOf("__lp113") >= 0)
        return new Response(html, { status: res.status, headers: hd });
      // teks ringkas
      html = rep(
        html,
        "Teman bertanya yang paham bahasamu. Belajar, menulis, ngoding, sampai ngobrol lewat suara, semuanya dalam satu tempat.",
        "Belajar, ngobrol, telepon, dan video call, semuanya dalam satu aplikasi berbahasa Indonesia.",
      );
      html = cut(
        html,
        '<p class="lead rv">Anderla AI dibuat supaya',
        "</p>",
        '<p class="lead rv">Tanya apa saja dalam bahasa Indonesia. Tulis atau ucapkan, jawabannya jelas.</p>',
      );
      html = cut(
        html,
        '<p class="lead rv">Anderla AI bukan cuma buat bertanya.',
        "</p>",
        '<p class="lead rv">Lagi bosan atau butuh teman cerita? Ketik atau ucapkan saja.</p>',
      );
      html = rep(html, "<li>Bisa dipakai kapan saja, tanpa antre dan tanpa dihakimi.</li>\n", "");
      html = rep(
        html,
        "Anderla AI adalah teman ngobrol, bukan pengganti psikolog atau tenaga profesional. Kalau kamu sedang sangat berat, ceritakan juga ke orang terdekat atau tenaga profesional.",
        "Anderla AI teman ngobrol, bukan pengganti psikolog atau tenaga profesional.",
      );
      html = cut(html, '<div class="cards">', "</div>\n</div></section>", CARDS + "\n</div></section>");
      html = cut(
        html,
        '<p class="lead rv">Dia asisten serba bisa',
        "</p>",
        '<p class="lead rv">Wajahnya berubah mengikuti suasana obrolan.</p>',
      );
      html = rep(
        html,
        "<li>Menjawab pertanyaan dan menjelaskan pelajaran dengan bahasa yang mudah.</li>\n",
        "",
      );
      html = rep(html, "<li>Membantu menulis, merangkum, dan membuat kode.</li>\n", "");
      html = rep(html, "<li>Berekspresi: senang, mikir, kaget, atau sedih sesuai obrolan.</li>\n", "");
      html = rep(
        html,
        "Mulai gratis, naik paket kalau kamu butuh lebih banyak percakapan setiap hari.",
        "Mulai gratis, naik paket kalau butuh lebih banyak.",
      );
      html = rep(
        html,
        "Harga per bulan. Pembayaran dan aktivasi paket dilakukan di dalam aplikasi, setelah kamu masuk.",
        "Harga per bulan. Bayar dan aktifkan di dalam aplikasi.",
      );
      html = rep(
        html,
        "Satu visi, satu tim, satu masa depan. Bergabunglah menjadi bagian dari komunitas Anderla.",
        "Satu visi, satu tim, satu masa depan.",
      );
      html = rep(html, "Masuk dan mulai bertanya sekarang.", "Masuk dan mulai sekarang.");
      html = rep(
        html,
        "Asisten AI berbahasa Indonesia untuk belajar, bertanya, dan ngobrol.",
        "Asisten AI berbahasa Indonesia untuk belajar, ngobrol, dan telepon.",
      );
      const i = html.toLowerCase().lastIndexOf("</body>");
      const out = i >= 0 ? html.slice(0, i) + CLIENT + html.slice(i) : html + CLIENT;
      let csp = hd.get("content-security-policy");
      if (csp) {
        csp = addHash(csp, "script-src", await sha64(CLIENT.split("<script>")[1].split("</script>")[0]));
        csp = addHash(csp, "style-src", await sha64(CLIENT.split("<style>")[1].split("</style>")[0]));
        hd.set("content-security-policy", csp);
      }
      return new Response(out, { status: res.status, headers: hd });
    } catch (e) {
      return null;
    }
  };
  HOOKS.unshift(self);
}
