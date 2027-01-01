// Ajakan pasang aplikasi
ADDON.push(`<style id="pwcss74">
.pw74{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 92px);z-index:9970;max-width:496px;margin:0 auto;padding:14px;border-radius:22px;background:#0b0d18;color:var(--fg);border:1px solid var(--line);box-shadow:0 10px 34px rgba(0,0,0,.5);transform:translateY(24px);opacity:0;transition:transform .3s,opacity .3s}
[data-theme="light"] .pw74{background:#fff}
.pw74.on{transform:none;opacity:1}
.pw74 .hd{display:flex;gap:12px;align-items:center}
.pw74 .hd img{width:44px;height:44px;flex:none;border-radius:12px}
.pw74 .hd b{display:block;font-size:15px}
.pw74 .hd span{display:block;font-size:13px;color:var(--muted);line-height:1.4;margin-top:2px}
.pw74 .bt{display:flex;gap:8px;margin-top:12px}
.pw74 .bt button{flex:1;padding:11px;border-radius:14px;border:1px solid var(--line);background:none;color:var(--fg);font:inherit;font-size:14.5px;font-weight:600;cursor:pointer}
.pw74 .bt button.p{background:linear-gradient(135deg,#f5f5f7,#c4c4ca);color:#111;border-color:transparent;font-weight:700}
</style><script>
(function(){
if(window.__pw74)return;window.__pw74=1;
function g(i){return document.getElementById(i)}
try{
if(!document.querySelector('link[rel="manifest"]')){
var l=document.createElement("link");l.rel="manifest";l.href="/manifest.webmanifest";document.head.appendChild(l)}
}catch(e){}
var dp=null;
var std=false;
try{std=(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)||window.navigator.standalone===true}catch(e){}
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent||"")&&!window.MSStream;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e});
window.addEventListener("appinstalled",function(){dp=null;try{localStorage.setItem("pw74",String(Date.now()+3650*86400000))}catch(e){}var b=g("pw74");if(b)b.remove()});
function boleh(){
try{var t=+localStorage.getItem("pw74")||0;return Date.now()>t}catch(e){return true}}
function tunda(h){try{localStorage.setItem("pw74",String(Date.now()+h*3600000))}catch(e){}}
function mas(){var i=document.querySelector("#vbtn img");return i?'<img alt="" src="'+i.src+'">':""}
async function pasang(){
if(dp){
try{dp.prompt();var r=await dp.userChoice;dp=null;if(r&&r.outcome==="accepted")tunda(24*3650);else tunda(24*7)}catch(e){}
return true}
return false}
function banner(){
if(std||g("pw74")||!boleh())return;
if(!dp&&!ios)return;
var q=g("q");if(!q||!q.offsetParent)return;
if(g("ck70")||g("jm70"))return;
var o=document.createElement("div");o.className="pw74";o.id="pw74";
o.innerHTML='<div class="hd">'+mas()+'<div><b>Pasang Anderla AI di HP</b><span>'+(ios?"Ketuk tombol Bagikan di browser, lalu pilih Tambah ke Layar Utama.":"Buka lebih cepat dari layar utama, tampil layar penuh seperti aplikasi.")+'</span></div></div><div class="bt"><button type="button" id="pn74">Nanti</button>'+(ios?"":'<button type="button" class="p" id="pp74">Pasang</button>')+"</div>";
document.body.appendChild(o);
setTimeout(function(){o.classList.add("on")},20);
function tutup(h){tunda(h);o.classList.remove("on");setTimeout(function(){o.remove()},320)}
g("pn74").onclick=function(){tutup(24*7)};
var pp=g("pp74");
if(pp)pp.onclick=async function(){o.remove();await pasang()};
if(ios)setTimeout(function(){if(g("pw74"))tutup(24*14)},12000)}
setTimeout(banner,25000);
function baris(){
var st=g("prSet");if(!st)return false;
if(std)return true;
if(!dp&&!ios)return false;
var ada=st.querySelectorAll("a span");
for(var i=0;i<ada.length;i++){if(ada[i].textContent==="Pasang aplikasi")return true}
var ref=st.querySelector('a[href="/syarat"]'),rr=ref?ref.parentNode:null;
var d=document.createElement("div");d.className="prr";
var a=document.createElement("a");a.href="#";a.innerHTML="<span>Pasang aplikasi</span><span>&rsaquo;</span>";
a.onclick=async function(e){
e.preventDefault();
if(!(await pasang())){alert(ios?"Ketuk tombol Bagikan di browser, lalu pilih Tambah ke Layar Utama.":"Buka menu browser, lalu pilih Pasang aplikasi atau Tambahkan ke layar utama.")}};
d.appendChild(a);
if(rr)st.insertBefore(d,rr);else st.appendChild(d);
return true}
var c=0,iv=setInterval(function(){c++;if(baris()||c>120)clearInterval(iv)},1000);
})();
</script>`);
