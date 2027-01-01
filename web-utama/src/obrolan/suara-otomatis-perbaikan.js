// Perbaikan suara otomatis
ADDON.push(`<script>
(function(){
if(window.__sw75c)return;window.__sw75c=1;
var KEY="anderla:autoread",lastUser=0,tm=0;
var awalMati=false;
try{awalMati=localStorage.getItem(KEY)==="0"}catch(e){}
function g(i){return document.getElementById(i)}
function nyala(){try{return localStorage.getItem(KEY)!=="0"}catch(e){return true}}
function toast(t){
var o=g("tt75");
if(!o){o=document.createElement("div");o.id="tt75";o.className="tt75";document.body.appendChild(o)}
o.textContent=t;o.classList.add("on");
clearTimeout(tm);tm=setTimeout(function(){o.classList.remove("on")},3200)}
function sinkron(){
var p=g("prSw");
if(p)p.setAttribute("aria-checked",nyala()?"true":"false");
var th=document.documentElement.getAttribute("data-theme")||"dark";
var s=g("prSg");
if(s){var b=s.querySelectorAll("button");for(var i=0;i<b.length;i++)b[i].classList.toggle("on",b[i].getAttribute("data-t")===th)}}
["pointerdown","touchstart","click","keydown"].forEach(function(e){
window.addEventListener(e,function(){lastUser=Date.now()},true)});
window.addEventListener("click",function(e){
var t=e.target;if(!t||!t.closest)return;
var sw=t.closest("#prSw");
if(sw&&!g("swAuto")){
e.stopImmediatePropagation();e.preventDefault();
var baru=!nyala();
try{localStorage.setItem(KEY,baru?"1":"0")}catch(x){}
if(!baru){try{if(window.TTS&&TTS.stop)TTS.stop()}catch(x){}}
sinkron();
toast(baru?(awalMati?"Suara otomatis menyala. Muat ulang halaman agar aktif.":"Suara otomatis menyala"):"Suara otomatis dimatikan");
return}
var tb=t.closest("#prSg button");
if(tb&&!g("seg")){
var th=tb.getAttribute("data-t");
try{
if(typeof applyTheme==="function")applyTheme(th);else document.documentElement.setAttribute("data-theme",th);
try{savedTheme=th}catch(x){}
localStorage.setItem("anderla:theme",th)}catch(x){}
sinkron()}},true);
function bungkus(){
if(!window.TTS||!TTS.speak||TTS.__w75)return false;
var asli=TTS.speak;
TTS.speak=function(t,o){
try{
if(!nyala()&&o&&o.btn&&Object.keys(o).length===1&&Date.now()-lastUser>700)return}catch(x){}
return asli.apply(this,arguments)};
TTS.__w75=1;return true}
document.addEventListener("prf:open",function(){setTimeout(sinkron,0)});
var c=0,iv=setInterval(function(){c++;var a=bungkus();sinkron();if(a&&c>6)clearInterval(iv);if(c>40)clearInterval(iv)},500);
})();
</script>`);
