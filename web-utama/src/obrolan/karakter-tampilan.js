// Karakter Anderla (tampilan)
ADDON.push(`<style id="krcss71">
.kr71{position:fixed;left:0;right:0;top:0;bottom:0;z-index:9992;background:#05060d;color:var(--fg);overflow:auto;-webkit-overflow-scrolling:touch}
[data-theme="light"] .kr71{background:#fff}
.kr71 .in{max-width:520px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 10px) 18px 40px}
.kr71 .bk{display:flex;align-items:center;gap:6px;border:0;background:none;color:inherit;font:inherit;font-size:16px;font-weight:600;padding:8px 0;cursor:pointer}
.kr71 h3{font-size:24px;margin:6px 0 4px}
.kr71 .sp{display:flex;gap:12px;align-items:center;margin:8px 0 16px}
.kr71 .sp img{width:54px;height:54px;flex:none}
.kr71 .sp p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.5}
.kr71 .cd{display:flex;gap:14px;align-items:center;width:100%;text-align:left;margin-bottom:10px;padding:14px;border-radius:18px;border:1px solid var(--line);background:none;color:var(--fg);font:inherit;cursor:pointer}
.kr71 .cd b{display:block;font-size:12px}
.kr71 .cd .ic{flex:none;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:rgba(255,255,255,.08)}
.kr71 .cd .tx b{display:block;font-size:16px;font-weight:700}
.kr71 .cd .tx span{display:block;margin-top:2px;font-size:13px;color:var(--muted);line-height:1.45}
.kr71 .cd.on{border-color:transparent;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12}
.kr71 .cd.on .tx span{color:#3b4150}
.kr71 .cd.on .ic{background:rgba(0,0,0,.08)}
.kr71 .ms{margin-top:6px;font-size:13.5px;color:var(--muted);min-height:20px;text-align:center}
</style><script>
(function(){
if(window.__kr71)return;window.__kr71=1;
var K=[
["","Standar Anderla",0x2728,"Seimbang dan serbaguna, seperti biasa."],
["curhat","Teman Curhat",0x1FAF6,"Pendengar hangat. Mengakui perasaanmu dulu, tanpa menggurui."],
["guru","Guru",0x1F393,"Menjelaskan sabar, langkah demi langkah, lengkap dengan latihan."],
["coding","Mentor Coding",0x1F4BB,"Ringkas dan praktis. Kode lengkap, alasan jelas, praktik terbaik."],
["santai","Teman Santai",0x1F60E,"Gaul tapi sopan. Singkat, akrab, sedikit bercanda."]];
function g(i){return document.getElementById(i)}
function mas(){var i=document.querySelector("#vbtn img");return i?'<img alt="" src="'+i.src+'">':""}
async function api(b){
var t=await token();
var r=await fetch("/api/karakter",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(b||{})});
var d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal");return d}
function buka(){
if(g("kr71"))return;
var o=document.createElement("div");o.className="kr71";o.id="kr71";
o.innerHTML='<div class="in"><button class="bk" id="kx71" type="button">&lsaquo; Kembali</button><h3>Karakter Anderla</h3><div class="sp">'+mas()+'<p>Pilih gaya Anderla saat membalas. Kamu bisa menggantinya kapan saja.</p></div><div id="kl71"></div><div class="ms" id="km71"></div></div>';
document.body.appendChild(o);
g("kx71").onclick=function(){o.remove()};
function gambar(d){
var l=g("kl71");l.innerHTML="";
K.forEach(function(k){
var b=document.createElement("button");b.type="button";b.className="cd"+((d.karakter||"")===k[0]?" on":"");
b.innerHTML='<span class="ic">'+String.fromCodePoint(k[2])+'</span><span class="tx"><b>'+k[1]+'</b><span>'+k[3]+'</span></span>';
b.onclick=async function(){
try{var r=await api({aksi:"set",v:k[0]});gambar(r);g("km71").textContent=k[0]?"Karakter diganti ke "+k[1]+".":"Kembali ke Standar Anderla."}catch(e){g("km71").textContent=e.message}};
l.appendChild(b)})}
api({}).then(gambar).catch(function(e){g("km71").textContent=e.message})}
function baris(){
var st=g("prSet");if(!st)return false;
var ada=st.querySelectorAll("a span");
for(var i=0;i<ada.length;i++){if(ada[i].textContent==="Karakter Anderla")return true}
var ref=st.querySelector('a[href="/syarat"]'),rr=ref?ref.parentNode:null;
var d=document.createElement("div");d.className="prr";
var a=document.createElement("a");a.href="#";a.innerHTML="<span>Karakter Anderla</span><span>&rsaquo;</span>";
a.onclick=function(e){e.preventDefault();buka()};
d.appendChild(a);
if(rr)st.insertBefore(d,rr);else st.appendChild(d);
return true}
var c=0,iv=setInterval(function(){c++;if(baris()||c>60)clearInterval(iv)},500);
window.bukaKarakter=buka;
})();
</script>`);
