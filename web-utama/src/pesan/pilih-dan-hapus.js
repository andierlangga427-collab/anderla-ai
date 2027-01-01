// Pilih lalu hapus banyak pesan
// Tekan lama pesan -> menu -> "Pilih". Ketuk pesan lain untuk menambah pilihan, lalu Hapus.
ADDON.push(`<script>
(function(){
if(window.__pl113)return;window.__pl113=1;
var SEL={},ON=false,BAR=null;
function cnt(){var n=0,k;for(k in SEL)n++;return n}
function mark(){
var h=document.getElementById("th83");if(!h)return;
var ws=h.querySelectorAll(".mw[data-id]");
for(var i=0;i<ws.length;i++){
var id=ws[i].getAttribute("data-id");
var on=ON&&!!SEL[id];
if(ws[i].classList.contains("sel113")!==on)ws[i].classList.toggle("sel113",on)}}
function allMine(){
var h=document.getElementById("th83"),ok=true,k;
for(k in SEL){var w=h&&h.querySelector('.mw[data-id="'+k+'"]');if(!w||!w.classList.contains("me")||w.querySelector(".bb.del")){ok=false}}
return ok}
function paint(){
if(!BAR)return;
var n=cnt();
BAR.querySelector(".n113").textContent=n+" dipilih";
BAR.querySelector(".a113").disabled=n===0;
var b=BAR.querySelector(".b113");b.disabled=n===0||!allMine();
mark()}
function stop(){
ON=false;SEL={};
if(BAR){BAR.remove();BAR=null}
document.body.classList.remove("pl113");mark()}
function start(id){
ON=true;SEL={};SEL[id]=1;
document.body.classList.add("pl113");
if(!BAR){
BAR=document.createElement("div");BAR.id="bar113";
BAR.innerHTML='<button type="button" class="x113">Batal</button><b class="n113"></b><button type="button" class="a113">Hapus untuk saya</button><button type="button" class="b113">Hapus untuk semua</button>';
document.body.appendChild(BAR);
BAR.querySelector(".x113").onclick=stop;
BAR.querySelector(".a113").onclick=function(){run("chat_hide")};
BAR.querySelector(".b113").onclick=function(){run("chat_delete")}}
paint()}
function run(fn){
var ids=[],k;for(k in SEL)ids.push(k);
if(!ids.length)return;
var tx=fn==="chat_hide"?"Hapus "+ids.length+" pesan untuk saya saja? Pesan tetap ada di HP lawan bicara.":"Hapus "+ids.length+" pesan untuk semua orang?";
if(!window.confirm(tx))return;
var bad=0,p=Promise.resolve();
ids.forEach(function(id){
p=p.then(function(){return sb.rpc(fn,{p_id:isNaN(+id)?id:+id})}).then(function(r){
if(r&&r.error){bad++;return}
if(fn==="chat_delete"&&r&&typeof r.data==="string"&&r.data){try{sb.storage.from("chat-media").remove([r.data])}catch(e){}}
var w=document.querySelector('#th83 .mw[data-id="'+id+'"]');if(w&&w.parentNode)w.parentNode.removeChild(w)}).catch(function(){bad++})});
p.then(function(){
stop();
var t=document.getElementById("tt83");
if(bad&&t){t.textContent=bad+" pesan gagal dihapus";t.classList.add("on");setTimeout(function(){t.classList.remove("on")},2500)}})}
var st=document.createElement("style");
st.textContent=".mw.sel113 .bb{outline:2px solid #6ea2ff;outline-offset:2px;filter:brightness(1.15)}"
+"body.pl113 #th83 .mw{cursor:pointer}"
+"#bar113{position:fixed;left:0;right:0;top:0;z-index:99997;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 10px 8px;background:#161a28;color:#fff;border-bottom:1px solid rgba(255,255,255,.14);font-size:13px}"
+"#bar113 b{flex:1;text-align:center;font-size:14px}"
+"#bar113 button{height:36px;padding:0 10px;border-radius:10px;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:12.5px;font-weight:700}"
+"#bar113 .a113,#bar113 .b113{background:#ef4444}"
+"#bar113 button:disabled{opacity:.35}";
document.head.appendChild(st);
document.addEventListener("click",function(e){
if(!ON)return;
var t=e.target&&e.target.closest?e.target.closest("#th83 .mw[data-id]"):null;
if(!t)return;
e.preventDefault();e.stopPropagation();
var id=t.getAttribute("data-id");
if(SEL[id])delete SEL[id];else SEL[id]=1;
paint()},true);
function addBtn(){
var mm=document.getElementById("mm83");
if(!mm||!mm.classList.contains("on"))return;
var am=mm.querySelector(".amen");
if(!am||am.querySelector(".pl113b"))return;
var w=mm.querySelector(".mw[data-id]");if(!w)return;
var id=w.getAttribute("data-id");
var b=document.createElement("button");b.type="button";b.className="pl113b";
b.innerHTML="<span>Pilih</span>";
b.onclick=function(){
mm.classList.remove("on");mm.innerHTML="";
start(id)};
var del=am.querySelector("button.red");
if(del)am.insertBefore(b,del);else am.appendChild(b)}
try{new MutationObserver(function(){addBtn();if(ON)mark()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]})}catch(e){}
})();
</script>`);
