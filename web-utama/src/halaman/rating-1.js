// Rating di halaman depan
HOOKS.push(async (request, env, url) => {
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
ADDON.push(`<style>
#kp111{max-width:900px;margin:40px auto;padding:0 16px;color:inherit;font-family:inherit}
#kp111 .k{border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:18px;margin:16px 0;background:rgba(255,255,255,.04)}
#kp111 h2{margin:0 0 8px;font-size:22px}
#kp111 .st{color:#ffc83d;font-size:22px;letter-spacing:2px}
#kp111 .rv{border-top:1px solid rgba(255,255,255,.12);padding:10px 0;font-size:15px}
#kp111 .rv small{opacity:.7}
#kp111 a.b{display:inline-block;margin:8px 8px 0 0;padding:11px 16px;border-radius:12px;background:#fff;color:#05060d;font-weight:700;text-decoration:none}
#kp111 a.b.w{background:#25d366;color:#04210f}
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
function put(w){if(document.getElementById("kp111"))return true;var f=document.querySelector("footer");
if(f&&f.parentNode){f.parentNode.insertBefore(w,f);return true}
if(document.body){document.body.appendChild(w);return true}return false}
function go(d){var w=build(d),n=0;(function t(){if(put(w))return;if(++n<20)setTimeout(t,300)})()}
function run(){fetch("/api/bantuan-rating").then(function(r){return r.json()}).then(go).catch(function(){go({avg:0,count:0,reviews:[],cs:{wa:""}})})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(run,400)});else setTimeout(run,400);
})();
</script>`);
