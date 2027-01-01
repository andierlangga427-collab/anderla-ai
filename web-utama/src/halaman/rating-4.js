// Rating di halaman depan
HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/bantuan-rating" || request.method !== "GET") return null;
  const base = String(env.BANTUAN_URL || "https://support.anderla-help.my.id").replace(/\/+$/, "");
  let out = { avg: 0, count: 0, reviews: [], cs: { wa: "" }, url: base };
  try {
    const r = await fetch(base + "/api/rating", { cf: { cacheTtl: 60, cacheEverything: true } });
    if (r.ok) out = await r.json();
  } catch (e) {}
  return new Response(JSON.stringify(out), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" },
  });
});
const KP111 = `<style>
#kp111{max-width:900px;margin:40px auto;padding:0 16px;color:inherit;font-family:inherit}
#kp111 .k{border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:18px;margin:16px 0;background:rgba(255,255,255,.04)}
#kp111 h2{margin:0 0 8px;font-size:22px}
#kp111 .st{color:#ffc83d;font-size:22px;letter-spacing:2px}
#kp111 .rv{border-top:1px solid rgba(255,255,255,.12);padding:10px 0;font-size:15px}
#kp111 .rv small{opacity:.7}
#kp111 a.b{display:inline-block;margin:8px 8px 0 0;padding:11px 16px;border-radius:12px;background:#fff;color:#05060d;font-weight:700;text-decoration:none}
#kp111 a.b.w{background:#25d366;color:#04210f}
#hc111{max-width:900px;margin:28px auto;padding:20px;border:1px solid rgba(160,140,255,.45);border-radius:20px;background:linear-gradient(135deg,rgba(80,60,180,.35),rgba(20,16,50,.6));color:inherit;font-family:inherit}
#hc111 h2{margin:0 0 6px;font-size:22px}
#hc111 a.b{display:inline-block;margin:10px 8px 0 0;padding:11px 16px;border-radius:12px;background:#fff;color:#05060d;font-weight:700;text-decoration:none}
#hc111 a.b.o{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.35)}
#kp111 a.b.o{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.3)}
</style><script>
(function(){
if(window.__kp111)return;window.__kp111=1;
var p=location.pathname;
if(p!=="/"&&p!=="")return;
if(location.search.indexOf("app=1")>=0)return;
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function stars(n){var s="";for(var i=1;i<=5;i++)s+=(i<=Math.round(n)?String.fromCharCode(9733):String.fromCharCode(9734));return s}
function build(d){
var base=d.url||"https://support.anderla-help.my.id";
var w=mk("section");w.id="kp111";
var a=mk("div","k");a.appendChild(mk("h2","",d.count?"Kata Pengguna":"Jadilah yang pertama memberi rating"));
if(d.count){var s=mk("div","st",stars(d.avg));a.appendChild(s);a.appendChild(mk("div","",d.avg+" dari 5 ("+d.count+" penilaian)"))}
var rs=d.reviews||[];for(var i=0;i<rs.length&&i<3;i++){var r=mk("div","rv");r.appendChild(mk("div","st",stars(rs[i].rating)));r.appendChild(mk("div","",String(rs[i].body||"")));r.appendChild(mk("small","","- "+String(rs[i].name||"Pengguna")));a.appendChild(r)}
var b=mk("a","b","Beri rating");b.href=base+"/?jenis=rating";b.target="_blank";b.rel="noopener";a.appendChild(b);w.appendChild(a);
var c=mk("div","k");c.appendChild(mk("h2","","Hubungi Customer Service"));c.appendChild(mk("div","","Ada kendala atau ide? Kami siap membantu."));
if(d.cs&&d.cs.wa){var x=mk("a","b w","Chat WhatsApp");x.href="https://wa.me/"+String(d.cs.wa).replace(/[^0-9]/g,"");x.target="_blank";x.rel="noopener";c.appendChild(x)}
var l1=mk("a","b o","Laporkan masalah");l1.href=base+"/?jenis=laporan";l1.target="_blank";l1.rel="noopener";c.appendChild(l1);
var l2=mk("a","b o","Beri saran");l2.href=base+"/?jenis=saran";l2.target="_blank";l2.rel="noopener";c.appendChild(l2);
w.appendChild(c);return w}
function helpCard(base){var h=mk("section");h.id="hc111";h.appendChild(mk("h2","","Butuh bantuan?"));h.appendChild(mk("div","","Laporkan masalah, beri saran, atau beri rating lewat Pusat Bantuan Anderla AI."));
var a=mk("a","b","Buka Pusat Bantuan");a.href=base;a.target="_blank";a.rel="noopener";h.appendChild(a);
var a2=mk("a","b o","Laporkan masalah");a2.href=base+"/laporan";a2.target="_blank";a2.rel="noopener";h.appendChild(a2);
var a3=mk("a","b o","Beri rating");a3.href=base+"/rating";a3.target="_blank";a3.rel="noopener";h.appendChild(a3);return h}
function findFounder(){var as=document.querySelectorAll("a");for(var i=0;i<as.length;i++){if((as[i].textContent||"").indexOf("Lihat profil")>=0){var n=as[i];for(var k=0;k<6&&n.parentNode&&n.parentNode!==document.body;k++){if(n.parentNode.children.length>1&&n.offsetWidth>200&&n.offsetHeight>120)break;n=n.parentNode}return n}}return null}
function putHelp(base){if(document.getElementById("hc111"))return true;var f=findFounder();if(!f||!f.parentNode)return false;var h=helpCard(base);f.parentNode.insertBefore(h,f.nextSibling);return true}
function put(w){if(document.getElementById("kp111"))return true;var f=document.querySelector("footer");
if(f&&f.parentNode){f.parentNode.insertBefore(w,f);return true}
if(document.body){document.body.appendChild(w);return true}return false}
function go(d){var base=d.url||"https://support.anderla-help.my.id";var w=build(d),n=0;(function t(){putHelp(base);if(put(w))return;if(++n<20)setTimeout(t,300)})();var m=0;(function u(){if(putHelp(base))return;if(++m<20)setTimeout(u,300)})()}
function run(){fetch("/api/bantuan-rating").then(function(r){return r.json()}).then(go).catch(function(){go({avg:0,count:0,reviews:[],cs:{wa:""}})})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(run,400)});else setTimeout(run,400);
})();
</script>`;
ADDON.push(KP111);

// Halaman depan publik tidak memakai ADDON, jadi kartu disisipkan langsung ke HTML-nya.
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
      const html = await res.text();
      const hd = new Headers(res.headers);
      hd.delete("content-length");
      if (html.indexOf('id="kp111"') >= 0 || html.indexOf("__kp111") >= 0)
        return new Response(html, { status: res.status, headers: hd });
      const i = html.toLowerCase().lastIndexOf("</body>");
      const out = i >= 0 ? html.slice(0, i) + KP111 + html.slice(i) : html + KP111;
      let csp = hd.get("content-security-policy");
      if (csp) {
        const sc = KP111.split("<script>")[1].split("</script>")[0];
        const st = KP111.split("<style>")[1].split("</style>")[0];
        csp = addHash(csp, "script-src", await sha64(sc));
        csp = addHash(csp, "style-src", await sha64(st));
        hd.set("content-security-policy", csp);
      }
      return new Response(out, { status: res.status, headers: hd });
    } catch (e) {
      return null;
    }
  };
  HOOKS.unshift(self);
}
