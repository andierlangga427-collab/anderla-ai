// Sensor banjir permintaan
// 1) Banjir: lebih dari 30 permintaan halaman/API dalam 10 detik dari satu IP dicatat sebagai "banjir" (muncul di admin, diblokir otomatis 24 jam). Lebih dari 60 -> ditolak 429.
//    Gambar, file statis, /api/err dan /api/health tidak dihitung.
const S93_R = new Map();
HOOKS.unshift(async (request, env, url) => {
  if (request.method === "OPTIONS") return null;
  const p = url.pathname;
  if (
    p.indexOf("/img/") === 0 ||
    p.indexOf("/sb/") === 0 ||
    p === "/sw.js" ||
    p === "/manifest.webmanifest" ||
    p === "/api/err" ||
    p === "/api/health" ||
    p === "/sitemap.xml"
  )
    return null;
  const ip = s82Ip(request);
  if (ip === "x") return null;
  const now = Date.now();
  let r = S93_R.get(ip);
  if (!r || now - r.t > 10000) {
    r = { t: now, n: 0, f: false };
    S93_R.set(ip, r);
    if (S93_R.size > 3000) S93_R.clear();
  }
  r.n++;
  if (r.n > 30) {
    if (!r.f) {
      r.f = true;
      await s82Log(env, request, "banjir", r.n + " permintaan/10 detik");
    }
    if (r.n > 60) return s82Resp(429, "Terlalu banyak permintaan. Coba lagi sebentar.");
  }
  return null;
});
// 2) Halaman ditandai bahasa Indonesia + "jangan diterjemahkan" (Google Translate di Chrome merusak halaman: error insertBefore).
// 3) Bila error SyntaxError/insertBefore terjadi, kirim detail (baris kode, apakah halaman diterjemahkan, jenis browser) ke log error admin sebagai "[diag]".
ADDON.unshift(`<script>
(function(){
try{var h=document.documentElement;h.setAttribute("lang","id");h.setAttribute("translate","no");
var m=document.createElement("meta");m.name="google";m.content="notranslate";document.head.appendChild(m);
var m2=document.createElement("meta");m2.httpEquiv="Content-Language";m2.content="id";document.head.appendChild(m2)}catch(e){}
var n=0;
window.addEventListener("error",function(ev){
try{
if(n>=2||!ev||(ev.target&&ev.target!==window))return;
var ms=String(ev.message||"");
if(!/SyntaxError|insertBefore|NotFoundError/.test(ms))return;
n++;
var ln=ev.lineno||0,co=ev.colno||0,h=document.documentElement;
var tr=(document.querySelector("font[style]")||/translated/.test(h.className))?"ya":"tidak";
fetch(location.href,{cache:"force-cache"}).then(function(r){return r.text()}).then(function(t){
var L=t.split(String.fromCharCode(10))[ln-1]||"";var a=Math.max(0,co-50);
var d="[diag] L"+ln+":"+co+" terjemah="+tr+" | "+L.slice(a,co+50)+" | "+navigator.userAgent.slice(0,60);
var b=JSON.stringify({m:d.slice(0,250),p:location.pathname});
if(navigator.sendBeacon)navigator.sendBeacon("/api/err",new Blob([b],{type:"application/json"}))}).catch(function(){})
}catch(e){}});
})();
</script>`);
