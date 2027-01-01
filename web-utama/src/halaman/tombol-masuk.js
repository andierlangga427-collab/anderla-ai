// Tombol di atas form masuk
const LP112 = `<style>
.ib112{display:flex;flex-direction:column;gap:10px;margin:0 0 12px 0;width:100%}
.ib112 a{display:flex;align-items:center;gap:12px;justify-content:center;min-height:54px;padding:0 20px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;font-weight:600;font-size:17px;text-decoration:none;font-family:inherit}
.ib112 a:hover{background:rgba(255,255,255,.14)}
.ib112 svg{width:24px;height:24px;flex:none}
</style><script>
(function(){
if(window.__ib112)return;window.__ib112=1;
var HELP="https://support.anderla-help.my.id";
var ICON={
dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>',
help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/></svg>',
star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>'};
var ITEMS=[["Install Aplikasi","/pasang","dl",0],["Pusat Bantuan",HELP,"help",1],["Beri Rating",HELP+"/rating","star",1]];
function norm(t){t=String(t||"").split(String.fromCharCode(10)).join(" ").split(String.fromCharCode(9)).join(" ");while(t.indexOf("  ")>=0)t=t.split("  ").join(" ");return t.trim()}
function group(){var g=document.createElement("div");g.id="ib112";g.className="ib112";
for(var i=0;i<ITEMS.length;i++){var a=document.createElement("a");a.href=ITEMS[i][1];if(ITEMS[i][3]){a.target="_blank";a.rel="noopener"}
a.innerHTML=ICON[ITEMS[i][2]]+"<span></span>";a.lastChild.textContent=ITEMS[i][0];g.appendChild(a)}return g}
function scan(){var els=document.querySelectorAll("a,button");
for(var i=0;i<els.length;i++){var e=els[i];if(e.getAttribute("data-i112"))continue;
var t=norm(e.textContent);
if(t.indexOf("Masuk ke Anderla AI")!==0||t.length>40)continue;
e.setAttribute("data-i112","1");var g=group();g.removeAttribute("id");e.parentNode.insertBefore(g,e)}}
var tm=null;function later(){if(tm)return;tm=setTimeout(function(){tm=null;try{scan()}catch(x){}},150)}
function init(){scan();try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(x){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
</script>`;
// Dalam aplikasi: sembunyikan tombol "Install Aplikasi" (pindah ke halaman depan)
ADDON.push(`<script>
(function(){
if(window.__hi112)return;window.__hi112=1;
function norm(t){t=String(t||"").split(String.fromCharCode(10)).join(" ").split(String.fromCharCode(9)).join(" ");while(t.indexOf("  ")>=0)t=t.split("  ").join(" ");return t.trim()}
function hide(){var els=document.querySelectorAll("button,a,div,li,span");
for(var i=0;i<els.length;i++){var e=els[i];if(e.getAttribute("data-hi112"))continue;
if(e.children.length>3)continue;
var t=norm(e.textContent);
if(t==="Install Aplikasi"){var h=e;while(h.parentNode&&h.parentNode.children.length===1&&h.parentNode!==document.body)h=h.parentNode;h.setAttribute("data-hi112","1");h.style.display="none"}}}
var tm=null;function later(){if(tm)return;tm=setTimeout(function(){tm=null;try{hide()}catch(x){}},200)}
function init(){hide();try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(x){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
</script>`);
// Halaman depan publik tidak memakai ADDON, jadi disisipkan langsung ke HTML-nya.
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
        if (parts[i].indexOf("'unsafe-inline'") < 0) parts[i] += " 'sha256-" + h + "'";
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
  const self112 = async (request, env, url) => {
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
        if (h === self112) continue;
        const r = await h(request, env, url);
        if (r) {
          res = r;
          break;
        }
      }
      if (!res) res = await route(request, env, url);
      if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0)
        return res;
      const html = await res.text();
      const hd = new Headers(res.headers);
      hd.delete("content-length");
      if (html.indexOf("__ib112") >= 0) return new Response(html, { status: res.status, headers: hd });
      const i = html.toLowerCase().lastIndexOf("</body>");
      const out = i >= 0 ? html.slice(0, i) + LP112 + html.slice(i) : html + LP112;
      let csp = hd.get("content-security-policy");
      if (csp) {
        const sc = LP112.split("<script>")[1].split("</script>")[0];
        const st = LP112.split("<style>")[1].split("</style>")[0];
        csp = addHash(csp, "script-src", await sha64(sc));
        csp = addHash(csp, "style-src", await sha64(st));
        hd.set("content-security-policy", csp);
      }
      return new Response(out, { status: res.status, headers: hd });
    } catch (e) {
      return null;
    }
  };
  HOOKS.unshift(self112);
}
