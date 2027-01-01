// Garis tipis dan tema
// Hanya tampilan: tidak mengubah login, data, tombol, atau alamat API.
if (typeof ADMIN_ADDON !== "undefined" && !globalThis.__a142) {
globalThis.__a142 = 1;
ADMIN_ADDON.push(`(function(){
if(window.__a142)return;window.__a142=1;
var D=document,R=D.documentElement,KEY="anderla_adm_tema";

function titik(){
var c="",S=14,N=420,i,j,x,y,r;
for(j=0,y=4;y<N;j++,y+=S){for(x=4+(j%2)*(S/2);x<N;x+=S){r=(1-Math.sqrt(x*x+y*y)/400)*4.4;if(r>=0.6)c+="<circle cx='"+x+"' cy='"+y+"' r='"+r.toFixed(1)+"'/>"}}
var svg="<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><g fill='#3b82f6' fill-opacity='.22'>"+c+"</g></svg>";
return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'"),radial-gradient(circle at 0 0,rgba(37,99,235,.17),rgba(37,99,235,0) 440px)';
}

var css=""
+":root{--bg142:"+titik()+"}"
+"html[data-tema=dark]{--line:rgba(255,255,255,.075)}"
+"html body{background-image:var(--bg142)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important;background-attachment:scroll!important}"
+"html #pd123,html #bj{background-image:var(--bg142)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important}"
+"html .top{background:transparent!important;border-bottom:1px solid var(--line)!important}"
+"html .top.gulir142{background:var(--bg)!important}"
+"html button,html .st,html .cc,html .oc,html .lc,html .lc2,html .mo .cd,html .st2,html .qa{box-shadow:none!important}"
+"html .st,html .cc,html .oc,html .lc,html .lc2,html .ib,html .chip,html .srch,html input,html select,html textarea,html .tg,html .qa,html #pd123 div,html #bj div{border-color:var(--line)!important}"
+"html .tabs{border-top:1px solid var(--line)!important}"
+"#tm142b{margin-left:auto}#tm142b~.ib{margin-left:0!important}"
+"#tm142b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+"html[data-tema=light]{--bg:#fafafa;--side:#ffffff;--fg:#09090b;--mut:#52525b;--line:rgba(9,9,11,.08);--card:#ffffff;--card2:#f4f4f5;--ac:#2563eb;--ac2:#2563eb;--ok:#15803d;--warn:#b45309;--bad:#dc2626;color-scheme:light}"
+"html[data-tema=dark]{color-scheme:dark}";
var st=D.createElement("style");st.textContent=css;D.head.appendChild(st);

/* Mode terang: warna gelap dari semua gaya yang sudah ada diterjemahkan otomatis */
var WARNA=new RegExp("rgba?[(][^)]*[)]|#[0-9a-fA-F]{3,8}","g");
var PROP=new RegExp("^(color|fill|stroke|-webkit-text-fill-color|background|background-color|background-image|border|border-top|border-bottom|border-left|border-right|border-color|border-top-color|border-bottom-color|border-left-color|border-right-color)$");
function urai(t){
var a;
if(t.charAt(0)==="#"){var h=t.slice(1);if(h.length<6){h=h.split("").map(function(c){return c+c}).join("")}
a=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1];}
else{a=t.slice(t.indexOf("(")+1,-1).split(",").map(parseFloat);if(a.length<4)a.push(1);}
return a.some(isNaN)?null:a;
}
function terang(a){return (0.2126*a[0]+0.7152*a[1]+0.0722*a[2])/255}
function sebar(a){return Math.max(a[0],a[1],a[2])-Math.min(a[0],a[1],a[2])}
function rgb(r,g,b,al){return "rgba("+Math.round(r)+","+Math.round(g)+","+Math.round(b)+","+al+")"}
function ubah(t,peran,aksen){
var a=urai(t);if(!a)return t;
var l=terang(a),s=sebar(a),al=a[3];
if(al===0)return t;
if(peran==="latar"){
if(l<0.26&&s<110)return (al>=0.55&&al<0.75)?rgb(9,9,11,0.4):rgb(255,255,255,al);
if(l>0.85&&al<0.3)return rgb(9,9,11,al*0.5);
return t;}
if(peran==="garis"){
if(l<0.35&&s<110)return rgb(9,9,11,0.08);
if(l>0.8&&s<60)return rgb(9,9,11,Math.min(al,0.1));
return t;}
if(aksen)return t;
if(s<95){if(l>0.72)return rgb(9,9,11,al);if(l>0.38)return rgb(82,82,91,al);return t;}
if(l>0.42)return rgb(a[0]*0.55,a[1]*0.55,a[2]*0.6,al);
return t;
}
function pecah(teks){
var h=[],d=0,q="",x="",i,c;
for(i=0;i<teks.length;i++){c=teks.charAt(i);
if(q){if(c===q)q=""}else if(c==='"'||c==="'")q=c;else if(c==="(")d++;else if(c===")")d--;
if(c===";"&&!d&&!q){h.push(x);x=""}else x+=c;}
h.push(x);return h;
}
function aksenkah(isi){
var i,d,p,nama,m,k,a;
for(i=0;i<isi.length;i++){d=isi[i];p=d.indexOf(":");nama=d.slice(0,p).trim();
if(nama.indexOf("background")!==0)continue;
if(d.indexOf("var(--ac")>-1)return true;
m=d.slice(p+1).match(WARNA)||[];
for(k=0;k<m.length;k++){a=urai(m[k]);if(a&&a[3]>0.6&&sebar(a)>=110)return true;}}
return false;
}
function terjemah(rules,hasil){
var i,r,isi,baru,aksen,j,d,p,n,v,peran,sel;
for(i=0;i<rules.length;i++){r=rules[i];
if(r.media&&r.cssRules){var dalam=[];terjemah(r.cssRules,dalam);if(dalam.length)hasil.push("@media "+r.media.mediaText+"{"+dalam.join("")+"}");continue;}
if(!r.selectorText||!r.style)continue;
if(r.selectorText.indexOf("data-tema")>-1||r.selectorText===":root")continue;
isi=pecah(r.style.cssText);aksen=aksenkah(isi);baru="";
for(j=0;j<isi.length;j++){d=isi[j];p=d.indexOf(":");if(p<1)continue;
n=d.slice(0,p).trim();if(!PROP.test(n))continue;v=d.slice(p+1).trim();
if(v.indexOf("url(")>-1)continue;
peran=n.indexOf("background")===0?"latar":n.indexOf("border")===0?"garis":"teks";
if(v.indexOf("!important")>-1)v=v.replace("!important","").trim()+"!important";
baru+=n+":"+v.replace(WARNA,function(t){return ubah(t,peran,aksen)})+";";}
if(!baru)continue;
sel=pecahKoma(r.selectorText).map(function(s){s=s.trim();
if(s.indexOf("html")===0)return "html[data-tema=light]"+s.slice(4);
if(s.indexOf(":root")===0)return "html[data-tema=light]"+s.slice(5);
return "html[data-tema=light] "+s;}).join(",");
hasil.push(sel+"{"+baru+"}");}
}
function pecahKoma(t){
var h=[],d=0,x="",i,c;
for(i=0;i<t.length;i++){c=t.charAt(i);if(c==="(")d++;if(c===")")d--;if(c===","&&!d){h.push(x);x=""}else x+=c;}
h.push(x);return h;
}
var tm=D.createElement("style");tm.id="tm142";
function susun(){
if(R.getAttribute("data-tema")!=="light"){tm.textContent="";return}
var hasil=[],i,s,rules;
for(i=0;i<D.styleSheets.length;i++){s=D.styleSheets[i];if(s.ownerNode===tm||s.ownerNode===st)continue;
try{rules=s.cssRules}catch(e){continue}terjemah(rules,hasil);}
tm.textContent=hasil.join("")
+"html[data-tema=light] body,html[data-tema=light] #pd123,html[data-tema=light] #bj{background-color:#fafafa!important;color:#09090b!important}"
+"html[data-tema=light] .tabs{background:rgba(255,255,255,.96)!important}"
+"html[data-tema=light] .top.gulir142{background:#fafafa!important}"
+"html[data-tema=light] .s81{--g:#15803d;--c:#0369a1;--a:#b45309;--r:#dc2626}"
+"html[data-tema=light] .s81 canvas{background:#0b1228!important}"
+"html[data-tema=light] #bj .hd{background:rgba(250,250,250,.82)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}"
+"html[data-tema=light] .btn:not(.ghost),html[data-tema=light] .chip.on,html[data-tema=light] .btn:not(.ghost) *{color:#ffffff!important}";
if(tm.nextSibling||tm.parentNode!==D.head)D.head.appendChild(tm);
}
D.head.appendChild(tm);

var MATAHARI='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>';
var BULAN='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var tombol=D.createElement("button");tombol.type="button";tombol.id="tm142b";tombol.className="ib";
function pakai(t){
R.setAttribute("data-tema",t);
tombol.innerHTML=t==="light"?BULAN:MATAHARI;
tombol.setAttribute("aria-label",t==="light"?"Ganti ke mode gelap":"Ganti ke mode terang");
var m=D.querySelector('meta[name="theme-color"]');if(m)m.content=t==="light"?"#fafafa":"#0a0f1e";
susun();
}
function pasang(){
if(tombol.isConnected)return;
var top=D.querySelector(".top");if(!top)return;
var ib=top.querySelector(".ib");if(ib)ib.parentNode.insertBefore(tombol,ib);else top.appendChild(tombol);
}
tombol.onclick=function(){var t=R.getAttribute("data-tema")==="light"?"dark":"light";try{localStorage.setItem(KEY,t)}catch(e){}pakai(t)};
var awal="dark";try{if(localStorage.getItem(KEY)==="light")awal="light"}catch(e){}
pasang();pakai(awal);

var tunggu=0;
new MutationObserver(function(list){
pasang();
var i,j,n,ada=false;
for(i=0;i<list.length;i++){
if(list[i].target===tm)continue;
if(list[i].target.nodeName==="STYLE")ada=true;
for(j=0;j<list[i].addedNodes.length;j++){n=list[i].addedNodes[j];
if(n!==tm&&n.nodeType===1&&(n.nodeName==="STYLE"||(n.querySelector&&n.querySelector("style"))))ada=true;}}
if(ada){clearTimeout(tunggu);tunggu=setTimeout(susun,80)}
}).observe(R,{childList:true,subtree:true});
setTimeout(susun,900);setTimeout(susun,2500);
window.addEventListener("scroll",function(){var t=D.querySelector(".top");if(t)t.classList.toggle("gulir142",window.scrollY>4)},{passive:true});
})();`);
}
