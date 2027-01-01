// Warna, latar, dan kotak tanya
if (!globalThis.__x148) {
globalThis.__x148 = true;
const SEEN148 = new WeakSet();
const JS148 = `(function(){
if(window.__g148)return;window.__g148=1;
var D=document,R=D.documentElement;
function svg(terang){
var a=9301,i,x,y,r,o,s="";function acak(){a=(a*9301+49297)%233280;return a/233280}
var warna=terang?["#8a5a36","#1f5fd6","#d92b45"]:["#ffffff","#7fb0ff","#ff8095"];
for(i=0;i<170;i++){x=Math.round(acak()*600);y=Math.round(acak()*1000);r=(0.5+acak()*acak()*1.7).toFixed(1);o=((terang?0.22:0.3)+acak()*0.6).toFixed(2);
s+="<circle cx='"+x+"' cy='"+y+"' r='"+r+"' fill='"+warna[i%7===0?1:i%11===0?2:0]+"' fill-opacity='"+o+"'/>"}
function kabut(id,w,op){return "<radialGradient id='"+id+"'><stop offset='0' stop-color='"+w+"' stop-opacity='"+op+"'/><stop offset='1' stop-color='"+w+"' stop-opacity='0'/></radialGradient>"}
var x0="<svg xmlns='http://www.w3.org/2000/svg' width='600' height='1000' viewBox='0 0 600 1000'><defs>"+kabut("b","#1f6bff",terang?0.17:0.3)+kabut("m","#ff2d55",terang?0.14:0.24)+"</defs>"
+"<ellipse cx='70' cy='150' rx='390' ry='320' fill='url(#b)'/><ellipse cx='560' cy='760' rx='400' ry='340' fill='url(#m)'/><ellipse cx='300' cy='470' rx='330' ry='90' transform='rotate(-32 300 470)' fill='url(#b)'/>"+s+"</svg>";
return 'url("data:image/svg+xml,'+encodeURIComponent(x0)+'")';
}
var T="html[data-theme=light]",U="html[data-tema=light]";
function dua(sel){return sel.split(",").map(function(s){return "html[data-theme][data-theme][data-theme] "+s+",html[data-tema][data-tema][data-tema] "+s}).join(",")}
function cerah(sel){return sel.split(",").map(function(s){var x=s===""?"":" "+s;return T+T.slice(4)+T.slice(4)+x+","+U+U.slice(4)+U.slice(4)+x}).join(",")}
var lapis="#drawer,#upg,#bl114,#ngb,#ms83 #v83l,#ms83 #v83c,#ms83 #rw94,#ms83 #sw94,#prf,#pd123,#bj";
var css=":root{--galg:"+svg(false)+";--galt:"+svg(true)+"}"
+"html[data-theme][data-theme],html[data-tema][data-tema]{--bg139:none;--bg140:none;--bg142:none;--dot:transparent;--gal:var(--galg);--merah:#ff2d55;--biru:#1f6bff}"
+cerah("")+"{--gal:var(--galt);--bg:#f5ecdf;--sf:#f1e6d4;--card:#fbf5ea;--card2:#efe3d0;--field:#efe3d0;--capbg:#fbf5ea;--ba:#fbf5ea;--dr:#f8f0e2;--gl:#fbf5ea;--code:#efe3d0;--hov:#eee1cc;--hdr:rgba(245,236,223,.92);--side:#f8f0e2;--line:rgba(86,54,30,.16);--ln:rgba(86,54,30,.18);--fg:#2b1d12;--tx:#2b1d12;--mu:#6b5644;--mut:#6b5644;--muted:#6b5644}"
/* galaksi: layar chat dan masuk memakai kanvas berputar, lapisan lain memakai gambar */
+dua("#chat,#auth,#chat .top")+"{background:transparent!important}"
+dua(lapis)+"{background-image:var(--gal)!important;background-color:var(--bg,#05060f)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}"
+"html[data-tema][data-tema][data-tema][data-tema][data-tema] body{background-image:var(--gal)!important;background-color:var(--bg)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;background-attachment:fixed!important}"
+dua("#ngb .ngh,#ms83 #v83l .hd,#ms83 #v83c .hd")+"{background:transparent!important}"
/* garis berputar biru merah pada kotak tanya */
+dua(".capwrap .glow")+"{display:block!important;position:absolute;inset:-3px;border-radius:22px;overflow:hidden;filter:blur(10px);opacity:.85;pointer-events:none}"
+dua(".capwrap .capsule,.capwrap .capsule:focus-within")+"{position:relative;overflow:hidden;padding:2px!important;border-radius:20px!important;border:0!important;background:var(--line)!important;box-shadow:none!important}"
+dua(".capwrap .spin")+"{display:block!important;position:absolute;left:50%;top:50%;width:170%;aspect-ratio:1/1;animation:putar148 3.6s linear infinite;background:conic-gradient(from 0deg,#1f6bff,#1f6bff 40deg,transparent 110deg,#ff2d55 180deg,#ff2d55 220deg,transparent 290deg,#1f6bff)!important}"
+dua(".capsule .capin")+"{position:relative;border-radius:18px!important}"
+"@keyframes putar148{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}"
/* tombol utama dan gelembung: biru ke merah menyala */
+dua("#auth .card .btn.primary,.btn.pri,.btn.primary,#upg .ubtn:not(.ghost),#send,#ms83 .cm #sn83,nav a.in,a.cta,a.btn.p,.mw.u .m.u,#ms83 .mcol .mw.me .bb,#ngb .ngb.u")+"{background:linear-gradient(120deg,#1f6bff,#8b3bd6 52%,#ff2d55)!important;color:#fff!important}"
+dua("#auth .card .btn.primary,.btn.pri,.btn.primary,#upg .ubtn:not(.ghost),nav a.in,a.cta,a.btn.p")+"{box-shadow:0 0 18px -4px rgba(31,107,255,.75),0 0 22px -6px rgba(255,45,85,.75)!important}"
+dua("#chat .top .ib,.th135,.tm134,.tm136,#tm142b")+"{box-shadow:0 0 12px -5px #1f6bff,0 0 14px -7px #ff2d55!important}";
var st=D.createElement("style");st.id="g148";st.textContent=css;
var tm=D.createElement("style");tm.id="g148t";

/* Mode terang: semua latar putih dijadikan putih kecokelatan */
var WARNA=new RegExp("rgba?[(][^)]*[)]|#[0-9a-fA-F]{3,8}","g");
function urai(t){var a;if(t.charAt(0)==="#"){var h=t.slice(1);if(h.length<6)h=h.split("").map(function(c){return c+c}).join("");a=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1]}
else{a=t.slice(t.indexOf("(")+1,-1).split(",").map(parseFloat);if(a.length<4)a.push(1)}return a.some(isNaN)?null:a}
function krem(t){var a=urai(t);if(!a||a[3]<0.5)return t;var l=(0.2126*a[0]+0.7152*a[1]+0.0722*a[2])/255,s=Math.max(a[0],a[1],a[2])-Math.min(a[0],a[1],a[2]);
if(l<0.88||s>22)return t;var c=l>=0.995?"251,245,234":l>=0.97?"246,238,225":"239,227,208";return "rgba("+c+","+a[3]+")"}
function pecah(t,pemisah){var h=[],d=0,q="",x="",i,c;for(i=0;i<t.length;i++){c=t.charAt(i);if(q){if(c===q)q=""}else if(c==='"'||c==="'")q=c;else if(c==="(")d++;else if(c===")")d--;if(c===pemisah&&!d&&!q){h.push(x);x=""}else x+=c}h.push(x);return h}
function jalan(rules,hasil){var i,r,j,isi,d,p,n,v,baru,sel;for(i=0;i<rules.length;i++){r=rules[i];
if(r.media&&r.cssRules){var dalam=[];jalan(r.cssRules,dalam);if(dalam.length)hasil.push("@media "+r.media.mediaText+"{"+dalam.join("")+"}");continue}
if(!r.selectorText||!r.style||r.selectorText===":root"||r.selectorText.indexOf("=dark")>-1||r.selectorText.indexOf('="dark"')>-1)continue;
isi=pecah(r.style.cssText,";");baru="";
for(j=0;j<isi.length;j++){d=isi[j];p=d.indexOf(":");if(p<1)continue;n=d.slice(0,p).trim();
if(n!=="background"&&n!=="background-color"&&n!=="background-image")continue;v=d.slice(p+1).trim();
var penting=v.indexOf("!important")>-1;if(penting)v=v.replace("!important","").trim();
if(v.indexOf("url(")<0)v=v.replace(WARNA,krem);
baru+=n+":"+v+(penting?"!important":"")+";"}
if(!baru)continue;
sel=pecah(r.selectorText,",").map(function(s){s=s.trim();var awal=D.documentElement.hasAttribute("data-theme")?T:U;
if(s.indexOf("html")===0)return awal+s.slice(4);if(s.indexOf(":root")===0)return awal+s.slice(5);return awal+" "+s}).join(",");
hasil.push(sel+"{"+baru+"}")}}
function tema(){return R.getAttribute("data-theme")||R.getAttribute("data-tema")}
function susun(){
if(tema()!=="light"){tm.textContent="";return}
var hasil=[],i,s,rules;
for(i=0;i<D.styleSheets.length;i++){s=D.styleSheets[i];if(s.ownerNode===tm||s.ownerNode===st)continue;try{rules=s.cssRules}catch(e){continue}jalan(rules,hasil)}
tm.textContent=hasil.join("")}
function akhir(){if(!st.isConnected||st.nextSibling!==tm||tm.nextSibling){D.body.appendChild(st);D.body.appendChild(tm)}}
var tunggu=0;function nanti(){clearTimeout(tunggu);tunggu=setTimeout(function(){akhir();susun()},90)}
function mulai(){
akhir();susun();
new MutationObserver(nanti).observe(R,{attributes:true,attributeFilter:["data-theme","data-tema"]});
new MutationObserver(function(l){var i,j,n;for(i=0;i<l.length;i++){if(l[i].target===tm||l[i].target===st)continue;
if(l[i].target.nodeName==="STYLE"){nanti();return}
for(j=0;j<l[i].addedNodes.length;j++){n=l[i].addedNodes[j];if(n!==tm&&n!==st&&n.nodeType===1&&(n.nodeName==="STYLE"||(n.querySelector&&n.querySelector("style")))){nanti();return}}}}).observe(R,{childList:true,subtree:true});
setTimeout(nanti,900);setTimeout(nanti,2600);
if(window.setBgTheme&&tema())window.setBgTheme(tema())}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",mulai);else mulai();
})();
`;
// Menyalakan lagi galaksi berputar di kanvas latar, dan mewarnai langit mode terang jadi krem.
const UBAH148 = [
  ['if(!gal||light||curScreen==="chat")return;', 'if(!gal)return;'],
  ['if(!gal||curScreen==="chat")return;', 'if(!gal)return;'],
  ['if(theme==="light"||curScreen==="chat")return;', ''],
  ['i<(light?0:stars.length)', 'i<stars.length'],
  ['lg.addColorStop(0,"#ffffff");lg.addColorStop(1,"#fafafa")', 'lg.addColorStop(0,"#f7efe2");lg.addColorStop(1,"#efe2ce")'],
  ['s.fillStyle="#09090b"', 's.fillStyle="#05060f"'],
  ['"rgba(150,130,230,.16)"', '"rgba(31,107,255,.2)"'],
  ['"rgba(110,150,235,.16)"', '"rgba(255,45,85,.17)"'],
  ['"rgba(70,45,150,.17)"', '"rgba(31,107,255,.24)"'],
  ['"rgba(30,70,160,.16)"', '"rgba(255,45,85,.19)"'],
  ['"rgba(40,50,120,"+(.14+.34*o.z)*tw+")"', '"rgba(130,80,45,"+(.2+.45*o.z)*tw+")"'],
];
const self148 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN148.has(request) || typeof route !== "function") return null;
  SEEN148.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self148) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  if (html.indexOf("__g148") < 0) {
    for (const u of UBAH148) html = html.split(u[0]).join(u[1]);
    const i = html.lastIndexOf("</body>");
    if (i >= 0) html = html.slice(0, i) + "<script>" + JS148 + "</scr" + "ipt>" + html.slice(i);
  }
  return new Response(html, { status: 200, headers: hd });
};
const k143 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k143 >= 0) HOOKS.splice(k143 + 1, 0, self148);
else HOOKS.unshift(self148);
}
