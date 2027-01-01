// Halaman Profil
ADDON.push(`<script>
(function(){
if(window.__prf)return;window.__prf=1;
var st=document.createElement("style");
st.textContent=
".ni[data-k=set]{display:none!important}"
+"#prf{position:fixed;left:0;right:0;top:0;height:var(--vh,100%);z-index:30;display:none;flex-direction:column;background:radial-gradient(ellipse at 15% 0%,#2a2a2a 0%,rgba(42,42,42,0) 55%),radial-gradient(ellipse at 95% 60%,#2e2e30 0%,rgba(46,46,48,0) 45%),#050505;color:#f5f5f5}"
+"#prf.on{display:flex;animation:prIn .35s cubic-bezier(.2,.9,.25,1)}"
+"@keyframes prIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}"
+"#prf canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}"
+".prs{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:calc(env(safe-area-inset-top) + 16px) 14px 20px;-webkit-overflow-scrolling:touch}"
+".prs::-webkit-scrollbar{width:0}"
+".prh{display:flex;align-items:center;gap:14px;margin-bottom:16px}"
+".pra{width:76px;height:76px;border-radius:50%;flex:none;background:#111 center/cover no-repeat;border:2px solid rgba(255,255,255,.75);box-shadow:0 0 22px rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:700;overflow:hidden;position:relative}"
+".pra img{width:100%;height:100%;object-fit:cover}"
+".prn{min-width:0;flex:1}"
+".prn b{display:block;font-size:20px;line-height:1.2;word-break:break-word}"
+".prn small{display:flex;align-items:center;gap:7px;margin-top:5px;font-size:13.5px;color:#b8b8bc;word-break:break-all}"
+".prn small svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+".prc{position:relative;margin-bottom:14px;padding:16px;border-radius:22px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}"
+".prc h3{margin:0;font-size:13.5px;font-weight:600;color:#c8c8cc}"
+".prp{display:flex;align-items:center;gap:12px;margin-top:8px}"
+".prp svg{width:40px;height:40px;flex:none;fill:none;stroke:#fff;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}"
+".prp b{display:block;font-size:26px;line-height:1.1}"
+".prp span{font-size:13.5px;color:#b8b8bc}"
+".prk{position:absolute;right:14px;top:14px;display:flex;align-items:center;gap:7px;padding:5px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.3);font-size:12.5px}"
+".prk i{width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399}"
+".prk.off i{background:#8a8a90;box-shadow:none}"
+".prg{display:flex;margin-top:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,.14)}"
+".prg>div{flex:1;display:flex;gap:8px;align-items:center;min-width:0}"
+".prg>div+div{border-left:1px solid rgba(255,255,255,.14);padding-left:10px}"
+".prg svg{width:22px;height:22px;flex:none;fill:none;stroke:#e8e8ea;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+".prg small{display:block;font-size:11.5px;color:#a8a8ae}"
+".prg b{font-size:15px;white-space:nowrap}"
+".prbar{height:6px;border-radius:99px;background:rgba(255,255,255,.14);margin-top:12px;overflow:hidden}"
+".prbar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#fff,#bdbdc2);transition:width .6s}"
+".prbt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:14px;padding:13px;border:0;border-radius:14px;background:linear-gradient(135deg,#f5f5f7,#c4c4ca);color:#111;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer}"
+".prbt:active{transform:scale(.98)}"
+".prbt.ghost{background:transparent;color:#f5f5f5;border:1px solid rgba(255,255,255,.3)}"
+".prbt svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".prm{display:flex;gap:12px;align-items:flex-start}"
+".prm svg{width:34px;height:34px;flex:none;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+".prm b{font-size:18px}"
+".prm p{margin:4px 0 0;font-size:13.5px;color:#b8b8bc;line-height:1.4}"
+".prr{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 2px;border-top:1px solid rgba(255,255,255,.12);font-size:15.5px}"
+".prr:first-of-type{border-top:0}"
+".prr a{color:inherit;text-decoration:none;display:flex;justify-content:space-between;width:100%}"
+".prsw{width:50px;height:30px;border-radius:99px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);position:relative;cursor:pointer;padding:0;flex:none}"
+".prsw i{position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#bbb;transition:transform .25s,background .25s}"
+".prsw[aria-checked=true]{background:rgba(255,255,255,.3)}"
+".prsw[aria-checked=true] i{transform:translateX(20px);background:#fff}"
+".prsg{display:flex;border:1px solid rgba(255,255,255,.3);border-radius:99px;overflow:hidden}"
+".prsg button{border:0;background:transparent;color:#d0d0d4;font:inherit;font-size:14px;padding:7px 16px;cursor:pointer}"
+".prsg button.on{background:#f0f0f2;color:#111;font-weight:700}"
+".prx{width:100%;margin-top:6px;padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,.28);background:transparent;color:#ff8d8d;font:inherit;font-size:15.5px;font-weight:600;cursor:pointer}"
+".prnav{position:relative;z-index:2;flex:none;display:flex;align-items:flex-end;justify-content:space-around;padding:8px 6px calc(env(safe-area-inset-bottom) + 8px);background:rgba(12,12,13,.92);border-top:1px solid rgba(255,255,255,.16);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}"
+".prnav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:transparent;color:#a8a8ae;font:inherit;font-size:11.5px;cursor:pointer;padding:4px 0;position:relative}"
+".prnav button.on{color:#fff;font-weight:700}"
+".prnav button.on:after{content:'';position:absolute;bottom:-6px;width:36px;height:3px;border-radius:3px;background:#fff}"
+".prnav svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+".prnav .mid{flex:none;width:62px;height:62px;margin:-26px 6px 0;border-radius:50%;border:2px solid rgba(255,255,255,.8);background:#0a0a0a center/70% no-repeat;box-shadow:0 0 18px rgba(255,255,255,.25);padding:0}"
+".prnav .mid:after{display:none}";
document.head.appendChild(st);

var IC={
home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
reg:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7M17 11v8M13 15h8"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 15h3"/>',
spark:'<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
code:'<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>'};
function ic(k){return '<svg viewBox="0 0 24 24">'+IC[k]+'</svg>'}
var root=document.createElement("div");root.id="prf";
root.innerHTML=
'<canvas id="prC"></canvas>'
+'<div class="prs" id="prS">'
+'<div class="prh"><div class="pra" id="prA"></div><div class="prn"><b id="prN">Pengguna</b><small>'+ic("mail")+'<span id="prE"></span></small></div></div>'
+'<div class="prc" id="prP"><h3>Paket Anda Saat Ini</h3><span class="prk" id="prK"><i></i><span>Aktif</span></span>'
+'<div class="prp">'+ic("crown")+'<div><b id="prPn">Gratis</b><span id="prPd">Akses dasar Anderla AI</span></div></div>'
+'<div class="prg"><div>'+ic("cal")+'<div><small>Sisa Jatah Hari Ini</small><b id="prQ">-</b></div></div><div>'+ic("spark")+'<div><small>Berlaku Hingga</small><b id="prX">-</b></div></div></div>'
+'<div class="prbar"><i id="prQb"></i></div>'
+'<button type="button" class="prbt" id="prUp">'+ic("crown")+'Upgrade paket</button></div>'
+'<div class="prc" id="prMemC"><div class="prm">'+ic("code")+'<div><b>Member Pengembangan</b><p>Bantu membangun Anderla AI dengan berbagi data pertanyaan dan jawaban.</p></div></div><div id="prMem"><p style="margin:12px 0 0;font-size:13.5px;color:#a8a8ae">Fitur ini akan segera dibuka.</p></div></div>'
+'<div class="prc" id="prSet"><h3>Pengaturan</h3>'
+'<div class="prr"><span>Suara otomatis</span><button type="button" class="prsw" id="prSw" role="switch" aria-checked="true" aria-label="Suara otomatis"><i></i></button></div>'
+'<div class="prr"><span>Tampilan</span><div class="prsg" id="prSg"><button type="button" data-t="dark">Gelap</button><button type="button" data-t="light">Terang</button></div></div>'
+'<div class="prr"><a href="/syarat"><span>Syarat dan Ketentuan</span><span>&rsaquo;</span></a></div>'
+'<div class="prr"><a href="/privasi"><span>Kebijakan Privasi</span><span>&rsaquo;</span></a></div>'
+'<button type="button" class="prx" id="prOut">Keluar</button></div>'
+'</div>'
+'<nav class="prnav"><button type="button" data-n="home">'+ic("home")+'Beranda</button>'
+'<button type="button" data-n="set">'+ic("set")+'Pengaturan</button>'
+'<button type="button" class="mid" data-n="chat" aria-label="AI Chat" style="background-image:url(/apple-touch-icon.png)"></button>'
+'<button type="button" data-n="reg">'+ic("reg")+'Daftar Member</button>'
+'<button type="button" data-n="user" class="on">'+ic("user")+'Profil</button></nav>';
document.body.appendChild(root);
function g(i){return document.getElementById(i)}
function $q(s,r){return (r||document).querySelector(s)}

// bintang
var cv=g("prC"),cx=cv.getContext("2d"),stars=[],raf=0;
function sizeC(){cv.width=root.clientWidth||360;cv.height=root.clientHeight||640;stars=[];for(var i=0;i<60;i++)stars.push({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.2+.3,p:Math.random()*6.28,s:.4+Math.random()*1.2})}
function draw(t){cx.clearRect(0,0,cv.width,cv.height);for(var i=0;i<stars.length;i++){var s=stars[i];cx.globalAlpha=Math.max(.1,.35+.5*Math.sin(t/1000*s.s+s.p));cx.fillStyle="#fff";cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.283);cx.fill()}raf=requestAnimationFrame(draw)}

var NM={free:"Gratis",go:"Go",plus:"Plus"};
var DS={free:"Akses dasar Anderla AI",go:"Lebih banyak jatah dan AI Documents",plus:"Akses penuh untuk pengalaman terbaik"};
function dstr(iso){var d=new Date(iso);if(isNaN(d))return "-";var M=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];return d.getDate()+" "+M[d.getMonth()]+" "+d.getFullYear()}

function fillUser(){
var n=(g("uname")&&g("uname").textContent)||"Pengguna",e=(g("uemail")&&g("uemail").textContent)||"";
g("prN").textContent=n;g("prE").textContent=e;
var A=g("prA");A.innerHTML="";
var im=g("ava")?g("ava").querySelector("img"):null;
if(im&&im.src){var i2=document.createElement("img");i2.src=im.src;i2.referrerPolicy="no-referrer";A.appendChild(i2)}
else A.textContent=(n.trim().charAt(0)||"A").toUpperCase()}

async function fillPlan(){
var id="free",exp=null;
try{
var r=await sb.from("subscriptions").select("plan,expires_at").limit(1);
var s=r&&r.data&&r.data[0];
if(s&&s.expires_at&&new Date(s.expires_at).getTime()>Date.now()&&NM[s.plan]){id=s.plan;exp=s.expires_at}
}catch(e){}
g("prPn").textContent=NM[id];g("prPd").textContent=DS[id];
g("prX").textContent=exp?dstr(exp):"-";
g("prK").classList.toggle("off",id==="free");
g("prK").lastChild.textContent=id==="free"?"Gratis":"Aktif";
g("prUp").style.display=id==="plus"?"none":"flex";
try{
var t=await token();
if(t){var q=await fetch("/api/usage",{headers:{Authorization:"Bearer "+t}});
if(q.ok){var d=await q.json();var left=Math.max(0,d.limit-d.used);g("prQ").textContent=left+" / "+d.limit;g("prQb").style.width=Math.min(100,d.used/d.limit*100)+"%"}}
}catch(e){}}

function syncSet(){
var sw=g("swAuto");g("prSw").setAttribute("aria-checked",sw&&sw.getAttribute("aria-checked")==="false"?"false":"true");
var th=document.documentElement.getAttribute("data-theme")||"dark";
var b=g("prSg").querySelectorAll("button");for(var i=0;i<b.length;i++)b[i].classList.toggle("on",b[i].getAttribute("data-t")===th)}
g("prSw").onclick=function(){var sw=g("swAuto");if(sw)sw.click();setTimeout(syncSet,50)};
g("prSg").onclick=function(e){var b=e.target.closest("button");if(!b)return;var o=$q('#seg button[data-t="'+b.getAttribute("data-t")+'"]');if(o)o.click();setTimeout(syncSet,50)};
g("prOut").onclick=function(){shut(false);var l=g("logout");if(l)l.click()};
g("prUp").onclick=function(){shut(false);setTimeout(function(){if(window.openUpgrade)window.openUpgrade()},80)};

function open(sec){
try{closeDrawer()}catch(e){}
fillUser();syncSet();fillPlan();
root.classList.add("on");sizeC();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
try{history.pushState({prf:1},"")}catch(e){}
g("prS").scrollTop=0;
if(sec)setTimeout(function(){goTo(sec)},60);
try{document.dispatchEvent(new CustomEvent("prf:open"))}catch(e){}}
function shut(fromPop){
root.classList.remove("on");cancelAnimationFrame(raf);
if(!fromPop){try{if(history.state&&history.state.prf)history.back()}catch(e){}}}
window.addEventListener("popstate",function(){if(root.classList.contains("on"))shut(true)});
window.addEventListener("resize",function(){if(root.classList.contains("on"))sizeC()});
function goTo(sec){
var el=sec==="set"?g("prSet"):sec==="reg"?g("prMemC"):null;
var S=g("prS");
if(!el){S.scrollTo?S.scrollTo({top:0,behavior:"smooth"}):(S.scrollTop=0)}
else{var y=el.offsetTop-12;S.scrollTo?S.scrollTo({top:y,behavior:"smooth"}):(S.scrollTop=y)}}
root.querySelector(".prnav").onclick=function(e){
var b=e.target.closest("button");if(!b)return;
var n=b.getAttribute("data-n");
if(n==="home"){shut(false)}
else if(n==="chat"){shut(false);setTimeout(function(){if(window.openNgobrol)window.openNgobrol()},120)}
else if(n==="set")goTo("set");
else if(n==="reg")goTo("reg");
else goTo(null)};

document.addEventListener("click",function(e){
var b=e.target&&e.target.closest?e.target.closest(".ni"):null;
if(!b)return;
var k=b.getAttribute("data-k");
if(k!=="user"&&k!=="set")return;
e.stopImmediatePropagation();e.preventDefault();open(k==="set"?"set":null)},true);
window.openProfil=open;
})();

</script>`);
