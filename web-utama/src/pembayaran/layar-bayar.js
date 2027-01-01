// Layar pembayaran dan GoPay
//                  GOPAY_NOMOR dan GOPAY_NAMA (boleh kosong; kalau kosong, kotak GoPay tidak muncul).
if (!globalThis.__x146) {
globalThis.__x146 = true;
const SEEN146 = new WeakSet();
const JS146 = `(function(){if(window.__b146)return;window.__b146=1;
var CFG=null,jam=null,hitung=0,akhir="";
function buat(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function cek(){
var up=document.getElementById("upg");if(!up)return;
var amt=up.querySelector(".amt");
if(!amt){if(jam){clearInterval(jam);jam=null}hitung=0;return}
if(amt.getAttribute("data-b146")||!CFG)return;
var lunas=up.querySelector(".box.ok"),tolak=up.querySelector(".box.bad");
if(lunas||tolak){amt.setAttribute("data-b146","1");if(jam){clearInterval(jam);jam=null}return}
amt.setAttribute("data-b146","1");
var st=amt.querySelector("strong");var nom=st?st.textContent:"";
if(nom!==akhir){akhir=nom;hitung=0}
if(CFG.gopay){
var g=buat("div","box");g.appendChild(buat("b","","Cara 2: kirim ke GoPay"));
g.appendChild(buat("div","",CFG.gopay+(CFG.nama?" a.n. "+CFG.nama:"")));
var s=buat("button","ubtn ghost","Salin nomor GoPay");s.type="button";s.style.marginTop="8px";
s.onclick=function(){try{navigator.clipboard.writeText(CFG.gopay);s.textContent="Nomor disalin"}catch(e){s.textContent="Salin manual nomor di atas"}};
g.appendChild(s);
var cap=up.querySelector("p.cap");
if(cap){cap.textContent="Cara 1: scan QRIS a.n. HAMNA (DANA, GoPay, OVO, ShopeePay, m-banking).";cap.parentNode.insertBefore(g,cap.nextSibling)}
else amt.parentNode.insertBefore(g,amt.nextSibling)}
if(!CFG.auto)return;
var n=up.querySelector("p.note");
if(n)n.textContent="Bayar persis sesuai nominal, termasuk 3 angka terakhir. Paket aktif otomatis setelah uang masuk, biasanya sekitar 1 menit.";
var k=up.querySelectorAll(".box");
for(var i=0;i<k.length;i++){if(k[i].textContent.indexOf("bukti")>-1)k[i].textContent="Menunggu uang masuk. Layar ini memeriksa sendiri. Bukti transfer tidak wajib; kirim kalau paket belum aktif setelah beberapa menit."}
var b=up.querySelectorAll("button");
for(var j=0;j<b.length;j++){if(b[j].textContent==="Pilih foto bukti transfer")b[j].textContent="Pilih foto bukti (opsional)"}
if(!jam)jam=setInterval(periksa,15000)}
function periksa(){
var up=document.getElementById("upg");if(!up||!up.querySelector(".amt")){clearInterval(jam);jam=null;return}
if(document.hidden||!up.offsetParent&&!up.offsetHeight)return;
var img=up.querySelector("img.prev");if(img&&img.style.display!=="none")return;
if(++hitung>60){clearInterval(jam);jam=null;return}
var b=up.querySelectorAll("button");
for(var i=0;i<b.length;i++){if(b[i].textContent==="Cek status pembayaran"){
var w=b[i],atas=[];while(w&&w!==document.body){if(w.scrollTop)atas.push([w,w.scrollTop]);w=w.parentElement}
b[i].click();setTimeout(function(){for(var x=0;x<atas.length;x++)atas[x][0].scrollTop=atas[x][1]},900);return}}}
fetch("/api/cara-bayar",{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){CFG=d;cek()}).catch(function(){});
new MutationObserver(cek).observe(document.documentElement,{childList:true,subtree:true});
})();`;
const self146 = async (request, env, url) => {
  if (request.method !== "GET") return null;
  if (url.pathname === "/api/cara-bayar") {
    const data = {
      auto: String(env.AUTO_BAYAR || "").toLowerCase() === "ya",
      gopay: String(env.GOPAY_NOMOR || "").slice(0, 20),
      nama: String(env.GOPAY_NAMA || "").slice(0, 40),
    };
    return new Response(JSON.stringify(data), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }
  if (url.pathname !== "/" && url.pathname !== "/index.html") return null;
  if (SEEN146.has(request) || typeof route !== "function") return null;
  SEEN146.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self146) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  if (html.indexOf('id="chat"') >= 0 && html.indexOf("__b146") < 0) {
    const i = html.lastIndexOf("</body>");
    if (i >= 0) html = html.slice(0, i) + "<script>" + JS146 + "</scr" + "ipt>" + html.slice(i);
  }
  return new Response(html, { status: 200, headers: hd });
};
const k143 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k143 >= 0) HOOKS.splice(k143 + 1, 0, self146);
else HOOKS.unshift(self146);
}
