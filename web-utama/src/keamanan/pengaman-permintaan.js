// Asal permintaan, batas per menit, dan header keamanan
const SEC_HITS = new Map();

function secHit(key, max) {
  const now = Date.now();
  const arr = (SEC_HITS.get(key) || []).filter((t) => now - t < 60000);
  const ok = arr.length < max;
  if (ok) arr.push(now);
  SEC_HITS.set(key, arr);
  if (SEC_HITS.size > 5000) {
    for (const [k, v] of SEC_HITS) {
      if (!v.length || now - v[v.length - 1] > 120000) SEC_HITS.delete(k);
    }
  }
  return ok;
}

function secOriginOk(origin, url, env) {
  if (!origin || origin === url.origin) return true;
  const list = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.includes(origin);
}

function secJson(data, status, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...extra },
  });
}

function secWrap(res, origin, url) {
  const h = new Headers(res.headers);
  h.delete("Access-Control-Allow-Origin");
  h.delete("Access-Control-Allow-Methods");
  h.delete("Access-Control-Allow-Headers");
  if (origin && origin !== url.origin) {
    h.set("Access-Control-Allow-Origin", origin);
    h.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    h.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    h.set("Vary", "Origin");
  }
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("X-Frame-Options", "SAMEORIGIN");
  h.set("Permissions-Policy", "camera=(), geolocation=(), microphone=(self)");
  h.set("Strict-Transport-Security", "max-age=31536000");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

HOOKS.unshift(async (request, env, url) => {
  const p = url.pathname;
  const origin = request.headers.get("Origin");

  if (p.startsWith("/api/")) {
    if (!secOriginOk(origin, url, env)) {
      return secJson({ error: "Asal permintaan tidak diizinkan" }, 403);
    }
    if (request.method === "OPTIONS") {
      return secWrap(new Response(null, { status: 204 }), origin, url);
    }
    const len = parseInt(request.headers.get("Content-Length") || "0", 10);
    if (len > 12000000) {
      return secWrap(
        secJson({ error: "Data terlalu besar", detail: "Coba kirim lampiran yang lebih kecil." }, 413),
        origin,
        url,
      );
    }
    const ip = request.headers.get("CF-Connecting-IP") || "x";
    const max = p === "/api/chat" ? 20 : p === "/api/tts" ? 30 : 60;
    if (!secHit("r:" + ip + ":" + p, max)) {
      return secWrap(
        secJson(
          {
            error: "Terlalu cepat",
            detail: "Kamu mengirim terlalu banyak permintaan. Tunggu sekitar satu menit lalu coba lagi.",
          },
          429,
          { "Retry-After": "30" },
        ),
        origin,
        url,
      );
    }
    return secWrap(await route(request, env, url), origin, url);
  }

  if (request.method === "GET" && (p === "/" || p === "/syarat" || p === "/privasi")) {
    const res = p === "/" ? await route(request, env, url) : null;
    if (res) return secWrap(res, null, url);
  }
  return null;
});

ADDON.push(`<script>
(function(){
var st=document.createElement("style");
st.textContent=
"#empty p{display:none}"
+"#empty{transition:opacity .45s ease,transform .5s cubic-bezier(.2,.9,.25,1),filter .45s ease}"
+"#empty.fold{opacity:0;transform:translateY(-14px) scale(.96);filter:blur(6px);pointer-events:none;animation:none}"
+"#vbtn{position:relative;overflow:visible;background:radial-gradient(circle at 32% 24%,#22367a,#0a1030 72%);border:1px solid rgba(130,170,255,.5);color:#eaf1ff;box-shadow:0 0 16px rgba(70,120,255,.4),inset 0 0 12px rgba(120,165,255,.2);animation:orbglow 3.6s ease-in-out infinite;transition:transform .4s cubic-bezier(.34,1.7,.5,1)}"
+"#vbtn svg{width:30px;height:30px;overflow:visible;filter:drop-shadow(0 0 3px rgba(140,185,255,.8))}"
+"#vbtn:active{transform:scale(.86)}"
+"html[data-theme=light] #vbtn{background:radial-gradient(circle at 32% 24%,#ffffff,#dbe5ff 75%);border-color:rgba(42,84,212,.45);color:#2a54d4;box-shadow:0 0 14px rgba(42,84,212,.25)}"
+"@keyframes orbglow{0%,100%{box-shadow:0 0 12px rgba(70,120,255,.32),inset 0 0 10px rgba(120,165,255,.16)}50%{box-shadow:0 0 22px rgba(90,145,255,.62),inset 0 0 14px rgba(140,180,255,.3)}}";
document.head.appendChild(st);
var P1=[37.9,14.3],P2=[10.1,33.7],P3=[33.8,37.9],P4=[14.2,10.1];
function dot(p,d,v){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="currentColor"><animate attributeName="r" values="'+v+'" dur="3.2s" begin="'+d+'s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" keyTimes="0;0.5;1"/></circle>'}
var SVG='<svg viewBox="0 0 48 48" aria-hidden="true">'
+'<g><animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="18s" repeatCount="indefinite"/>'
+'<g><animateTransform attributeName="transform" type="rotate" from="0 24 24" to="-360 24 24" dur="11s" repeatCount="indefinite"/>'
+'<ellipse cx="24" cy="24" rx="17" ry="7" transform="rotate(-35 24 24)" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'
+'<ellipse cx="24" cy="24" rx="17" ry="7" transform="rotate(55 24 24)" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" opacity=".75"/>'
+dot(P1,0,"2.6;3.6;2.6")+dot(P3,.8,"2.6;3.6;2.6")+dot(P2,1.6,"2.6;3.6;2.6")+dot(P4,2.4,"2.6;3.6;2.6")
+'</g></g>'
+'<circle cx="24" cy="24" r="2.2" fill="currentColor"><animate attributeName="opacity" values="1;.35;1" dur="2.4s" repeatCount="indefinite"/><animate attributeName="r" values="2.2;3;2.2" dur="2.4s" repeatCount="indefinite"/></circle>'
+'</svg>';
var vb=$("vbtn");
if(vb)vb.innerHTML=SVG;
var ta2=$("q"),em=$("empty");
function msgs(){return $("inner").querySelector(".mw")}
ta2.addEventListener("focus",function(){if(em&&!msgs())em.classList.add("fold")});
ta2.addEventListener("blur",function(){
setTimeout(function(){
if(em&&!msgs()&&!ta2.value.trim()&&!(S.atts&&S.atts.length)&&document.activeElement!==ta2)em.classList.remove("fold")},200)});
})();
</script>`);

ADDON.push(`<script>
(function(){
var NL=String.fromCharCode(10);
var st=document.createElement("style");
st.textContent=
".ib svg{transition:transform .35s cubic-bezier(.34,1.7,.5,1)}.ib:active svg{transform:scale(.78)}"
+"#menuBtn{background:var(--field);border:1px solid var(--line)}"
+".hcap{display:flex;align-items:center;gap:2px;background:var(--field);border:1px solid var(--line);border-radius:999px;padding:1px 3px}"
+".hcap .ib{width:38px;height:38px}"
+"#hmenu{position:fixed;right:12px;top:calc(env(safe-area-inset-top) + 58px);width:236px;z-index:40;background:var(--dr,#0b1020);border:1px solid var(--line);border-radius:18px;padding:6px;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 18px 50px rgba(0,0,0,.45);opacity:0;transform:scale(.88) translateY(-6px);transform-origin:top right;pointer-events:none;transition:opacity .2s ease,transform .28s cubic-bezier(.2,.9,.25,1.2)}"
+"#hmenu.on{opacity:1;transform:none;pointer-events:auto}"
+"#hmenu button{display:flex;align-items:center;gap:13px;width:100%;padding:11px 12px;border:0;background:transparent;color:inherit;font:inherit;font-size:15px;border-radius:12px;text-align:left;cursor:pointer}"
+"#hmenu button:active{background:var(--hov)}"
+"#hmenu svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}"
+"#hmenu .red{color:#ff6b6b}#hmenu em{margin-left:auto;font-style:normal;font-size:11px;color:#6ea2ff}"
+"#hscrim{position:fixed;inset:0;z-index:39;display:none}#hscrim.on{display:block}"
+"#sbar{display:none;align-items:center;gap:6px;margin:4px 10px 0;padding:5px 6px 5px 14px;border:1px solid var(--line);border-radius:999px;background:var(--field);flex:none}"
+"#sbar input::-webkit-search-cancel-button{display:none}"
+"#sbar.on{display:flex}#sbar input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:inherit;font:inherit;font-size:15px}"
+"#sbar span{font-size:12.5px;color:var(--muted);white-space:nowrap}"
+"#sbar button{width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:inherit;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}"
+"#sbar svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+"mark.hit{background:rgba(255,214,90,.45);color:inherit;border-radius:3px}mark.hit.cur{background:#ffd65a;color:#000}"
+".amod{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .25s}"
+".amod.on{opacity:1}.amod .cd{width:min(86vw,340px);background:var(--dr,#0b1020);border:1px solid var(--line);border-radius:22px;padding:20px 18px 14px;transform:scale(.9);transition:transform .3s cubic-bezier(.2,.9,.25,1.2)}"
+".amod.on .cd{transform:none}.amod h3{margin:0 0 6px;font-size:18px}.amod p{margin:0 0 12px;color:var(--muted);font-size:14px;line-height:1.5}"
+".amod input{width:100%;box-sizing:border-box;padding:12px;border-radius:14px;border:1px solid var(--line);background:var(--field);color:inherit;font:inherit;font-size:20px;text-align:center;letter-spacing:.4em;outline:0;margin-bottom:12px}"
+".amod .bt{display:flex;gap:8px;justify-content:flex-end}.amod .bt button{padding:10px 18px;border-radius:999px;border:1px solid var(--line);background:var(--field);color:inherit;font:inherit;font-size:14.5px;cursor:pointer}"
+".amod .bt .ok{background:linear-gradient(180deg,#4a82ff,#2f5fe0);border-color:transparent;color:#fff}.amod .bt .ok.dg{background:#e5484d}"
+".amod .lk{background:none;border:0;color:#6ea2ff;font-size:13px;padding:0 0 10px;cursor:pointer;display:block}"
+".hi .pi{display:inline-flex;vertical-align:-3px;margin-right:5px;color:#6ea2ff}.hi .pi svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".arow{display:flex;align-items:center;gap:8px;width:100%;margin-top:8px;padding:10px 12px;border:1px dashed var(--line);border-radius:14px;background:transparent;color:var(--muted);font:inherit;font-size:13.5px;cursor:pointer}";
document.head.appendChild(st);
function sv(p){return '<svg viewBox="0 0 24 24">'+p+'</svg>'}
var IC={
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
arch:'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
share:'<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 11l7.6-3.8M8.2 13l7.6 3.8"/>',
pin:'<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/>',
up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
dots:'<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>'};
function meta(){
var k="anderla:"+store.uid+":meta2",m={};
try{m=JSON.parse(localStorage.getItem(k)||"{}")}catch(e){}
m.pin=m.pin||{};m.arch=m.arch||{};m.lock=m.lock||{};return m}
function save(m){try{localStorage.setItem("anderla:"+store.uid+":meta2",JSON.stringify(m))}catch(e){}}
async function hash(s){
try{var b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("anderla|"+store.uid+"|"+s));
return Array.prototype.map.call(new Uint8Array(b),function(x){return("0"+x.toString(16)).slice(-2)}).join("")}catch(e){return"p"+btoa(s)}}
function ask(o){
return new Promise(function(res){
var m=document.createElement("div");m.className="amod";
m.innerHTML='<div class="cd"><h3></h3><p></p></div>';
var cd=m.firstChild;cd.querySelector("h3").textContent=o.title;cd.querySelector("p").textContent=o.msg||"";
var inp=null;
if(o.input){inp=document.createElement("input");inp.type="password";inp.setAttribute("inputmode","numeric");inp.maxLength=4;inp.autocomplete="off";cd.appendChild(inp)}
if(o.extra){var lk=document.createElement("button");lk.type="button";lk.className="lk";lk.textContent=o.extra.label;lk.onclick=function(){done(null);o.extra.fn()};cd.appendChild(lk)}
var bt=document.createElement("div");bt.className="bt";
var c=document.createElement("button");c.type="button";c.textContent="Batal";
var ok=document.createElement("button");ok.type="button";ok.className="ok"+(o.danger?" dg":"");ok.textContent=o.ok||"OK";
bt.appendChild(c);bt.appendChild(ok);cd.appendChild(bt);
function done(v){m.classList.remove("on");setTimeout(function(){m.remove()},260);res(v)}
c.onclick=function(){done(null)};
ok.onclick=function(){if(inp){if(!/^[0-9]{4}$/.test(inp.value)){toast("PIN harus 4 angka");return}done(inp.value)}else done(true)};
m.addEventListener("click",function(e){if(e.target===m)done(null)});
document.body.appendChild(m);
requestAnimationFrame(function(){m.classList.add("on");if(inp)inp.focus()})})}
async function askPin(title){
var p=await ask({title:title,msg:"Masukkan PIN 4 angka.",input:true,ok:"Buka",extra:{label:"Lupa PIN?",fn:resetPin}});
if(p===null)return false;
var m=meta();
if(await hash(p)===m.h)return true;
toast("PIN salah");return false}
async function resetPin(){
var y=await ask({title:"Atur ulang PIN?",msg:"Semua kunci obrolan akan dibuka tanpa PIN. Kamu bisa membuat PIN baru nanti.",ok:"Atur ulang",danger:true});
if(!y)return;
var m=meta();m.h="";m.lock={};save(m);toast("PIN direset, kunci dibuka");renderHist()}
var top=document.querySelector("#chat .top"),nb=$("newBtn");
var cap=document.createElement("div");cap.className="hcap";
cap.appendChild(nb);
var more=document.createElement("button");more.type="button";more.id="moreBtn";more.className="ib rip";more.setAttribute("aria-label","Menu obrolan");more.innerHTML=sv(IC.dots);
cap.appendChild(more);top.appendChild(cap);
var scr=document.createElement("div");scr.id="hscrim";document.body.appendChild(scr);
var hm=document.createElement("div");hm.id="hmenu";document.body.appendChild(hm);
function closeM(){hm.classList.remove("on");scr.classList.remove("on")}
function has(){return !!$("inner").querySelector(".mw")}
function openM(){
var m=meta(),id=S.conv;
var L=[["lock","Kunci Obrolan",IC.lock,id&&m.lock[id]?"aktif":""],["search","Cari di Chat",IC.search,""],
["arch",id&&m.arch[id]?"Batal Arsip":"Arsipkan",IC.arch,""],["del","Hapus",IC.trash,""],["share","Bagikan",IC.share,""],
["pin",id&&m.pin[id]?"Lepas Sematan":"Sematkan",IC.pin,""]];
hm.innerHTML="";
L.forEach(function(r){
var b=document.createElement("button");b.type="button";b.setAttribute("data-k",r[0]);
b.innerHTML=sv(r[2])+"<span></span>"+(r[3]?"<em>"+r[3]+"</em>":"");
b.querySelector("span").textContent=r[1];
if(r[0]==="del")b.className="red";
hm.appendChild(b)});
hm.classList.add("on");scr.classList.add("on")}
more.onclick=function(){hm.classList.contains("on")?closeM():openM()};
scr.onclick=closeM;
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeM()});
var sbar=document.createElement("div");sbar.id="sbar";
sbar.innerHTML='<input type="search" placeholder="Cari di obrolan ini" autocomplete="off"><span></span><button type="button" data-a="prev" aria-label="Sebelumnya">'+sv(IC.up)+'</button><button type="button" data-a="next" aria-label="Berikutnya">'+sv(IC.down)+'</button><button type="button" data-a="x" aria-label="Tutup">'+sv(IC.x)+'</button>';
top.parentNode.insertBefore(sbar,top.nextSibling);
var sin=sbar.querySelector("input"),scnt=sbar.querySelector("span"),hits=[],hi=-1;
function unmark(){
Array.prototype.slice.call(document.querySelectorAll("#inner mark.hit")).forEach(function(k){var p=k.parentNode;p.replaceChild(document.createTextNode(k.textContent),k);p.normalize()});hits=[];hi=-1}
function mark(q){
unmark();scnt.textContent="";
if(!q)return;
var ql=q.toLowerCase();
Array.prototype.forEach.call(document.querySelectorAll("#inner .m"),function(b){
var w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT,null),ns=[],n;
while(n=w.nextNode())ns.push(n);
ns.forEach(function(t){
var low=t.data.toLowerCase(),i=low.indexOf(ql);
if(i<0)return;
var f=document.createDocumentFragment(),p=0;
while(i>=0){
if(i>p)f.appendChild(document.createTextNode(t.data.slice(p,i)));
var k=document.createElement("mark");k.className="hit";k.textContent=t.data.slice(i,i+q.length);f.appendChild(k);
p=i+q.length;i=low.indexOf(ql,p)}
if(p<t.data.length)f.appendChild(document.createTextNode(t.data.slice(p)));
t.parentNode.replaceChild(f,t)})});
hits=Array.prototype.slice.call(document.querySelectorAll("#inner mark.hit"));
if(hits.length)go(0);else scnt.textContent="0"}
function go(i){
if(!hits.length)return;
if(hi>=0&&hits[hi])hits[hi].classList.remove("cur");
hi=(i+hits.length)%hits.length;hits[hi].classList.add("cur");
hits[hi].scrollIntoView({block:"center",behavior:"smooth"});
scnt.textContent=(hi+1)+"/"+hits.length}
sin.addEventListener("input",function(){mark(sin.value.trim())});
sin.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go(hi+(e.shiftKey?-1:1))}});
sbar.addEventListener("click",function(e){
var b=e.target.closest("button");if(!b)return;
var a=b.getAttribute("data-a");
if(a==="next")go(hi+1);else if(a==="prev")go(hi-1);else{unmark();sin.value="";scnt.textContent="";sbar.classList.remove("on")}});
function transcript(){
return S.msgs.map(function(m){return(m.role==="user"?"Saya: ":"Anderla AI: ")+m.content}).join(NL+NL)}
async function act(k){
closeM();
var id=S.conv,m=meta();
if(k==="search"){
if(!has()){toast("Belum ada pesan untuk dicari");return}
sbar.classList.add("on");sin.focus();return}
if(k==="share"){
if(!has()){toast("Belum ada obrolan untuk dibagikan");return}
var tx=transcript();
if(navigator.share){try{await navigator.share({title:"Obrolan Anderla AI",text:tx})}catch(e){}}
else{try{await navigator.clipboard.writeText(tx);toast("Obrolan disalin")}catch(e){toast("Gagal membagikan")}}
return}
if(!id){toast("Mulai atau buka obrolan dulu");return}
if(k==="lock"){
if(m.lock[id]){
if(!(await askPin("Buka kunci obrolan")))return;
delete m.lock[id];save(m);renderHist();toast("Kunci dibuka");return}
if(!m.h){
var p1=await ask({title:"Buat PIN",msg:"PIN 4 angka untuk membuka obrolan yang dikunci. Kunci ini melindungi di perangkat ini saja.",input:true,ok:"Lanjut"});
if(p1===null)return;
var p2=await ask({title:"Ulangi PIN",msg:"Masukkan PIN yang sama sekali lagi.",input:true,ok:"Simpan"});
if(p2===null)return;
if(p1!==p2){toast("PIN tidak sama");return}
m.h=await hash(p1)}
m.lock[id]=1;save(m);newChat();renderHist();toast("Obrolan dikunci. Buka lewat Riwayat dengan PIN.");return}
if(k==="arch"){
if(m.arch[id]){delete m.arch[id];save(m);renderHist();toast("Dikeluarkan dari arsip");return}
m.arch[id]=1;save(m);newChat();renderHist();toast("Obrolan diarsipkan");return}
if(k==="pin"){
if(m.pin[id]){delete m.pin[id];toast("Sematan dilepas")}else{m.pin[id]=1;toast("Obrolan disematkan")}
save(m);renderHist();return}
if(k==="del"){
var y=await ask({title:"Hapus obrolan ini?",msg:"Obrolan akan dihapus permanen dan tidak bisa dikembalikan.",ok:"Hapus",danger:true});
if(!y)return;
await store.remove(id);
delete m.pin[id];delete m.arch[id];delete m.lock[id];save(m);
newChat();renderHist();toast("Obrolan dihapus")}}
hm.addEventListener("click",function(e){var b=e.target.closest("button");if(b)act(b.getAttribute("data-k"))});
var showArch=false,LAST=[],ARCHN=0;
var ol=store.list;
store.list=async function(){
var items=await ol.apply(this,arguments),m=meta();
var arch=items.filter(function(a){return m.arch[a.id]});
ARCHN=arch.length;
var vis=showArch?arch:items.filter(function(a){return!m.arch[a.id]});
var pn=vis.filter(function(a){return m.pin[a.id]}),rest=vis.filter(function(a){return!m.pin[a.id]});
LAST=pn.concat(rest);return LAST};
var orh=renderHist;
renderHist=async function(){
await orh.apply(this,arguments);
var m=meta(),rows=document.querySelectorAll("#hist .hi");
if(rows.length===LAST.length)Array.prototype.forEach.call(rows,function(r,i){
var id=LAST[i].id,b=r.querySelector("b"),ic="";
if(m.pin[id])ic+=sv(IC.pin);
if(m.lock[id])ic+=sv(IC.lock);
if(ic&&b){var s=document.createElement("span");s.className="pi";s.innerHTML=ic;b.parentNode.insertBefore(s,b)}});
var h=$("hist"),old=h.querySelector(".arow");if(old)old.remove();
if(showArch||ARCHN>0){
var a=document.createElement("button");a.type="button";a.className="arow rip";
a.textContent=showArch?"‹ Kembali ke semua obrolan":"Diarsipkan ("+ARCHN+")";
a.onclick=function(){showArch=!showArch;renderHist()};
h.appendChild(a)}};
var oc=openConv;
openConv=async function(id){
var m=meta();
if(m.lock[id]){if(!(await askPin("Obrolan terkunci")))return}
return oc.apply(this,arguments)};
nb.addEventListener("click",function(){unmark();sbar.classList.remove("on")});
var onc=newChat;
newChat=function(){unmark();sbar.classList.remove("on");return onc.apply(this,arguments)};
})();
</script>`);
