// Lencana Anderla Member
// Menambah kartu lencana dan progres di halaman Daftar Member. Tidak mengubah imbalan, saldo, atau jatah chat.
ADDON.push(`<style id="lccss72">
.lc72{margin:12px 0;padding:14px;border-radius:18px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05)}
.lc72 .tp{display:flex;align-items:center;gap:12px}
.lc72 .bd{flex:none;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;background:rgba(255,255,255,.1);box-shadow:0 0 18px rgba(255,255,255,.15)}
.lc72 .tp small{display:block;font-size:12px;opacity:.7}
.lc72 .tp b{display:block;font-size:18px}
.lc72 .pg{height:8px;border-radius:99px;background:rgba(255,255,255,.14);margin:12px 0 6px;overflow:hidden}
.lc72 .pg i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#fff,#bdbdc2);transition:width .6s}
.lc72 .nx{font-size:12.5px;opacity:.75}
.lc72 .ro{display:flex;gap:6px;margin-top:12px;justify-content:space-between}
.lc72 .ro span{flex:1;text-align:center;font-size:20px;padding:6px 0;border-radius:12px;background:rgba(255,255,255,.05);opacity:.3}
.lc72 .ro span.on{opacity:1;background:rgba(255,255,255,.14)}
</style><script>
(function(){
if(window.__lc72)return;window.__lc72=1;
var L=[[0,"Pemula",0x1F331],[1,"Tunas",0x1F33F],[10,"Perintis",0x1F680],[50,"Penjaga",0x1F3C5],[100,"Bintang",0x2B50],[500,"Legenda",0x1F451]];
var busy=false;
function g(i){return document.getElementById(i)}
function ic(n){return String.fromCodePoint(n)}
function tingkat(n){var k=0;for(var i=0;i<L.length;i++){if(n>=L[i][0])k=i}return k}
function kartu(n){
var k=tingkat(n),cur=L[k],nx=L[k+1];
var pr=nx?Math.min(100,Math.round((n-cur[0])/(nx[0]-cur[0])*100)):100;
var ro="";
for(var i=0;i<L.length;i++)ro+='<span class="'+(i<=k?"on":"")+'" title="'+L[i][1]+'">'+ic(L[i][2])+"</span>";
var d=document.createElement("div");d.className="lc72";d.id="lc72";
d.innerHTML='<div class="tp"><div class="bd">'+ic(cur[2])+'</div><div><small>Lencana kamu</small><b>'+cur[1]+'</b><small>'+n+' data disetujui</small></div></div>'
+'<div class="pg"><i style="width:'+pr+'%"></i></div>'
+'<div class="nx">'+(nx?"Tinggal "+(nx[0]-n)+" data disetujui lagi menuju "+nx[1]+" "+ic(nx[2]):"Kamu sudah di tingkat tertinggi. Terima kasih sudah membantu Anderla!")+'</div>'
+'<div class="ro">'+ro+"</div>";
return d}
async function pasang(){
var h=g("prMem");if(!h||g("lc72")||busy)return;
busy=true;
try{
var r=await sb.rpc("member_me");
var s=r&&r.data;
if(s&&s.ok&&s.joined&&h&&!g("lc72")){
var k=h.children[0];
var c=kartu(+s.approved_count||0);
if(k&&k.nextSibling)h.insertBefore(c,k.nextSibling);else h.appendChild(c)}}
catch(e){}
busy=false}
var c0=0,iv=setInterval(function(){
c0++;
var h=g("prMem");
if(h){clearInterval(iv);
new MutationObserver(function(){setTimeout(pasang,250)}).observe(h,{childList:true});
pasang()}
else if(c0>60)clearInterval(iv)},500);
})();
</script>`);
