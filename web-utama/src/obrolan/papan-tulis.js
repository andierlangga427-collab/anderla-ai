// Papan tulis di Mode Ngobrol
ADDON.push(`<script>
(function(){
if(window.__pt)return;window.__pt=1;
var vm=document.getElementById("vm");if(!vm||!window.TTS||!window.fetch)return;
var st=document.createElement("style");
st.textContent="#vBd{display:none;flex:none;width:calc(100% - 28px);max-width:520px;box-sizing:border-box;margin:10px 14px 0;padding:12px 14px;border-radius:16px;background:linear-gradient(160deg,#10151c,#070a0f);border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 30px rgba(0,0,0,.5),inset 0 0 0 4px rgba(255,255,255,.03);max-height:36vh;overflow:hidden;color:#f4f6f8}"
+"#vm.bd #vBd{display:block;animation:bdIn .35s ease both}"
+"@keyframes bdIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}"
+"#vBd .bh{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.5);margin-bottom:8px}"
+"#vBd .bl{display:flex;gap:10px;align-items:baseline;font-size:17px;line-height:1.5;margin:3px 0;font-family:Georgia,serif;letter-spacing:.01em;animation:bdIn .25s ease both}"
+"#vBd .bn{flex:none;width:20px;height:20px;border-radius:50%;border:1px solid rgba(255,255,255,.55);font:600 11px sans-serif;display:flex;align-items:center;justify-content:center;transform:translateY(-2px)}"
+"#vBd .bt{min-width:0;word-break:break-word}"
+"#vm.bd .vhead{width:min(38vw,160px)}#vm.bd .vtxt{display:none}#vm.bd .vaura{width:min(60vw,220px)}";
document.head.appendChild(st);
var bd=document.createElement("div");bd.id="vBd";
var stage=document.getElementById("vStage");
stage.parentNode.insertBefore(bd,stage);
var pend=null,tick=0,typers=[];
function clearBoard(){
if(tick){clearInterval(tick);tick=0}
for(var i=0;i<typers.length;i++)clearInterval(typers[i]);typers=[];
bd.innerHTML="";if(vm.classList.contains("bd"))vm.classList.remove("bd")}
function pretty(s){
var r=[["^2","²"],["^3","³"],["sqrt(","√("],["<=","≤"],[">=","≥"],["!=","≠"],["*","×"],["->","→"]],i;
for(i=0;i<r.length;i++)s=s.split(r[i][0]).join(r[i][1]);
return s}
function cleanLine(s){
s=s.trim();
while(s.length&&"-*#> ".indexOf(s.charAt(0))>=0)s=s.slice(1);
var j=0;while(j<s.length&&s.charAt(j)>="0"&&s.charAt(j)<="9")j++;
if(j>0&&j<3&&(s.charAt(j)==="."||s.charAt(j)===")"))s=s.slice(j+1);
s=s.split("**").join("").split(String.fromCharCode(96)).join("");
return pretty(s.trim()).slice(0,90)}
function extract(reply){
var up=String(reply||"").toUpperCase(),a=up.indexOf("##PAPAN##");
if(a<0)return null;
var rest=reply.slice(a+9),b=rest.toUpperCase().indexOf("##SELESAI##");
if(b>=0)rest=rest.slice(0,b);
var ls=rest.split(String.fromCharCode(10)),out=[],i,c;
for(i=0;i<ls.length&&out.length<8;i++){c=cleanLine(ls[i]);if(c)out.push(c)}
var spoken=reply.slice(0,a).trim();
if(!out.length)return{spoken:spoken||reply,lines:null};
return{spoken:spoken||"Coba lihat papan tulis ya.",lines:out}}
var of=window.fetch.bind(window);
window.fetch=function(u,o){
try{
if(String(u).indexOf("/api/chat")>=0&&o&&typeof o.body==="string"){
var b=JSON.parse(o.body);
if(b&&b.voice===true&&typeof b.message==="string"){
b.message=b.message+String.fromCharCode(10,10)+"[Aturan papan tulis: jika ini soal hitungan atau pelajaran, jawab lisan SINGKAT (2-3 kalimat), lalu tulis blok: baris ##PAPAN##, lalu 2-6 baris langkah (satu langkah rumus atau ringkasan per baris, tanpa markdown), lalu baris ##SELESAI##. Jika bukan soal pelajaran, jangan tulis blok.]";
var o2={};for(var k in o)o2[k]=o[k];o2.body=JSON.stringify(b);
return of(u,o2).then(function(res){
if(!res.ok)return res;
return res.clone().json().then(function(d){
var x=d&&typeof d.reply==="string"?extract(d.reply):null;
pend=null;
if(!x)return res;
pend=x.lines;d.reply=x.spoken;
return new Response(JSON.stringify(d),{status:res.status,statusText:res.statusText,headers:{"Content-Type":"application/json"}})
}).catch(function(){return res})})}}
}catch(e){}
return of(u,o)};
function show(lines,total){
clearBoard();
bd.innerHTML='<div class="bh">Papan tulis</div>';
vm.classList.add("bd");
var shown=0,t0=Date.now(),words=0,est=Math.max(3500,total*75);
function addLine(i){
var d=document.createElement("div");d.className="bl";
var n=document.createElement("span");n.className="bn";n.textContent=String(i+1);
var t=document.createElement("span");t.className="bt";
d.appendChild(n);d.appendChild(t);bd.appendChild(d);
var txt=lines[i],p=0;
var iv=setInterval(function(){p+=2;t.textContent=txt.slice(0,p);if(p>=txt.length){clearInterval(iv)}},30);
typers.push(iv)}
function upto(k){while(shown<k&&shown<lines.length){addLine(shown);shown++}}
upto(1);
tick=setInterval(function(){
var f=Math.max(words/Math.max(1,total/6),(Date.now()-t0)/est);
upto(Math.min(lines.length,1+Math.floor(f*lines.length)))},250);
return{word:function(){words++},all:function(){upto(lines.length);if(tick){clearInterval(tick);tick=0}}}}
var T=window.TTS,os=T.speak;
T.speak=function(text,o){
var lines=pend;pend=null;
if(!lines||!vm.classList.contains("on"))return os.call(T,text,o);
var ctl=show(lines,String(text||"").length);
o=o||{};
var ow=o.word,oe=o.end;
o.word=function(){ctl.word();if(ow)ow()};
o.end=function(s){ctl.all();if(oe)oe(s)};
return os.call(T,text,o)};
new MutationObserver(function(){
var s=vm.getAttribute("data-s");
if(s==="think")clearBoard();
if(!vm.classList.contains("on"))clearBoard()
}).observe(vm,{attributes:true,attributeFilter:["data-s","class"]});
})();

</script>`);
