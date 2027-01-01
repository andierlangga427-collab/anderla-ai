// Tombol biru, latar polos, tautan pendiri
if (!globalThis.__x154) {
globalThis.__x154 = true;
const SEEN154 = new WeakSet();
const POLOS154 = [
  ['":root{--galg:"+svg(false)+";--galt:"+svg(true)+"}"', '":root{--galg:none;--galt:none}"'],
  ['"{--gal:var(--galt);--bg:#f5ecdf;--sf:#f1e6d4;--card:#fbf5ea;--card2:#efe3d0;--field:#efe3d0;--capbg:#fbf5ea;--ba:#fbf5ea;--dr:#f8f0e2;--gl:#fbf5ea;--code:#efe3d0;--hov:#eee1cc;--hdr:rgba(245,236,223,.92);--side:#f8f0e2;--line:rgba(86,54,30,.16);--ln:rgba(86,54,30,.18);--fg:#2b1d12;--tx:#2b1d12;--mu:#6b5644;--mut:#6b5644;--muted:#6b5644}"', '"{--gal:none}"'],
  ['if(tema()!=="light"){tm.textContent="";return}', 'if(true){tm.textContent="";return}'],
  ['linear-gradient(120deg,#1f6bff,#8b3bd6 52%,#ff2d55)', '#2563eb'],
  ['0 0 18px -4px rgba(31,107,255,.75),0 0 22px -6px rgba(255,45,85,.75)', 'none'],
  ['0 0 12px -5px #1f6bff,0 0 14px -7px #ff2d55', 'none'],
];
const polos154 = (t) => { for (const u of POLOS154) t = t.split(u[0]).join(u[1]); return t; };
const JS154 = `(function(){if(window.__g154)return;window.__g154=1;var s=document.createElement('style');s.id='g154';s.textContent='html[data-theme=dark][data-theme][data-theme],html[data-tema=dark][data-tema][data-tema]{--bg:#000000;--dr:#000000;--side:#000000;--hdr:rgba(0,0,0,.95);--gal:none}html[data-theme=light][data-theme][data-theme],html[data-tema=light][data-tema][data-tema]{--bg:#ffffff;--dr:#ffffff;--side:#ffffff;--hdr:rgba(255,255,255,.95);--gal:none}html[data-theme] #bg,html[data-tema] #bg,#sky,.neb{display:none!important}html[data-theme][data-theme][data-theme][data-theme] body,html[data-tema][data-tema][data-tema][data-tema] body,html[data-theme][data-theme][data-theme][data-theme] #drawer,html[data-tema][data-tema][data-tema][data-tema] #drawer,html[data-theme][data-theme][data-theme][data-theme] #upg,html[data-tema][data-tema][data-tema][data-tema] #upg,html[data-theme][data-theme][data-theme][data-theme] #bl114,html[data-tema][data-tema][data-tema][data-tema] #bl114,html[data-theme][data-theme][data-theme][data-theme] #ngb,html[data-tema][data-tema][data-tema][data-tema] #ngb,html[data-theme][data-theme][data-theme][data-theme] #ms83 #v83l,html[data-tema][data-tema][data-tema][data-tema] #ms83 #v83l,html[data-theme][data-theme][data-theme][data-theme] #ms83 #v83c,html[data-tema][data-tema][data-tema][data-tema] #ms83 #v83c,html[data-theme][data-theme][data-theme][data-theme] #ms83 #rw94,html[data-tema][data-tema][data-tema][data-tema] #ms83 #rw94,html[data-theme][data-theme][data-theme][data-theme] #ms83 #sw94,html[data-tema][data-tema][data-tema][data-tema] #ms83 #sw94,html[data-theme][data-theme][data-theme][data-theme] #prf,html[data-tema][data-tema][data-tema][data-tema] #prf,html[data-theme][data-theme][data-theme][data-theme] #pd123,html[data-tema][data-tema][data-tema][data-tema] #pd123,html[data-theme][data-theme][data-theme][data-theme] #bj,html[data-tema][data-tema][data-tema][data-tema] #bj,html[data-theme][data-theme][data-theme][data-theme] .end,html[data-tema][data-tema][data-tema][data-tema] .end{background-image:none!important;background-color:var(--bg)!important}html[data-theme][data-theme][data-theme][data-theme] .hero2.top::before,html[data-tema][data-tema][data-tema][data-tema] .hero2.top::before,html[data-theme][data-theme][data-theme][data-theme] .hero::before,html[data-tema][data-tema][data-tema][data-tema] .hero::before,html[data-theme][data-theme][data-theme][data-theme] body::before,html[data-tema][data-tema][data-tema][data-tema] body::before,html[data-theme][data-theme][data-theme][data-theme] body::after,html[data-tema][data-tema][data-tema][data-tema] body::after,html[data-theme][data-theme][data-theme][data-theme] #drawer::before,html[data-tema][data-tema][data-tema][data-tema] #drawer::before{background:none!important}';function p(){document.body.appendChild(s)}p();setTimeout(p,1500);setTimeout(p,4000)})();`;
const SOSMED154 = '<a class="f" href="/tentang">Lihat profil dan portofolio pendiri</a>'
  + '<a class="f" href="https://www.tiktok.com/@anderla_0" target="_blank" rel="noopener">TikTok: anderla_0</a>'
  + '<a class="f" href="https://www.instagram.com/anderla_angga" target="_blank" rel="noopener">Instagram: anderla_angga</a>';
const self154 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN154.has(request) || typeof route !== "function") return null;
  SEEN154.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self154) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = polos154(await res.text());
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  const f = html.lastIndexOf("<footer");
  if (f >= 0 && html.indexOf('href="#fitur"', f) >= 0) {
    const masuk = '<a class="f" href="/?app=1">Masuk</a>';
    const kaki = html.slice(f);
    if (kaki.indexOf(masuk) >= 0 && kaki.indexOf("anderla_0") < 0) {
      html = html.slice(0, f) + kaki.replace(masuk, masuk + SOSMED154);
      html = html.replace(/<div class="fnd[^"]*">[^]*?href="\/tentang">[^<]*<\/a><\/div>\s*<\/div>/, "");
    }
  }
  const i = html.lastIndexOf("</body>");
  if (i >= 0 && html.indexOf("__g154") < 0) html = html.slice(0, i) + "<script>" + JS154 + "</scr" + "ipt>" + html.slice(i);
  return new Response(html, { status: 200, headers: hd });
};
const k154 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k154 >= 0) HOOKS.splice(k154 + 1, 0, self154);
else HOOKS.unshift(self154);
}
