// Menu tekan lama
ADDON.push(`<style>
#ngb .ngsc.on{background:rgba(3,4,8,.62);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)}
#ngb .ngsh{left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 14px);padding:4px 0;border-radius:22px;background:#20222e;border:1px solid rgba(255,255,255,.16);box-shadow:0 8px 26px rgba(0,0,0,.5);transform:translateY(140%)}
#ngb .ngsh.on{transform:none}
#ngb .ngsh .pv{display:none}
#ngb .ngsh button{flex-direction:row-reverse;justify-content:space-between;border-radius:0;padding:15px 20px;font-size:16px;border-bottom:1px solid rgba(255,255,255,.08)}
#ngb .ngsh button:last-child{border-bottom:0}
#ngb .ngb{position:relative}
#ngb .ngb.hr83{margin-bottom:14px}
#ngb .rxc83{position:absolute;bottom:-14px;left:16px;padding:1px 8px;border-radius:99px;background:#1b1d29;border:1px solid rgba(255,255,255,.28);font-size:15px;line-height:1.5}
#ngb .ngb.u .rxc83{left:auto;right:16px}
#cl83{position:absolute;z-index:9;display:flex;flex-direction:column;gap:10px}
#cl83.u{align-items:flex-end}
#cl83 .ngb{max-width:100%;margin:0;animation:none}
#cl83 .bar83{display:flex;gap:2px;padding:6px 8px;border-radius:99px;background:#20222e;border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 26px rgba(0,0,0,.5)}
#cl83 .bar83 button{width:42px;height:42px;border-radius:50%;border:0;background:none;font-size:25px;padding:0;color:#fff}
#cl83 .bar83 button.on{background:rgba(125,211,252,.28)}
</style><script>
(function(){
if(window.__f83)return;window.__f83=1;
var root=document.getElementById("ngb"),M=document.getElementById("ngM"),SH=document.getElementById("ngSh"),SC=document.getElementById("ngSc");
if(!root||!M||!SH||!SC)return;
function cp(a){return String.fromCodePoint.apply(null,[].concat(a))}
var RX=[cp(0x1F44D),cp([0x2764,0xFE0F]),cp(0x1F602),cp(0x1F62E),cp(0x1F622),cp(0x1F64F)];
var KEY="anderla:rx83",DB={};
try{DB=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){DB={}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function mid(b){var m=b&&b._m;return m&&m.t?(m.r+"|"+m.t):null}
function chip(b){
var k=mid(b);if(!k)return;
var old=b.querySelector(".rxc83");if(old)old.remove();
var e=DB[k];b.classList.toggle("hr83",!!e);
if(e){var c=document.createElement("span");c.className="rxc83";c.textContent=e;b.appendChild(c)}}
function scan(){var n=M.querySelectorAll(".ngb");for(var i=0;i<n.length;i++){var b=n[i];if(b._m&&!b._r83){b._r83=1;chip(b)}}}
new MutationObserver(scan).observe(M,{childList:true});scan();
function close(){var c=document.getElementById("cl83");if(c)c.remove()}
function open(){
close();
var sel=M.querySelector(".ngb.sel");if(!sel||!sel._m)return;
var k=mid(sel);if(!k)return;
var r=sel.getBoundingClientRect(),vh=root.clientHeight||window.innerHeight;
var box=document.createElement("div");box.id="cl83";box.className=sel.classList.contains("u")?"u":"a";
var bar=document.createElement("div");bar.className="bar83";
RX.forEach(function(e){var b=document.createElement("button");b.type="button";b.textContent=e;if(DB[k]===e)b.className="on";
b.onclick=function(ev){ev.stopPropagation();if(DB[k]===e)delete DB[k];else DB[k]=e;save();chip(sel);SC.click()};bar.appendChild(b)});
box.appendChild(bar);
var cl=sel.cloneNode(true);cl.classList.remove("sel");var x=cl.querySelector(".rxc83");if(x)x.remove();cl.classList.remove("hr83");cl.style.width=r.width+"px";
box.appendChild(cl);
if(box.className==="u"){box.style.right=(root.clientWidth-r.right)+"px"}else{box.style.left=r.left+"px"}
box.style.top="0px";root.appendChild(box);
var h=box.getBoundingClientRect().height,sh=SH.getBoundingClientRect().height;
var top=r.top-56;var lim=vh-sh-28-h;top=Math.max(70,Math.min(top,lim));
box.style.top=top+"px"}
new MutationObserver(function(){if(SH.classList.contains("on"))setTimeout(open,30);else close()}).observe(SH,{attributes:true,attributeFilter:["class"]});
})();
</script>`);
