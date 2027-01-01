// Menu tekan lama (penyempurnaan)
ADDON.push(`<style>
#cl83:not(.g83){visibility:hidden}
#cl83{gap:8px}
#cl83 .bar83{align-items:center}
#cl83 .bar83 button.pl83{background:rgba(255,255,255,.14);font-size:22px;line-height:1;width:38px;height:38px;margin-left:4px}
#cl83 .pk83{display:grid;grid-template-columns:repeat(8,1fr);gap:0;width:min(330px,calc(100vw - 28px));max-height:250px;overflow-y:auto;padding:8px;border-radius:22px;background:#20222e;border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 26px rgba(0,0,0,.5)}
#cl83 .pk83 button{height:38px;border:0;background:none;font-size:23px;padding:0;border-radius:10px;color:#fff}
#cl83 .pk83 button:active{background:rgba(255,255,255,.15)}
#ngb .ngsh.m83{width:236px;padding:3px 0;border-radius:18px;transform:none}
#ngb .ngsh.m83 button{padding:12px 16px;font-size:15px}
#ngb .st83{color:#fbbf24;margin-right:3px}
#md83{position:absolute;inset:0;z-index:14;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(3,4,8,.66);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)}
#md83.on{display:flex}
#md83 .c83{width:100%;max-width:340px;max-height:80%;overflow-y:auto;padding:20px;border-radius:24px;background:#20222e;border:1px solid rgba(255,255,255,.16);color:#f5f5f5}
#md83 h3{margin:0 0 12px;font-size:18px}
#md83 .ln{display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14.5px}
#md83 .ln span:first-child{color:#aeb2bf;flex:none}
#md83 .ln span:last-child{text-align:right;word-break:break-word}
#md83 .it{padding:11px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14.5px}
#md83 .it small{display:block;color:#aeb2bf;margin-top:3px}
#md83 .it b{display:block;font-weight:400;word-break:break-word}
#md83 button.cl{display:block;width:100%;margin-top:14px;padding:13px;border-radius:99px;border:1px solid rgba(255,255,255,.22);background:none;color:#fff;font-size:15px}
#md83 button.rm{background:none;border:0;color:#ff8d8d;padding:4px 0;font-size:13px;margin-top:4px}
@keyframes pr83{0%{box-shadow:0 0 0 0 rgba(125,211,252,.7)}100%{box-shadow:0 0 0 14px rgba(125,211,252,0)}}
body.nw83 #ngb .nga{animation:pr83 1.6s infinite}
body.nw83 #ngb .ngs:after{content:"ketuk untuk Pesan";margin-left:6px;padding:1px 8px;border-radius:99px;background:rgba(125,211,252,.2);color:#bfe9ff;font-size:11.5px}
body.nw83 .ni[data-k=pesan]:after{content:"BARU";margin-left:8px;padding:2px 8px;border-radius:99px;background:#fff;color:#0a0c12;font-size:11px;font-weight:700}
#pm83{position:fixed;left:14px;right:14px;top:calc(env(safe-area-inset-top) + 84px);z-index:28;padding:16px;border-radius:24px;color:#fff;background:linear-gradient(135deg,rgba(40,44,64,.96),rgba(16,18,30,.97));border:1px solid rgba(125,211,252,.5);box-shadow:0 12px 36px rgba(0,0,0,.6),0 0 30px rgba(125,211,252,.18);animation:pm83 .5s cubic-bezier(.2,.9,.25,1)}
@keyframes pm83{from{opacity:0;transform:translateY(-16px) scale(.96)}to{opacity:1;transform:none}}
#pm83 .t{display:flex;align-items:center;gap:12px}
#pm83 .ic{width:46px;height:46px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#7dd3fc,#a78bfa);color:#0a0c12}
#pm83 .ic svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#pm83 b{display:block;font-size:16px}
#pm83 small{display:block;color:#c4c8d6;font-size:13px;margin-top:2px;line-height:1.35}
#pm83 .bt{display:flex;gap:8px;margin-top:12px}
#pm83 .bt button{flex:1;padding:11px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:none;color:#fff;font-size:14.5px;font-weight:600}
#pm83 .bt button.go{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:#fff}
</style>
<script>
(function(){
if(window.__g83)return;window.__g83=1;
function cp(a){return String.fromCodePoint.apply(null,[].concat(a))}
function ld(k){try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return{}}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
/* buang kotak cek lama */
new MutationObserver(function(){var n=document.body.children;for(var i=n.length-1;i>=0;i--){var d=n[i];if(d.tagName==="DIV"&&d.style&&d.style.zIndex>=99998&&/^(CEK 83|PESAN 83)/.test(d.textContent||""))d.remove()}}).observe(document.body,{childList:true});
var root=document.getElementById("ngb"),M=document.getElementById("ngM"),SH=document.getElementById("ngSh"),SC=document.getElementById("ngSc"),MN=document.getElementById("ngMn");
var ICS='<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
var ICI='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';
if(root&&M&&SH&&SC){
var RX=[cp(0x1F44D),cp([0x2764,0xFE0F]),cp(0x1F602),cp(0x1F62E),cp(0x1F622),cp(0x1F64F)];
var ALL=[];for(var c=0x1F600;c<=0x1F62F;c++)ALL.push(cp(c));
[0x1F44E,0x1F44F,0x1F64C,0x1F4AA,0x1F525,0x1F389,0x1F4AF,0x2728,0x1F4A1,0x1F440,0x1F914,0x1F92F,0x1F970,0x1F973,0x1F97A,0x1F911,0x1F926,0x1F937].forEach(function(x){ALL.push(cp(x))});
var DAY=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"],BLN=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function pd(n){return n<10?"0"+n:""+n}
function fmt(t){var d=new Date(t||Date.now());return DAY[d.getDay()]+", "+d.getDate()+" "+BLN[d.getMonth()]+" "+d.getFullYear()+" "+pd(d.getHours())+"."+pd(d.getMinutes())}
function mid(b){var m=b&&b._m;return m&&m.t?(m.r+"|"+m.t):null}
var RXK="anderla:rx83",STK="anderla:star83";
function chip(b){var k=mid(b);if(!k)return;var D=ld(RXK);var o=b.querySelector(".rxc83");if(o)o.remove();var e=D[k];b.classList.toggle("hr83",!!e);if(e){var c=el("span","rxc83",e);b.appendChild(c)}}
function mark(b){var k=mid(b);if(!k)return;var o=b.querySelector(".st83");if(o)o.remove();var S=ld(STK);if(S[k]){var tm=b.querySelector("time");if(tm)tm.insertBefore(el("span","st83",cp(0x2605)),tm.firstChild)}}
function scan(){var n=M.querySelectorAll(".ngb");for(var i=0;i<n.length;i++){if(n[i]._m&&!n[i]._s83){n[i]._s83=1;mark(n[i])}}}
new MutationObserver(scan).observe(M,{childList:true});scan();
/* modal */
var md=el("div");md.id="md83";root.appendChild(md);
md.onclick=function(e){if(e.target===md)md.classList.remove("on")};
function modal(title,fill){md.innerHTML="";var c=el("div","c83");c.appendChild(el("h3","",title));fill(c);var x=el("button","cl","Tutup");x.onclick=function(){md.classList.remove("on")};c.appendChild(x);md.appendChild(c);md.classList.add("on")}
function info(b){var m=b._m,k=mid(b),D=ld(RXK),S=ld(STK);
modal("Info pesan",function(c){
function ln(a,v){var r=el("div","ln");r.appendChild(el("span","",a));r.appendChild(el("span","",v));c.appendChild(r)}
ln("Pengirim",m.r==="user"?"Kamu":"Anderla AI");
ln("Waktu",fmt(m.t));
var w=String(m.c||"").trim().split(" ").filter(function(x){return x}).length;
ln("Panjang",String(m.c||"").length+" karakter, "+w+" kata");
if(m.r==="user")ln("Status","Terkirim ke Anderla AI");
ln("Reaksi",D[k]||"-");
ln("Berbintang",S[k]?"Ya":"Tidak")})}
function listStar(){var S=ld(STK),a=Object.keys(S).map(function(k){return S[k]}).sort(function(x,y){return (y.t||0)-(x.t||0)});
modal("Pesan berbintang",function(c){
if(!a.length){c.appendChild(el("p","","Belum ada. Tekan lama sebuah pesan lalu pilih Beri bintang."));return}
a.forEach(function(s){var it=el("div","it");it.appendChild(el("b","",String(s.c||"").slice(0,200)));it.appendChild(el("small","",(s.r==="user"?"Kamu":"Anderla AI")+" - "+fmt(s.t)));
var r=el("button","rm","Hapus bintang");r.onclick=function(){var S2=ld(STK);delete S2[s.k];sv(STK,S2);it.remove();var n=M.querySelectorAll(".ngb");for(var i=0;i<n.length;i++)if(mid(n[i])===s.k)mark(n[i])};it.appendChild(r);c.appendChild(it)})})}
if(MN&&!document.getElementById("sb83")){var sb2=document.createElement("button");sb2.type="button";sb2.id="sb83";sb2.innerHTML=ICS+"Pesan berbintang";sb2.onclick=function(e){e.stopPropagation();MN.classList.remove("on");listStar()};MN.insertBefore(sb2,MN.firstChild)}
/* menu tekan lama */
function build(){
var old=document.getElementById("cl83");if(old)old.remove();
var sel=M.querySelector(".ngb.sel");if(!sel||!sel._m)return;var k=mid(sel);if(!k)return;
var r=sel.getBoundingClientRect(),vh=root.clientHeight||window.innerHeight,isU=sel.classList.contains("u");
var box=el("div",isU?"u g83":"a g83");box.id="cl83";
var bar=el("div","bar83");
function pick(e){var D=ld(RXK);if(D[k]===e)delete D[k];else D[k]=e;sv(RXK,D);chip(sel);SC.click()}
RX.forEach(function(e){var b=el("button","",e);b.type="button";if(ld(RXK)[k]===e)b.className="on";b.onclick=function(ev){ev.stopPropagation();pick(e)};bar.appendChild(b)});
var pl=el("button","pl83","+");pl.type="button";pl.onclick=function(ev){ev.stopPropagation();var pk=el("div","pk83");ALL.forEach(function(e){var b=el("button","",e);b.type="button";b.onclick=function(ev2){ev2.stopPropagation();pick(e)};pk.appendChild(b)});bar.replaceWith(pk);SH.style.visibility="hidden";place()};
bar.appendChild(pl);box.appendChild(bar);
var cl=sel.cloneNode(true);cl.classList.remove("sel");cl.classList.remove("hr83");var x=cl.querySelector(".rxc83");if(x)x.remove();cl.style.width=r.width+"px";box.appendChild(cl);
if(isU)box.style.right=(root.clientWidth-r.right)+"px";else box.style.left=r.left+"px";
box.style.top="0px";root.appendChild(box);
/* tombol tambahan */
if(!SH.classList.contains("m83"))SH.classList.add("m83");SH.style.visibility="";
if(!SH.querySelector("[data-k83]")){
var sh=SH.querySelector("[data-a=sh]");
var st=document.createElement("button");st.type="button";st.setAttribute("data-k83","1");st.innerHTML=ICS+(ld(STK)[k]?"Hapus bintang":"Beri bintang");
st.onclick=function(){var S=ld(STK);if(S[k])delete S[k];else S[k]={k:k,c:sel._m.c,r:sel._m.r,t:sel._m.t};sv(STK,S);mark(sel)};
var inf=document.createElement("button");inf.type="button";inf.setAttribute("data-k83","1");inf.innerHTML=ICI+"Info";inf.onclick=function(){info(sel)};
if(sh){sh.after(st);st.after(inf)}else{SH.appendChild(st);SH.appendChild(inf)}}
place(r,isU)}
function place(r,isU){
var box=document.getElementById("cl83"),sel=M.querySelector(".ngb.sel");if(!box)return;
r=r||(sel?sel.getBoundingClientRect():null);if(!r)return;
isU=isU!==undefined?isU:box.classList.contains("u");
var vh=root.clientHeight||window.innerHeight,bh=box.getBoundingClientRect().height,vis=SH.style.visibility!=="hidden";
SH.style.bottom="auto";SH.style.right="auto";SH.style.left="auto";
var sh=vis?SH.getBoundingClientRect().height:0;
var barH=56,top=r.top-barH,total=bh+(vis?8+sh:0),lim=vh-total-14;top=Math.max(70,Math.min(top,lim));
box.style.top=top+"px";
var w=236,left=isU?(root.clientWidth-(root.clientWidth-r.right)-w):r.left;left=Math.max(12,Math.min(left,root.clientWidth-w-12));
SH.style.left=left+"px";SH.style.top=(top+bh+8)+"px"}
new MutationObserver(function(){
if(SH.classList.contains("on"))setTimeout(build,90);
else{var c=document.getElementById("cl83");if(c)c.remove();SH.removeAttribute("style");if(SH.classList.contains("m83"))SH.classList.remove("m83")}}).observe(SH,{attributes:true,attributeFilter:["class"]});
}
/* promosi */
function seen(){try{localStorage.setItem("anderla:pesan83","1")}catch(e){}document.body.classList.remove("nw83");var p=document.getElementById("pm83");if(p)p.remove()}
var isNew=true;try{isNew=localStorage.getItem("anderla:pesan83")!=="1"}catch(e){}
if(isNew)document.body.classList.add("nw83");
setInterval(function(){var o=document.getElementById("ms83");if(o&&o.classList.contains("on"))seen()},1200);
function popup(n){
var pr=ld("anderla:promo83"),now=Date.now();
if(localStorage.getItem("anderla:pesan83")==="1"||(pr.n||0)>=3||now-(pr.t||0)<6*3600000)return;
var busy=["ngb","ms83","prf"].some(function(i){var e=document.getElementById(i);return e&&e.classList.contains("on")});
if(busy||document.getElementById("pm83")){if(n<6)setTimeout(function(){popup(n+1)},5000);return}
sv("anderla:promo83",{n:(pr.n||0)+1,t:now});
var p=el("div");p.id="pm83";
p.innerHTML='<div class="t"><div class="ic"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg></div><div><b>Baru! Chat sesama pengguna</b><small>Kirim pesan, reaksi, dan kenalan dengan teman di Anderla AI. Buka lewat foto Anderla AI di halaman AI Chat.</small></div></div><div class="bt"><button type="button" class="no">Nanti</button><button type="button" class="go">Coba sekarang</button></div>';
document.body.appendChild(p);
p.querySelector(".no").onclick=function(){p.remove()};
p.querySelector(".go").onclick=function(){p.remove();if(window.openPesan)window.openPesan()};
setTimeout(function(){if(p.parentNode)p.remove()},14000)}
setTimeout(function(){try{sb.auth.getSession().then(function(r){if(r&&r.data&&r.data.session)popup(0)})}catch(e){}},4000);
})();
</script>`);
