// Pusat Keamanan (tampilan)
ADMIN_ADDON.push(`
(function(){
if(window.__sek81)return;window.__sek81=1;
var $=function(i){return document.getElementById(i)};
var GRUP="https://chat.whatsapp.com/LINK_GRUP";
var HOME=[-5.14,119.41];
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function p2(n){return n<10?"0"+n:""+n}
function wita(sec){return new Date(sec*1000+8*3600000)}
function fjam(sec){var d=wita(sec);return p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())+":"+p2(d.getUTCSeconds())}
function ftgl(sec){var d=wita(sec);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+" "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())+" WITA"}
function ago(sec){var s=Math.floor(Date.now()/1000)-sec;if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" menit lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"}
var RG=null;try{RG=new Intl.DisplayNames(["id"],{type:"region"})}catch(e){}
function negara(c){if(!c)return "";try{return RG?(RG.of(c)||c):c}catch(e){return c}}
function lokasi(x){var a=[];if(x.city)a.push(x.city);if(x.country)a.push(negara(x.country));return a.join(", ")||"lokasi tidak diketahui"}
function maskIp(ip){ip=String(ip||"");if(ip.indexOf(".")>0){var p=ip.split(".");p[3]="xxx";return p.join(".")}if(ip.indexOf(":")>0){var q=ip.split(":");return q.slice(0,3).join(":")+":xxxx"}return ip}
var SV=["","RENDAH","SEDANG","TINGGI","KRITIS"],SC=["","#35c8ff","#ffb020","#ff7a45","#ff2638"];
var IC={
sek:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'};
var css=document.createElement("style");
css.textContent=""
+".tabs{padding:6px 10px calc(env(safe-area-inset-bottom) + 6px)}"
+".tabs div{gap:2px}"
+".tabs .tb{min-width:0;height:56px;padding:0 2px;font-size:11px;letter-spacing:0;white-space:nowrap;gap:4px;border-radius:14px}"
+".tabs .tb svg{width:22px;height:22px;stroke-width:1.8}"
+".tabs .tb.hid81{display:none}"
+".tabs .tb.on{background:linear-gradient(180deg,rgba(110,162,255,.22),rgba(110,162,255,.06));box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}"
+".tb .dt81,.nv .dt81{position:absolute;top:7px;left:calc(50% + 8px);width:9px;height:9px;border-radius:50%;background:#ff2638;box-shadow:0 0 0 2px #0a0f1e;display:none}"
+".nv .dt81{position:static;margin-left:auto;display:none}"
+"body.al81 .dt81{display:block;animation:bl81 .9s ease-in-out infinite}"
+".sh81{position:fixed;left:0;right:0;top:0;bottom:0;z-index:25;background:rgba(3,5,14,.6);display:flex;align-items:flex-end;justify-content:center}"
+".sh81 .bx{width:min(100%,520px);padding:16px 14px calc(env(safe-area-inset-bottom) + 84px);border-radius:24px 24px 0 0;background:#0e1530;border:1px solid var(--line);animation:up81 .25s both}"
+"@keyframes up81{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}"
+".sh81 h4{margin:0 0 12px;font-size:13px;letter-spacing:.14em;color:var(--mut);text-transform:uppercase}"
+".sh81 .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}"
+".sh81 .gr button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 6px;border-radius:16px;border:1px solid var(--line);background:#121a38;color:var(--fg);font-size:12.5px;cursor:pointer}"
+".sh81 .gr button.on{border-color:var(--ac);background:#1a2447}"
+".sh81 .gr svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+"#fr81{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9998;pointer-events:none;display:none;border:5px solid #ff2638;box-shadow:inset 0 0 70px rgba(255,38,56,.6)}"
+"body.al81 #fr81{display:block;animation:bl81 .9s ease-in-out infinite}"
+"@keyframes bl81{0%,100%{opacity:1}50%{opacity:.12}}"
+"#bn81{position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top) + 10px);z-index:9999;display:none;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#7a0a16,#c2152a);color:#fff;border:1px solid rgba(255,255,255,.35);box-shadow:0 10px 40px rgba(255,38,56,.45)}"
+"body.al81 #bn81{display:block}body.sek81 #bn81{display:none}"
+"#bn81 b{display:block;font-size:15px;letter-spacing:.04em}#bn81 span{display:block;font-size:13px;opacity:.92;margin:2px 0 10px}"
+"#bn81 .r{display:flex;gap:8px;flex-wrap:wrap}#bn81 button{height:36px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.45);background:rgba(0,0,0,.25);color:#fff;font-size:13px;font-weight:600;cursor:pointer}"
+".s81{--g:#35e0a1;--r:#ff2638;--a:#ffb020;--c:#35c8ff;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}"
+".s81 .hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;padding:18px 16px;margin:6px 0 12px;border-radius:20px;border:1px solid rgba(53,224,161,.35);background:radial-gradient(120% 140% at 0% 0%,rgba(53,224,161,.16),rgba(10,15,30,.2) 60%),#0b1226}"
+".s81 .hero.waspada{border-color:rgba(255,176,32,.45);background:radial-gradient(120% 140% at 0% 0%,rgba(255,176,32,.16),rgba(10,15,30,.2) 60%),#0b1226}"
+".s81 .hero.bahaya{border-color:rgba(255,38,56,.65);background:radial-gradient(120% 140% at 0% 0%,rgba(255,38,56,.28),rgba(10,15,30,.2) 60%),#0b1226}"
+".s81 .ring{flex:none;width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--g);border:2px solid currentColor;box-shadow:0 0 0 0 currentColor;animation:pl81 2s infinite}"
+".s81 .hero.waspada .ring{color:var(--a)}.s81 .hero.bahaya .ring{color:var(--r);animation-duration:.9s}"
+"@keyframes pl81{0%{box-shadow:0 0 0 0 rgba(53,224,161,.45)}100%{box-shadow:0 0 0 16px rgba(53,224,161,0)}}"
+".s81 .ring svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+".s81 .hero small{display:block;font-size:10.5px;letter-spacing:.2em;color:var(--mut)}"
+".s81 .hero h2{margin:4px 0 2px;font-size:22px;letter-spacing:.06em;color:var(--g)}.s81 .hero.waspada h2{color:var(--a)}.s81 .hero.bahaya h2{color:var(--r)}"
+".s81 .hero p{margin:0;font-size:12px;color:var(--mut);font-family:system-ui,sans-serif}"
+".s81 .kp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}"
+".s81 .kp div{padding:13px 14px;border-radius:16px;border:1px solid rgba(53,200,255,.18);background:#0c1430}"
+".s81 .kp b{display:block;font-size:26px;font-variant-numeric:tabular-nums}.s81 .kp small{display:block;margin-top:2px;font-size:10.5px;letter-spacing:.12em;color:var(--mut);text-transform:uppercase}"
+".s81 .kp .rd b{color:var(--r)}.s81 .kp .am b{color:var(--a)}.s81 .kp .gn b{color:var(--g)}"
+".s81 .cd{padding:14px;margin-bottom:12px;border-radius:18px;border:1px solid rgba(53,200,255,.18);background:#0b1228}"
+".s81 .cd h3{margin:0 0 10px;font-size:11.5px;letter-spacing:.18em;color:var(--c);text-transform:uppercase;display:flex;align-items:center;gap:8px}"
+".s81 .cd h3:before{content:'';width:7px;height:7px;border-radius:50%;background:var(--g);box-shadow:0 0 8px var(--g)}"
+".s81 canvas{display:block;width:100%;border-radius:12px;background:#070c1c;border:1px solid rgba(53,200,255,.12)}"
+".s81 .lg{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:11px;color:var(--mut)}.s81 .lg i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}"
+".s81 .loc{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px dashed rgba(255,255,255,.08);font-size:12px}"
+".s81 .loc span:last-child{color:var(--mut);white-space:nowrap}"
+".s81 .sc{margin:14px 2px 8px;font-size:11.5px;letter-spacing:.18em;color:var(--mut);text-transform:uppercase}"
+".s81 .inc{position:relative;padding:13px 14px;margin-bottom:10px;border-radius:16px;border:1px solid rgba(255,255,255,.1);border-left:4px solid var(--sc);background:#0c1430}"
+".s81 .inc.selesai{opacity:.55}"
+".s81 .inc.alarm{animation:bd81 1s ease-in-out infinite}"
+"@keyframes bd81{0%,100%{box-shadow:0 0 0 0 rgba(255,38,56,0)}50%{box-shadow:0 0 18px 2px rgba(255,38,56,.55)}}"
+".s81 .inc .hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}"
+".s81 .tg{padding:2px 8px;border-radius:6px;font-size:10px;font-weight:700;letter-spacing:.1em;color:#05070f;background:var(--sc)}"
+".s81 .inc b{font-size:13.5px;font-family:system-ui,sans-serif}.s81 .inc small{display:block;color:var(--mut);font-size:11px;margin-top:2px}"
+".s81 .inc .mt{margin:8px 0;font-size:12px;color:#c9d2f5;word-break:break-all}"
+".s81 .inc .ac{display:flex;gap:6px;flex-wrap:wrap}"
+".s81 .bt{height:34px;padding:0 12px;border-radius:10px;border:1px solid rgba(53,200,255,.35);background:rgba(53,200,255,.08);color:#d8e6ff;font:inherit;font-size:12px;cursor:pointer}"
+".s81 .bt.rd{border-color:rgba(255,38,56,.55);background:rgba(255,38,56,.12);color:#ffb3ba}.s81 .bt.gn{border-color:rgba(53,224,161,.5);background:rgba(53,224,161,.1);color:#aef0d4}"
+".s81 select.bt{padding:0 8px}"
+".s81 .term{max-height:230px;overflow:auto;font-size:11.5px;line-height:1.7;color:#8ff0c8;background:#050913;border-radius:12px;padding:10px;border:1px solid rgba(53,224,161,.15)}"
+".s81 .term .b{color:#ff8a94}.s81 .term .o{color:#8ff0c8}.s81 .term .t{color:#6f7da8}"
+".s81 .none{padding:18px;text-align:center;color:var(--mut);font-size:12.5px;font-family:system-ui,sans-serif}"
+".s81 .row2{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 16px}"
+".m81{position:fixed;left:0;top:0;right:0;bottom:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,5,14,.82)}"
+".m81 .bx{width:min(100%,420px);max-height:90vh;overflow:auto;padding:18px;border-radius:20px;background:#0e1530;border:1px solid rgba(53,200,255,.3);color:#e8ecff}"
+".m81 h3{margin:0 0 8px;font-size:16px}.m81 p{margin:0 0 10px;font-size:12.5px;color:#9aa6d4;line-height:1.5}"
+".m81 textarea{width:100%;box-sizing:border-box;min-height:230px;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:#070c1c;color:#d8e6ff;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;resize:vertical}"
+".m81 .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.m81 .r button{flex:1;min-width:120px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#18224a;color:#fff;font-size:13px;font-weight:600;cursor:pointer}"
+".m81 .r .wa{background:#1f9d55;border-color:transparent}";
document.head.appendChild(css);
var fr=document.createElement("div");fr.id="fr81";document.body.appendChild(fr);
var bn=document.createElement("div");bn.id="bn81";bn.innerHTML='<b id="bt81">BAHAYA</b><span id="bs81"></span><div class="r"><button type="button" id="bl81">Lihat</button><button type="button" id="bd81">Diamkan</button><button type="button" id="bm81">Bisukan</button></div>';
document.body.appendChild(bn);

/* ---------- suara alarm ---------- */
var AC=null,muted=false,alT=0,tlT=0,ST=null,cur=false,lastJ="",titleOrig=document.title;
try{muted=localStorage.getItem("adm81mute")==="1"}catch(e){}
function audio(){
if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
if(AC&&AC.state==="suspended"){try{AC.resume()}catch(e){}}
return AC}
["click","touchstart","keydown"].forEach(function(ev){document.addEventListener(ev,audio,{passive:true})});
function tik(){
var c=AC;if(!c||c.state!=="running")return false;
for(var i=0;i<4;i++){
var t=c.currentTime+i*0.16,o=c.createOscillator(),g=c.createGain();
o.type="square";o.frequency.value=1900;
g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.22,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+0.07);
o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+0.09)}
return true}
function getar(){try{if(navigator.vibrate)navigator.vibrate([120,80,120,80,120])}catch(e){}}
function alarmOn(on){
document.body.classList.toggle("al81",!!on);
clearInterval(alT);clearInterval(tlT);
if(on){
var k=function(){if(!muted){tik();getar()}};
k();alT=setInterval(k,1500);
var f=false;tlT=setInterval(function(){f=!f;document.title=f?"(!) BAHAYA - Anderla Admin":titleOrig},900)}
else document.title=titleOrig}
function setMute(m){muted=m;try{localStorage.setItem("adm81mute",m?"1":"0")}catch(e){}$("bm81").textContent=m?"Bunyikan":"Bisukan";var x=$("bz81");if(x)x.textContent=m?"Bunyi alarm: MATI":"Bunyi alarm: AKTIF"}
$("bm81").textContent=muted?"Bunyikan":"Bisukan";

/* ---------- komunikasi ---------- */
async function api(path,opt){
opt=opt||{};opt.headers=Object.assign({"X-Admin":"1"},opt.headers||{});
if(opt.body&&typeof opt.body!=="string"){opt.body=JSON.stringify(opt.body);opt.headers["Content-Type"]="application/json"}
opt.credentials="same-origin";
var r=await fetch(path,opt),d={};try{d=await r.json()}catch(e){}
if(!r.ok)throw new Error(d.error||"Gagal ("+r.status+")");
return d}
function aksi(b){return api("/api/sec/aksi",{method:"POST",body:b})}
var toastT;function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove("on")},3000)}

/* ---------- peta ---------- */
var POLY=[
[-168,66,-156,71,-125,70,-95,72,-85,70,-82,66,-94,60,-93,57,-85,55,-80,52,-78,62,-68,59,-62,57,-56,52,-60,48,-66,45,-70,43,-74,40,-76,36,-81,31,-80,26,-84,30,-90,29,-94,29,-97,26,-97,22,-95,19,-91,19,-87,21,-88,16,-84,15,-83,11,-80,9,-78,9,-80,7,-83,8,-86,12,-92,14,-96,16,-101,18,-105,20,-110,27,-113,31,-115,30,-112,25,-117,32,-121,35,-124,40,-124,47,-128,51,-133,56,-140,60,-148,61,-153,58,-160,56,-164,60,-166,62],
[-55,60,-44,60,-40,65,-22,70,-20,76,-30,83,-60,82,-72,78,-60,70,-52,65],
[-118,70,-105,73,-100,70,-110,68],[-80,73,-65,68,-62,66,-75,64,-90,70],
[-77,8,-72,12,-63,10,-55,6,-50,0,-44,-2,-35,-5,-35,-9,-39,-15,-41,-22,-48,-26,-53,-34,-58,-38,-62,-41,-65,-45,-68,-50,-69,-54,-74,-52,-74,-45,-73,-37,-71,-30,-70,-18,-76,-14,-81,-6,-80,-2,-78,2],
[-17,21,-13,28,-6,35,10,37,11,33,20,31,32,31,34,28,38,20,43,12,51,12,48,5,40,-3,40,-11,35,-20,33,-26,28,-33,20,-35,18,-32,14,-23,12,-14,13,-6,9,-1,9,4,4,6,-4,5,-8,4,-13,8,-17,14],
[-9,37,-9,43,-2,44,-4,48,2,51,5,53,8,55,10,58,5,59,5,62,14,68,25,71,31,70,40,67,44,68,60,69,70,73,80,73,100,77,112,74,130,72,150,71,170,70,180,68,180,65,170,60,163,58,156,51,150,59,143,59,137,54,140,48,135,43,130,42,129,35,126,35,126,38,122,40,118,39,122,37,120,32,122,30,120,26,116,22,110,21,108,17,108,13,106,9,104,9,101,13,100,8,103,1,101,3,98,9,98,16,94,17,92,22,88,22,85,20,80,15,78,8,73,17,72,21,67,24,62,25,57,26,56,27,50,30,48,30,50,26,56,26,56,24,59,22,52,16,43,13,39,21,35,28,34,31,36,36,30,36,27,37,26,40,24,38,22,36,20,39,19,42,16,41,18,40,16,38,12,42,9,44,6,43,3,43,0,39,-1,37,-5,36],
[-5,50,1,51,2,53,-2,56,-3,58.5,-6,58,-5,55,-3,54,-5,52],[-10,52,-6,52,-6,55,-9,54],[-24,64,-14,64,-14,66,-22,66],
[130,33,135,34,140,35,141,39,142,41,140,40,139,38,136,36,132,35],[140,42,145,43,145,45,142,45],[120,22,122,25,121,25],
[95,5.5,98,4,104,-1,106,-5.5,104,-5.8,100,-2,96,2],[105.5,-6.5,108,-6.5,111,-6.5,114.5,-7.5,114,-8.7,110,-8,106,-7],
[109,1.5,110,-1,111,-3,114,-4,116,-3.5,117,1,119,5,116,7,113,3.5],[119,-5,120,-3,119,0,121,1,125,1.5,123,0,122,-1,123,-4,121,-4.5],
[131,-1,135,-3,138,-8,141,-9,150,-10,147,-6,145,-4,141,-2.5,135,-1],[115,-8.5,119,-8.5,123,-9,127,-8.5,124,-10,119,-9.5],
[120,18,122,18,122,14,124,13,121,13],[122,8,126,9,126,6,124,6],
[114,-22,122,-18,130,-12,136,-12,137,-16,142,-11,146,-19,153,-25,153,-30,150,-37,145,-39,140,-38,135,-34,131,-31,124,-33,115,-34,115,-30],
[145,-41,148,-41,147,-43],[172,-34,178,-38,175,-41,173,-41],[172,-41,174,-42,171,-46,167,-46],[44,-25,47,-25,50,-15,49,-12,44,-17]];
var LAND=null;
function inPoly(x,y,p){var c=false;for(var i=0,j=p.length-2;i<p.length;j=i,i+=2){var xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c}
function land(){
if(LAND)return LAND;LAND=[];
for(var la=82;la>=-58;la-=3.2)for(var lo=-178;lo<=178;lo+=3.2){
for(var k=0;k<POLY.length;k++){if(inPoly(lo,la,POLY[k])){LAND.push([lo,la]);break}}}
return LAND}
var MAPREQ=0;
function drawMap(cv,geo){
if(!cv)return;
var W=cv.clientWidth||320,H=Math.round(W*0.5),dpr=Math.min(2,window.devicePixelRatio||1);
cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+"px";
var g=cv.getContext("2d");g.scale(dpr,dpr);
var px=function(lo){return (lo+180)/360*W},py=function(la){return (82-la)/140*H};
var dots=land(),pts=geo.filter(function(x){return x.lat!=null&&x.lon!=null});
var id=++MAPREQ,t0=Date.now();
function frame(){
if(id!==MAPREQ||!document.body.contains(cv))return;
var t=(Date.now()-t0)/1000;
g.clearRect(0,0,W,H);
g.fillStyle="rgba(53,200,255,.28)";
for(var i=0;i<dots.length;i++){g.beginPath();g.arc(px(dots[i][0]),py(dots[i][1]),1.15,0,6.283);g.fill()}
var hx=px(HOME[1]),hy=py(HOME[0]);
pts.forEach(function(p,i){
var x=px(p.lon),y=py(p.lat),bad=p.bad>0,col=bad?"255,38,56":"53,224,161";
if(bad){
var cx=(x+hx)/2,cy=Math.min(y,hy)-Math.abs(x-hx)*0.28-8;
g.strokeStyle="rgba(255,38,56,.35)";g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,hx,hy);g.stroke();
var u=((t*0.35+i*0.13)%1),a=1-u,bx=a*a*x+2*a*u*cx+u*u*hx,by=a*a*y+2*a*u*cy+u*u*hy;
g.fillStyle="rgba(255,120,130,.95)";g.beginPath();g.arc(bx,by,2.2,0,6.283);g.fill()}
var r=3+Math.min(5,Math.log(1+p.n)*1.1),pu=(t*0.9+i*0.2)%1;
g.strokeStyle="rgba("+col+","+(0.7*(1-pu))+")";g.lineWidth=1.4;g.beginPath();g.arc(x,y,r+pu*13,0,6.283);g.stroke();
g.fillStyle="rgba("+col+",.95)";g.beginPath();g.arc(x,y,r,0,6.283);g.fill()});
var hp=(t*0.7)%1;
g.strokeStyle="rgba(53,200,255,"+(0.8*(1-hp))+")";g.lineWidth=1.4;g.beginPath();g.arc(hx,hy,4+hp*14,0,6.283);g.stroke();
g.fillStyle="#35c8ff";g.beginPath();g.arc(hx,hy,3.6,0,6.283);g.fill();
g.fillStyle="rgba(200,225,255,.9)";g.font="10px ui-monospace,monospace";g.fillText("ANDERLA",Math.min(W-52,hx+7),hy-6);
requestAnimationFrame(frame)}
frame()}

/* ---------- laporan ---------- */
var SARAN={
"Brute force login admin":["Blokir IP penyerang (tombol Blokir IP).","Pastikan kata sandi admin panjang dan unik; ganti lewat Lupa kata sandi bila ragu.","Cek Catatan kegiatan: apakah ada login berhasil dari IP yang sama.","Aktifkan batas percobaan login di Supabase (Authentication > Rate Limits)."],
"Menebak banyak akun admin":["Blokir IP penyerang.","Pastikan ADMIN_EMAILS hanya berisi email yang memang perlu.","Pertimbangkan membatasi akses admin lewat Cloudflare Access atau daftar IP."],
"Login admin berhasil setelah banyak kegagalan":["Anggap kata sandi bocor: ganti kata sandi admin SEKARANG.","Cabut semua sesi admin (Supabase > Authentication > Users).","Periksa Catatan kegiatan: apa saja yang dilakukan setelah login itu.","Blokir IP terkait."],
"Login admin dari negara baru":["Pastikan itu benar kamu (VPN atau jaringan baru).","Jika bukan: ganti kata sandi, cabut sesi, dan blokir IP."],
"Probing API admin tanpa izin":["Blokir IP.","Pertimbangkan aturan Cloudflare WAF untuk jalur /api/."],
"Pemindaian celah situs":["Blokir IP.","Aktifkan Bot Fight Mode dan Managed Rules di Cloudflare.","Pastikan tidak ada berkas atau rute sensitif yang terbuka."],
"Menebak kode peluncuran":["Ganti Secret LAUNCH_BYPASS sekarang.","Blokir IP."],
"Banjir permintaan (DoS)":["Nyalakan Under Attack Mode di Cloudflare bila berlanjut.","Blokir IP atau ASN penyerang.","Turunkan sementara jatah akun baru."],
"Pendaftaran akun massal":["Aktifkan CAPTCHA/Turnstile di Supabase Authentication.","Batasi pendaftaran per IP.","Tinjau dan hapus akun palsu di Supabase."]};
function saran(k){
if(k.indexOf("SIMULASI")===0)return ["Ini hanya simulasi untuk uji alarm. Tidak ada tindakan."];
for(var s in SARAN){if(k.indexOf(s)===0)return SARAN[s]}
return ["Periksa kejadian di Catatan kegiatan.","Blokir IP bila terbukti berbahaya."]}
function laporan(i){
var L=["LAPORAN INSIDEN KEAMANAN - ANDERLA AI","",
"No. Insiden : SEC-"+String(10000+i.id).slice(1),
"Waktu       : "+ftgl(i.at),
"Jenis       : "+i.kind,
"Tingkat     : "+SV[i.sev],
"Sumber      : "+(i.ip&&i.ip!=="-"?maskIp(i.ip)+" ("+lokasi(i)+")":"banyak sumber / tidak ada IP"),
"Jumlah      : "+i.n+" kejadian",
"Status      : "+i.status.toUpperCase(),
"Tindakan otomatis: alarm admin menyala dan kejadian dicatat"];
if(i.note)L.push("Catatan admin: "+i.note);
L.push("","Saran penanganan untuk Tim IT:");
saran(i.kind).forEach(function(s,k){L.push((k+1)+". "+s)});
L.push("","(Dibuat otomatis oleh Pusat Keamanan Anderla AI)");
return L.join(String.fromCharCode(10))}
function modal(html){var o=document.createElement("div");o.className="m81";o.innerHTML='<div class="bx">'+html+'</div>';document.body.appendChild(o);o.close=function(){o.remove()};return o}
function lapor(i){
var tx=laporan(i);
var o=modal('<h3>Laporan siap kirim</h3><p>Ketuk Kirim ke WhatsApp lalu pilih grup Tim IT. Alamat IP sengaja disamarkan di laporan.</p><textarea id="tx81" readonly></textarea><div class="r"><button class="wa" type="button" id="kw81">Kirim ke WhatsApp</button><button type="button" id="ks81">Salin</button><button type="button" id="kg81">Buka grup Tim IT</button><button type="button" id="kx81">Tutup</button></div>');
$("tx81").value=tx;
$("kw81").onclick=function(){window.open("https://wa.me/?text="+encodeURIComponent(tx),"_blank")};
$("ks81").onclick=function(){try{navigator.clipboard.writeText(tx);toast("Laporan disalin")}catch(e){$("tx81").select();toast("Tekan lama untuk menyalin")}};
$("kg81").onclick=function(){window.open(GRUP,"_blank")};
$("kx81").onclick=function(){o.close()}}
function catatan(i){
var o=modal('<h3>Catatan penanganan</h3><p>Tulis hasil riset atau perbaikan Tim IT.</p><textarea id="cn81" maxlength="500" style="min-height:120px"></textarea><div class="r"><button type="button" id="cs81">Simpan</button><button type="button" id="cx81">Batal</button></div>');
$("cn81").value=i.note||"";
$("cx81").onclick=function(){o.close()};
$("cs81").onclick=async function(){try{await aksi({aksi:"catatan",id:i.id,note:$("cn81").value});o.close();toast("Catatan disimpan");poll(true)}catch(e){toast(e.message)}}}
function blokir(i){
var o=modal('<h3>Blokir IP '+esc(i.ip)+'</h3><p>Alamat ini tidak bisa lagi masuk ke web admin. Pilih lama blokir.</p><div class="r"><button type="button" data-j="1">1 jam</button><button type="button" data-j="24">24 jam</button><button type="button" data-j="168">7 hari</button><button type="button" id="bx81">Batal</button></div>');
$("bx81").onclick=function(){o.close()};
Array.prototype.forEach.call(o.querySelectorAll("[data-j]"),function(b){b.onclick=async function(){
try{await aksi({aksi:"blokir",ip:i.ip,jam:+b.getAttribute("data-j"),alasan:i.kind});o.close();toast("IP diblokir");poll(true)}catch(e){toast(e.message);o.close()}}})}

/* ---------- halaman ---------- */
function bars(b){
var mx=1;b.forEach(function(x){if(x.n>mx)mx=x.n});
var s='<svg viewBox="0 0 240 70" width="100%" height="70" preserveAspectRatio="none">';
b.forEach(function(x,i){
var h=Math.max(2,x.n/mx*60),hb=x.n?x.bad/x.n*h:0;
s+='<rect x="'+(i*10+1)+'" y="'+(66-h)+'" width="8" height="'+h+'" rx="2" fill="#35e0a1" opacity=".55"/>';
if(hb>0)s+='<rect x="'+(i*10+1)+'" y="'+(66-hb)+'" width="8" height="'+hb+'" rx="2" fill="#ff2638"/>'});
return s+'</svg><div class="lg"><span><i style="background:#35e0a1"></i>Normal</span><span><i style="background:#ff2638"></i>Mencurigakan</span><span>24 jam terakhir &rarr; sekarang</span></div>'}
function incHtml(i){
var al=i.status==="baru"&&!i.ack&&i.sev>=3;
var h='<div class="inc '+i.status+(al?" alarm":"")+'" style="--sc:'+SC[i.sev]+'"><div class="hd"><span class="tg">'+SV[i.sev]+'</span><b>'+esc(i.kind)+'</b></div>'
+'<small>SEC-'+String(10000+i.id).slice(1)+' &middot; '+ago(i.last_at)+' &middot; mulai '+ftgl(i.at)+'</small>'
+'<div class="mt">'+(i.ip&&i.ip!=="-"?esc(i.ip)+' &middot; '+esc(lokasi(i))+' &middot; ':'')+esc(i.n)+' kejadian'+(i.note?'<br>Catatan: '+esc(i.note):'')+'</div>'
+'<div class="ac"><select class="bt" data-id="'+i.id+'" data-a="st"><option value="baru"'+(i.status==="baru"?" selected":"")+'>Baru</option><option value="ditangani"'+(i.status==="ditangani"?" selected":"")+'>Ditangani</option><option value="selesai"'+(i.status==="selesai"?" selected":"")+'>Selesai</option></select>'
+'<button class="bt gn" data-id="'+i.id+'" data-a="lp" type="button">Laporan WA</button>'
+'<button class="bt" data-id="'+i.id+'" data-a="cn" type="button">Catatan</button>'
+(i.ip&&i.ip!=="-"&&i.sim!==1?'<button class="bt rd" data-id="'+i.id+'" data-a="bl" type="button">Blokir IP</button>':'')
+(al?'<button class="bt" data-id="'+i.id+'" data-a="ak" type="button">Diamkan alarm</button>':'')+'</div></div>';
return h}
var KL={login_ok:["o","login admin berhasil"],login_gagal:["b","login admin GAGAL"],login_banjir:["b","login admin dibatasi (terlalu sering)"],api_ditolak:["b","akses API ditolak"],pindai:["b","pemindaian rute situs"],bypass_salah:["b","tebak kode peluncuran"],banjir:["b","banjir permintaan"]};
function render(){
var d=ST;if(!d)return;
var c=$("main81");if(!c||c.style.display==="none")return;
var L=d.level,T={aman:["SISTEM AMAN","Tidak ada ancaman aktif. Pemantauan berjalan."],waspada:["WASPADA","Ada kejadian mencurigakan, belum mendesak."],bahaya:["BAHAYA","Ada ancaman yang perlu ditangani segera."]}[L];
var h='<div class="s81"><div class="hero '+L+'"><div class="ring">'+IC.sek+'</div><div><small>PUSAT KEAMANAN &middot; PANTAU 24 JAM</small><h2>'+T[0]+'</h2><p>'+T[1]+' <span id="ts81">Diperbarui '+fjam(d.now)+'</span></p></div></div>'
+'<div class="kp"><div class="'+(d.open?"rd":"gn")+'"><b>'+d.open+'</b><small>Insiden terbuka</small></div><div class="'+(d.gagal?"am":"gn")+'"><b>'+d.gagal+'</b><small>Login gagal 24 jam</small></div><div><b>'+d.ip_unik+'</b><small>IP unik 24 jam</small></div><div><b>'+d.blokir.length+'</b><small>IP diblokir</small></div></div>';
h+='<div class="cd"><h3>Peta ancaman</h3><canvas id="mp81"></canvas><div class="lg"><span><i style="background:#ff2638"></i>Mencurigakan</span><span><i style="background:#35e0a1"></i>Normal</span><span><i style="background:#35c8ff"></i>Server Anderla</span></div>';
var gg=d.geo.slice().sort(function(a,b){return b.bad-a.bad||b.n-a.n}).slice(0,6);
if(!gg.length)h+='<div class="none">Belum ada kejadian yang tercatat dengan lokasi.</div>';
gg.forEach(function(x){h+='<div class="loc"><span>'+esc(lokasi(x))+'</span><span>'+x.n+' aktivitas &middot; '+x.bad+' curiga</span></div>'});
h+='</div>';
h+='<div class="cd"><h3>Aktivitas 24 jam</h3>'+bars(d.bars)+'</div>';
h+='<div class="sc">Insiden ('+d.incidents.length+')</div>';
if(!d.incidents.length)h+='<div class="cd"><div class="none">Belum ada insiden. Sistem akan membuatnya otomatis bila ada serangan.</div></div>';
d.incidents.forEach(function(i){h+=incHtml(i)});
h+='<div class="sc">Log langsung</div><div class="cd"><div class="term">';
if(!d.feed.length)h+='<span class="t">menunggu kejadian...</span>';
d.feed.forEach(function(f){var k=KL[f.kind]||["o",f.kind];h+='<div><span class="t">'+fjam(f.at)+'</span> <span class="'+k[0]+'">'+esc(k[1])+'</span> '+esc(f.ip)+' '+esc(f.country||"")+(f.actor?' <span class="t">'+esc(f.actor)+'</span>':'')+'</div>'});
h+='</div></div>';
if(d.blokir.length){h+='<div class="sc">IP diblokir</div><div class="cd">';d.blokir.forEach(function(b){h+='<div class="loc"><span>'+esc(b.ip)+'</span><span>sampai '+ftgl(b.until)+' <button class="bt" data-ip="'+esc(b.ip)+'" data-a="ub" type="button">Buka</button></span></div>'});h+='</div>'}
var sn={};d.sensors.forEach(function(s){sn[s.kind]=s.n});
h+='<div class="sc">Sensor</div><div class="cd"><div class="loc"><span>Login web admin</span><span style="color:#35e0a1">AKTIF</span></div><div class="loc"><span>Pendaftaran akun massal</span><span style="color:#35e0a1">AKTIF</span></div><div class="loc"><span>Pemindaian / tebak kode / banjir di web utama</span><span style="color:'+((sn.pindai||sn.bypass_salah||sn.banjir)?"#35e0a1":"#ffb020")+'">'+((sn.pindai||sn.bypass_salah||sn.banjir)?"AKTIF":"belum terpasang (langkah 82)")+'</span></div></div>';
h+='<div class="row2"><button class="bt" id="bz81" type="button">'+(muted?"Bunyi alarm: MATI":"Bunyi alarm: AKTIF")+'</button><button class="bt rd" id="bs81x" type="button">Uji alarm (simulasi)</button><button class="bt" id="bh81" type="button">Hapus simulasi</button><button class="bt gn" id="bg81" type="button">Buka grup Tim IT</button></div></div>';
c.innerHTML=h;
drawMap($("mp81"),d.geo);
$("bz81").onclick=function(){setMute(!muted);audio()};
$("bs81x").onclick=async function(){audio();try{await aksi({aksi:"tes"});poll(true)}catch(e){toast(e.message)}};
$("bh81").onclick=async function(){try{await aksi({aksi:"hapus_simulasi"});poll(true)}catch(e){toast(e.message)}};
$("bg81").onclick=function(){window.open(GRUP,"_blank")};
Array.prototype.forEach.call(c.querySelectorAll("[data-a]"),function(b){
var a=b.getAttribute("data-a"),id=+b.getAttribute("data-id"),i=d.incidents.filter(function(x){return x.id===id})[0];
if(a==="st")b.onchange=async function(){try{await aksi({aksi:"status",id:id,status:b.value});poll(true)}catch(e){toast(e.message)}};
else b.onclick=async function(){
try{
if(a==="lp"&&i)lapor(i);
else if(a==="cn"&&i)catatan(i);
else if(a==="bl"&&i)blokir(i);
else if(a==="ak"){await aksi({aksi:"ack",id:id});poll(true)}
else if(a==="ub"){await aksi({aksi:"buka_blokir",ip:b.getAttribute("data-ip")});poll(true)}
}catch(e){toast(e.message)}}})}

/* ---------- pemantauan 24 jam ---------- */
function bannerUi(d){
var on=!!(d&&d.alarm);
var was=document.body.classList.contains("al81");
if(on!==was)alarmOn(on);
if(on){
var x=d.alarm_items[0],mo=d.alarm_items.length>1?" (+"+(d.alarm_items.length-1)+" lainnya)":"";
$("bt81").textContent="BAHAYA: "+(SV[x.sev]||"")+" - "+x.kind;
$("bs81").textContent=(x.ip&&x.ip!=="-"?x.ip+" - "+negara(x.country):"banyak sumber")+" - "+x.n+" kejadian"+mo+(AC&&AC.state==="running"||muted?"":" - ketuk layar untuk mengaktifkan bunyi")}}
async function poll(force){
var app=$("app");if(!app||app.classList.contains("hide"))return;
try{
var d=await api("/api/sec/status");
ST=d;bannerUi(d);
var j=JSON.stringify([d.level,d.incidents,d.blokir,d.bars,d.geo,d.feed,d.gagal,d.ip_unik,d.open]);
if(cur&&(force||j!==lastJ)){
var ae=document.activeElement,c=$("main81");
if(force||!(ae&&c&&c.contains(ae)&&/INPUT|TEXTAREA/.test(ae.tagName))){lastJ=j;render()}}
else if(cur){var t=$("ts81");if(t)t.textContent="Diperbarui "+fjam(d.now)}
}catch(e){if(cur){var c2=$("main81");if(c2&&!ST)c2.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}}
setInterval(function(){poll(false)},10000);
setTimeout(function(){poll(true)},1500);
$("bl81").onclick=function(){bukaSek()};
$("bd81").onclick=async function(){try{await aksi({aksi:"ack_semua"});poll(true)}catch(e){toast(e.message)}};
$("bm81").onclick=function(){setMute(!muted);audio()};

/* ---------- tab Keamanan + navigasi ---------- */
function cont(){var c=$("main81");if(!c){c=document.createElement("div");c.id="main81";c.className="wrap";c.style.display="none";$("main").parentNode.insertBefore(c,$("main").nextSibling)}return c}
function allTabs(){return Array.prototype.slice.call(document.querySelectorAll(".tabs .tb,.nv[data-t]"))}
function bukaSek(){
cur=true;lastJ="";document.body.classList.add("sek81");
allTabs().forEach(function(x){x.classList.toggle("on",x.getAttribute("data-t")==="sek")});
var tt=$("ttl");if(tt)tt.textContent="Keamanan";
var m63=$("main63");if(m63)m63.style.display="none";
$("main").style.display="none";var c=cont();c.style.display="block";
if(ST)render();else c.innerHTML='<div class="empty">Memuat...</div>';
poll(true);syncMore();window.scrollTo(0,0)}
function tutupSek(){cur=false;document.body.classList.remove("sek81");var c=$("main81");if(c)c.style.display="none"}
var PRIM=["sum","ord","usr","sek"];
function buatTab(){
var tb=document.querySelector('.tabs .tb[data-t="usr"]'),nv=document.querySelector('.nv[data-t="usr"]');
if(tb&&!document.querySelector('.tabs .tb[data-t="sek"]')){
var b=tb.cloneNode(false);b.className="tb";b.setAttribute("data-t","sek");b.innerHTML=IC.sek+'Keamanan<i class="dt81"></i>';b.onclick=bukaSek;
tb.parentNode.insertBefore(b,tb.nextSibling)}
if(nv&&!document.querySelector('.nv[data-t="sek"]')){
var n=nv.cloneNode(false);n.className="nv";n.setAttribute("data-t","sek");n.innerHTML=IC.sek+'Keamanan<i class="dt81"></i>';n.onclick=bukaSek;
nv.parentNode.insertBefore(n,nv.nextSibling)}}
function rapikan(){
var bar=document.querySelector(".tabs div");if(!bar||bar.querySelector(".more81"))return;
Array.prototype.forEach.call(bar.querySelectorAll(".tb"),function(t){if(PRIM.indexOf(t.getAttribute("data-t"))<0)t.classList.add("hid81")});
var m=document.createElement("button");m.type="button";m.className="tb more81";m.innerHTML=IC.more+"Lainnya";
m.onclick=function(){sheet()};bar.appendChild(m);
new MutationObserver(syncMore).observe(bar,{subtree:true,attributes:true,attributeFilter:["class"]})}
function syncMore(){
var m=document.querySelector(".more81");if(!m)return;
var on=false;Array.prototype.forEach.call(document.querySelectorAll(".tabs .tb.hid81"),function(t){if(t.classList.contains("on"))on=true});
m.classList.toggle("on",on)}
function sheet(){
if(document.querySelector(".sh81"))return;
var o=document.createElement("div");o.className="sh81";
var h='<div class="bx"><h4>Menu lainnya</h4><div class="gr">';
var hid=Array.prototype.slice.call(document.querySelectorAll(".tabs .tb.hid81"));
hid.forEach(function(t,i){h+='<button type="button" data-i="'+i+'" class="'+(t.classList.contains("on")?"on":"")+'">'+t.innerHTML.replace(/<span[^>]*class="bd[^>]*>.*?<[/]span>/g,"")+"</button>"});
h+='</div></div>';o.innerHTML=h;document.body.appendChild(o);
o.onclick=function(e){if(e.target===o)o.remove()};
Array.prototype.forEach.call(o.querySelectorAll("[data-i]"),function(b){b.onclick=function(){o.remove();hid[+b.getAttribute("data-i")].click()}})}
document.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target.closest(".tb,.nv[data-t]"):null;
if(t&&!t.classList.contains("more81")&&t.getAttribute("data-t")!=="sek"&&cur)tutupSek();
else if(e.target&&e.target.closest&&e.target.closest("#rf")&&cur)bukaSek()},true);
buatTab();rapikan();
setTimeout(function(){buatTab();rapikan()},1200);
})();
`);
