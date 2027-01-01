// Label uji coba
// Saat Uji Coba aktif, ikon fitur Go/Plus tetap diberi label "Free -N" (N = sisa hari, diatur di admin).
ADDON.push(`<script>
(function(){
if(window.__tr113d)return;window.__tr113d=1;
var N=0,busy=false;
function lab(host,txt){
var t=host.querySelector(".ptag");
if(!t){t=document.createElement("span");t.className="ptag";host.appendChild(t)}
if(t.textContent!==txt)t.textContent=txt}
function go(){
if(!N||busy)return;
busy=true;
try{
var txt="Free -"+N;
var dr=document.getElementById("drawer"),nav=dr&&dr.querySelector(".nav");
if(nav)["code","learn","docs"].forEach(function(k){var b=nav.querySelector('.ni[data-k="'+k+'"]');if(b)lab(b,txt)});
var pd=document.getElementById("pDoc");if(pd)lab(pd,txt);
var hm=document.getElementById("hmenu");
if(hm){
var lk=hm.querySelector('button[data-k="lock"]');if(lk&&!lk.querySelector("em"))lab(lk,txt);
var ar=hm.querySelector('button[data-k="arch"]');if(ar&&(ar.textContent||"").indexOf("Batal")<0)lab(ar,txt)}
}catch(e){}
busy=false}
fetch("/api/trial",{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){
if(d&&d.active&&d.left){N=d.left;go();
try{new MutationObserver(function(){go()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
setInterval(go,1500)}}).catch(function(){});
})();
</script>`);
