// Riwayat obrolan
// Hanya tampilan. Tidak mengubah login, kuota, imbalan, atau data.
ADDON.push(`<style id="css79">
#hist .hi{padding:1px 2px 1px 12px;border-radius:12px;min-height:42px}
#hist .hi div{display:flex;align-items:center;gap:6px;padding:4px 0;min-width:0}
#hist .hi b{flex:1;min-width:0;font-size:14px;font-weight:550}
#hist .hi small{display:none}
#hist .hi .pi{flex:none;margin-right:0}
#hist .hi .ib{width:30px;height:30px;flex:none;opacity:.75}
#hist .hi .ib svg{width:16px;height:16px}
#hist .gh79{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:10px 12px 4px}
#hist .more79,#hist .nores79{display:block;width:100%;text-align:center;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;padding:10px 6px;cursor:pointer}
.hs79{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:0 4px 0 12px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--field);color:var(--muted)}
.hs79 svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.hs79 input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--fg);font:inherit;font-size:14px;-webkit-appearance:none;appearance:none}
.hs79 button{flex:none;width:30px;height:30px;border:0;border-radius:50%;background:none;color:inherit;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}
.rn79{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
.rn79 .bx{width:min(88vw,340px);background:#0f1320;color:#f3f4f8;border:1px solid rgba(255,255,255,.16);border-radius:20px;padding:18px 16px 14px}
[data-theme="light"] .rn79 .bx{background:#fff;color:#111;border-color:rgba(0,0,0,.14)}
.rn79 h3{margin:0 0 10px;font-size:17px}
.rn79 input{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(128,128,140,.45);background:transparent;color:inherit;font:inherit;font-size:16px;outline:0;margin-bottom:12px}
.rn79 .bt{display:flex;gap:8px;justify-content:flex-end}
.rn79 .bt button{padding:10px 18px;border-radius:999px;border:1px solid rgba(128,128,140,.45);background:transparent;color:inherit;font:inherit;font-size:14.5px;cursor:pointer}
.rn79 .bt .ok{background:#f3f4f8;color:#0a0c12;border-color:transparent;font-weight:600}
[data-theme="light"] .rn79 .bt .ok{background:#111;color:#fff}
.tt79{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99995;max-width:84vw;padding:10px 16px;border-radius:999px;background:rgba(20,22,32,.95);color:#fff;font-size:13.5px;border:1px solid rgba(255,255,255,.16)}
.i79{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.lc72 .bd svg{width:26px;height:26px}
.lc72 .ro span{display:flex;align-items:center;justify-content:center}
.lc72 .ro span svg{width:20px;height:20px}
.kr71 .cd .ic svg{width:22px;height:22px}
#drawer svg,.prnav svg,#prf .prr svg{stroke-linecap:round;stroke-linejoin:round}
.prnav button svg{width:24px;height:24px;flex:none;stroke-width:1.8}
#drawer button,#drawer a,.prnav button,.ib,.prr{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.ib{transition:transform .15s,background .2s}.ib:active{transform:scale(.9)}
</style><script>
(function(){
if(window.__h79)return;window.__h79=1;
var TK="anderla:judul79",Q="",HITS=null,ALL=false,FULL={},IDS=[],tm=0,LIM=10;
var EL=String.fromCharCode(8230);
function g(i){return document.getElementById(i)}
function norm(s){var o="",sp=false;s=String(s==null?"":s);for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c<=32){sp=true}else{if(sp&&o)o+=" ";sp=false;o+=s.charAt(i)}}return o}
function ov(){try{return JSON.parse(localStorage.getItem(TK)||"{}")}catch(e){return{}}}
function setov(o){try{localStorage.setItem(TK,JSON.stringify(o))}catch(e){}}
function pendek(t){t=norm(t)||"Obrolan";if(t.length<=30)return t;var c=t.slice(0,30),k=c.lastIndexOf(" ");if(k>14)c=c.slice(0,k);return c+EL}
function toast(m){var o=document.querySelector(".tt79");if(o)o.remove();var d=document.createElement("div");d.className="tt79";d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}
var ol=store.list;
store.list=async function(){
var items=await ol.apply(this,arguments),o=ov();
FULL={};IDS=[];
return items.map(function(it){
var f=o[it.id]||it.title||"Obrolan";
FULL[it.id]=norm(f);IDS.push(it.id);
var c={};for(var k in it)c[k]=it[k];c.title=pendek(f);return c})};
function rename(id){
if(g("rn79"))return;
var o=document.createElement("div");o.id="rn79";o.className="rn79";
o.innerHTML='<div class="bx"><h3>Judul obrolan</h3><input id="rni79" maxlength="60" placeholder="Beri judul singkat"><div class="bt"><button type="button" id="rnb79">Batal</button><button type="button" class="ok" id="rns79">Simpan</button></div></div>';
document.body.appendChild(o);
var inp=g("rni79");inp.value=FULL[id]||"";
setTimeout(function(){inp.focus();inp.select()},60);
function tutup(){o.remove()}
async function simpan(){
var v=norm(inp.value).slice(0,60);
if(!v){tutup();return}
var ok=false;
try{
if(store.mode==="db"){var r=await sb.from("conversations").update({title:v}).eq("id",id);ok=!r.error}
else{var a=store.lget(),c=a.filter(function(x){return x.id===id})[0];if(c){c.title=v;store.lset(a);ok=true}}
}catch(e){}
var m=ov();if(ok)delete m[id];else m[id]=v;setov(m);
tutup();toast("Judul disimpan");renderHist()}
g("rnb79").onclick=tutup;
g("rns79").onclick=simpan;
o.addEventListener("click",function(e){if(e.target===o)tutup()});
inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();simpan()}})}
async function isi(q){
HITS=null;
if(q.length<2)return;
var found={};
try{
if(store.mode==="db"){
var p="%"+q.split("%").join("").split("_").join("")+"%";
var r=await sb.from("messages").select("conversation_id").ilike("content",p).limit(100);
if(!r.error&&r.data)r.data.forEach(function(x){found[x.conversation_id]=1})}
else{
var lq=q.toLowerCase();
store.lget().forEach(function(c){if((c.messages||[]).some(function(m){return String(m.content).toLowerCase().indexOf(lq)>=0}))found[c.id]=1})}
}catch(e){}
if(norm(Q)===q)HITS=found}
function bar(h){
var s=g("hs79");
if(s){s.style.display=IDS.length?"":"none";return}
s=document.createElement("div");s.id="hs79";s.className="hs79";
s.innerHTML='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input id="hq79" type="search" placeholder="Cari obrolan" autocomplete="off" enterkeyhint="search"><button type="button" id="hx79" aria-label="Hapus pencarian" style="display:none"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
h.parentNode.insertBefore(s,h);
var inp=g("hq79"),x=g("hx79");
inp.addEventListener("input",function(){
Q=norm(inp.value);x.style.display=Q?"":"none";
olah();
clearTimeout(tm);
tm=setTimeout(async function(){var q=Q;await isi(q);if(q===Q)olah()},280)});
x.onclick=function(){inp.value="";Q="";HITS=null;x.style.display="none";olah()};
s.style.display=IDS.length?"":"none"}
function olah(){
var h=g("hist");if(!h)return;
bar(h);
var rows=h.querySelectorAll(".hi");
if(rows.length!==IDS.length)return;
Array.prototype.slice.call(h.querySelectorAll(".gh79,.more79,.nores79")).forEach(function(n){n.remove()});
var q=Q.toLowerCase(),last=null,total=0;
Array.prototype.forEach.call(rows,function(r,i){
var id=IDS[i];
if(!r.getAttribute("data-e79")){
r.setAttribute("data-e79","1");
var tr=r.querySelector(".ib");
if(tr){
var pb=document.createElement("button");pb.type="button";pb.className="ib ed79";pb.setAttribute("aria-label","Ganti judul");
pb.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
pb.onclick=function(ev){ev.stopPropagation();ev.preventDefault();rename(id)};
tr.parentNode.insertBefore(pb,tr)}
var tt=0,fl=false;
r.addEventListener("touchstart",function(ev){
if(ev.target.closest&&ev.target.closest(".ib"))return;
fl=false;clearTimeout(tt);tt=setTimeout(function(){fl=true;rename(id)},650)},{passive:true});
["touchend","touchmove","touchcancel"].forEach(function(n){r.addEventListener(n,function(){clearTimeout(tt)},{passive:true})});
r.addEventListener("click",function(ev){if(fl){ev.stopImmediatePropagation();ev.preventDefault();fl=false}},true);
r.addEventListener("contextmenu",function(ev){ev.preventDefault()})}
var m=!q||(FULL[id]||"").toLowerCase().indexOf(q)>=0||(HITS&&HITS[id]);
if(!m){r.style.display="none";return}
total++;
if(!q&&!ALL&&total>LIM){r.style.display="none";return}
r.style.display="";
var sm=r.querySelector("small"),lb=sm?norm(sm.textContent):"";
if(lb!==last){var hd=document.createElement("div");hd.className="gh79";hd.textContent=lb;h.insertBefore(hd,r);last=lb}});
var ar=h.querySelector(".arow");
if(q&&!total){var n=document.createElement("div");n.className="nores79";n.textContent="Tidak ada obrolan yang cocok";h.insertBefore(n,ar||null)}
if(!q&&total>LIM){
var b=document.createElement("button");b.type="button";b.className="more79";
b.textContent=ALL?"Tampilkan lebih sedikit":"Lihat semua ("+total+")";
b.onclick=function(){ALL=!ALL;olah()};
h.insertBefore(b,ar||null)}}
var orh=renderHist;
renderHist=async function(){
await orh.apply(this,arguments);
try{olah()}catch(e){}};
function SV(p){return '<svg class="i79" viewBox="0 0 24 24">'+p+"</svg>"}
var LV=[
'<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
'<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14z"/><path d="M5 19l8-8"/>',
'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
'<path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7z"/>'];
var KR=[
'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
'<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9.5h.01M15 9.5h.01"/>'];
function bersih(s){var o="";for(var ch of s){var c=ch.codePointAt(0);if(c>=0x1F000||(c>=0x2600&&c<=0x27BF)||c===0x2B50||c===0xFE0F)continue;o+=ch}return o.trim()}
function ikon(){
Array.prototype.forEach.call(document.querySelectorAll(".lc72"),function(c){
if(c.getAttribute("data-s79"))return;
var k=0;
Array.prototype.forEach.call(c.querySelectorAll(".ro span"),function(s,i){if(LV[i])s.innerHTML=SV(LV[i]);if(s.classList.contains("on"))k=i});
var b=c.querySelector(".bd");if(b)b.innerHTML=SV(LV[k]);
var nx=c.querySelector(".nx");if(nx)nx.textContent=bersih(nx.textContent);
c.setAttribute("data-s79","1")});
Array.prototype.forEach.call(document.querySelectorAll(".kr71 .cd"),function(bt,i){
var ic=bt.querySelector(".ic");
if(ic&&!ic.getAttribute("data-s79")){ic.innerHTML=SV(KR[i]||KR[0]);ic.setAttribute("data-s79","1")}})}
var rt=0;
new MutationObserver(function(){clearTimeout(rt);rt=setTimeout(ikon,40)}).observe(document.body,{childList:true,subtree:true});
ikon();
setTimeout(function(){try{renderHist()}catch(e){}},800);
})();
</script>`);
