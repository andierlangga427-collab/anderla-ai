// Kartu fitur di beranda
// Teks dan kartu lama tidak diubah. Ditambah 3 kartu: Chat, Panggilan suara, Video call.
for (let k = HOOKS.length - 1; k >= 0; k--) {
  try {
    if (String(HOOKS[k]).indexOf('id="beranda"') >= 0) HOOKS.splice(k, 1);
  } catch (e) {}
}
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
  const IC = (p) => '<svg viewBox="0 0 24 24">' + p + "</svg>";
  const EXTRA =
    '<div class="card rv">' +
    IC('<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z"/>') +
    "<h3>Chat dengan teman</h3><p>Kirim pesan, foto, dan pesan suara ke teman di Anderla.</p></div>" +
    '<div class="card rv">' +
    IC(
      '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    ) +
    "<h3>Panggilan suara</h3><p>Telepon teman langsung dari aplikasi.</p></div>" +
    '<div class="card rv">' +
    IC('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5 3z"/>') +
    "<h3>Video call</h3><p>Tatap muka lewat video, bisa balik kamera.</p></div>";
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
      {
        const c0 = html.indexOf('<div class="cards">');
        if (c0 >= 0 && html.indexOf("Chat dengan teman") < 0) {
          const c1 = html.indexOf("</div>\n</div></section>", c0);
          if (c1 >= 0) html = html.slice(0, c1) + EXTRA + html.slice(c1);
        }
      }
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
