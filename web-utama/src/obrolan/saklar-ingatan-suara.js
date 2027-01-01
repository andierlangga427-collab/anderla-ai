// Saklar ingatan, arti, dan suara
ADDON.push(`<style id="tt75css">
.tt75{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 96px);transform:translate(-50%,12px);max-width:86vw;padding:11px 16px;border-radius:14px;background:#fff;color:#0a0c12;font-size:14px;font-weight:600;line-height:1.4;box-shadow:0 8px 26px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:99999;text-align:center}
.tt75.on{opacity:1;transform:translate(-50%,0)}
</style><script>
(function(){
if(window.__sw75)return;window.__sw75=1;
var tm=0;
function g(i){return document.getElementById(i)}
function toast(t){
var o=g("tt75");
if(!o){o=document.createElement("div");o.id="tt75";o.className="tt75";document.body.appendChild(o)}
o.textContent=t;o.classList.add("on");
clearTimeout(tm);tm=setTimeout(function(){o.classList.remove("on")},3200)}
function set(b,on){b.setAttribute("aria-checked",on?"true":"false")}
async function post(url,body){
var t=await token();
var r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(body)});
var d=null;try{d=await r.json()}catch(e){}
if(!r.ok)throw new Error((d&&d.error)||("Gagal ("+r.status+")"));
return d}
async function ingatan(b){
var on=b.getAttribute("aria-checked")==="true";
set(b,!on);
try{
var d=await post("/api/memori",{aksi:on?"off":"on"});
set(b,!!d.aktif);
toast(d.aktif?"Ingatan dinyalakan":"Ingatan dimatikan")}
catch(e){set(b,on);toast("Ingatan gagal diubah: "+e.message)}}
async function arti(b){
var on=b.getAttribute("aria-checked")==="true";
set(b,!on);
try{
var d=await post("/api/pref",{k:"arti",v:on?"":"1"});
set(b,!!d.arti);
toast(d.arti?"Arti Indonesia ditampilkan":"Arti Indonesia disembunyikan")}
catch(e){set(b,on);toast("Pengaturan gagal diubah: "+e.message)}}
function suara(p){
var s=g("swAuto");
if(!s){toast("Saklar suara tidak ditemukan. Muat ulang halaman.");return}
var sebelum=s.classList.contains("on");
s.click();
setTimeout(function(){
var on=s.classList.contains("on");
s.setAttribute("aria-checked",on?"true":"false");
p.setAttribute("aria-checked",on?"true":"false");
toast(on?"Suara otomatis menyala":"Suara otomatis dimatikan");
if(on===sebelum)toast("Saklar suara tidak berubah. Muat ulang halaman lalu coba lagi.")},120)}
document.addEventListener("click",function(e){
var b=e.target&&e.target.closest?e.target.closest("#sw64,#sw65,#prSw"):null;
if(!b)return;
e.stopPropagation();e.preventDefault();
if(b.id==="sw64")ingatan(b);
else if(b.id==="sw65")arti(b);
else suara(b)},true);
})();
</script>`);
