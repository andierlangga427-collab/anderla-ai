// Jurnal mood (tampilan)
ADDON.push(`<style id="jmcss70">
.jm70{position:fixed;left:0;right:0;top:0;bottom:0;z-index:9992;background:#05060d;color:var(--fg);overflow:auto;-webkit-overflow-scrolling:touch}
.jm70 .in{max-width:520px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 10px) 18px 40px}
.jm70 .bk{display:flex;align-items:center;gap:6px;border:0;background:none;color:inherit;font:inherit;font-size:16px;font-weight:600;padding:8px 0;cursor:pointer}
.jm70 h3{font-size:24px;margin:6px 0 4px}
.jm70 .sp{display:flex;gap:12px;align-items:center;margin:8px 0 14px}
.jm70 .sp img{width:54px;height:54px;flex:none}
.jm70 .sp p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.5}
.jm70 .em,.ck70 .em{display:flex;gap:8px;justify-content:space-between}
.jm70 .em button,.ck70 .em button{flex:1;border:1px solid var(--line);background:none;border-radius:16px;padding:10px 0 8px;color:var(--fg);font:inherit;font-size:11.5px;cursor:pointer}
.jm70 .em button b,.ck70 .em button b{display:block;font-size:28px;line-height:1.2;font-weight:400}
.jm70 .em button.on{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:transparent;font-weight:700}
.jm70 textarea{width:100%;box-sizing:border-box;margin-top:12px;min-height:76px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:transparent;color:var(--fg);font:inherit;font-size:15px;resize:none}
.jm70 .pb{display:block;width:100%;margin-top:10px;padding:13px;border:0;border-radius:14px;background:linear-gradient(135deg,#f5f5f7,#c4c4ca);color:#111;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer}
.jm70 .pb.gh{background:transparent;color:var(--fg);border:1px solid var(--line);font-weight:600}
.jm70 .st{display:flex;gap:10px;margin:18px 0 8px}
.jm70 .st div{flex:1;padding:12px;border-radius:16px;border:1px solid var(--line);text-align:center}
.jm70 .st b{display:block;font-size:22px}
.jm70 .st small{color:var(--muted);font-size:12px}
.jm70 .lb{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:18px 0 8px}
.jm70 .bar{display:flex;align-items:flex-end;gap:5px;height:92px}
.jm70 .bar i{flex:1;border-radius:6px 6px 3px 3px;background:rgba(255,255,255,.12);min-height:6px}
.jm70 .lis .r{display:flex;gap:10px;padding:10px 2px;border-top:1px solid var(--line);font-size:14px}
.jm70 .lis .r span{flex:none;width:92px;color:var(--muted)}
.jm70 .msg{margin-top:12px;padding:14px;border-radius:16px;border:1px solid var(--line);font-size:14.5px;line-height:1.55}
.ck70{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 92px);z-index:9975;max-width:496px;margin:0 auto;padding:14px;border-radius:22px;background:#0b0d18;border:1px solid var(--line);color:var(--fg);box-shadow:0 10px 34px rgba(0,0,0,.5);transform:translateY(24px);opacity:0;transition:transform .3s,opacity .3s}
[data-theme="light"] .ck70,[data-theme="light"] .jm70{background:#fff}
.ck70.on{transform:none;opacity:1}
.ck70 .hd{display:flex;gap:10px;align-items:center;margin-bottom:10px;font-size:14.5px;font-weight:600}
.ck70 .hd img{width:38px;height:38px;flex:none}
.ck70 .nt{display:block;margin:10px auto 0;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;cursor:pointer}
</style><script>
(function(){
if(window.__jm70)return;window.__jm70=1;
var F=[[0x1F61E,"Berat"],[0x1F615,"Kurang baik"],[0x1F610,"Biasa"],[0x1F642,"Baik"],[0x1F604,"Senang"]];
var WRN=["#ff7b7b","#ffb86b","#d8d8de","#8fe3b0","#6fe0ff"];
function g(i){return document.getElementById(i)}
function em(k){return String.fromCodePoint(F[k][0])}
function mas(){var i=document.querySelector("#vbtn img");return i?i.src:""}
function imgTag(){var s=mas();return s?'<img alt="" src="'+s+'">':""}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
async function api(b){
var t=await token();
var r=await fetch("/api/mood",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(b||{})});
var d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal");return d}
function tgl(day){var p=String(day).split("-"),B=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];return (+p[2])+" "+B[+p[1]-1]}
function tanggalHariIni(){try{return new Date().toDateString()}catch(e){return ""}}
var KATA={1:"Makasih sudah jujur. Hari yang berat itu nyata, dan kamu tidak harus melaluinya sendirian.",2:"Makasih sudah cerita. Pelan-pelan saja ya, kamu sudah melakukan yang terbaik hari ini.",3:"Oke, hari yang biasa-biasa saja juga tidak apa-apa.",4:"Senang dengarnya! Semoga harimu terus baik.",5:"Wah, ikut senang! Nikmati harimu ya."};
function buka(){
if(g("jm70"))return;
var o=document.createElement("div");o.className="jm70";o.id="jm70";
o.innerHTML='<div class="in"><button class="bk" id="jx70" type="button">&lsaquo; Kembali</button><h3>Jurnal mood</h3><div class="sp">'+imgTag()+'<p>Catat perasaanmu tiap hari. Catatan ini milikmu dan bisa kamu hapus kapan saja.</p></div><div class="lb" style="margin-top:4px">Hari ini kamu merasa...</div><div class="em" id="em70"></div><textarea id="ct70" maxlength="200" placeholder="Mau cerita sedikit? (boleh kosong)"></textarea><button class="pb" id="sv70" type="button">Simpan</button><div id="ms70"></div><div class="st" id="st70"></div><div class="lb">14 hari terakhir</div><div class="bar" id="br70"></div><div class="lb">Catatan terbaru</div><div class="lis" id="ls70"><div class="r">Memuat...</div></div><button class="pb gh" id="hp70" type="button" style="margin-top:18px">Hapus semua jurnal</button></div>';
document.body.appendChild(o);
var pilih=0;
g("jx70").onclick=function(){o.remove()};
function tombol(){
var e=g("em70");e.innerHTML="";
for(var k=0;k<5;k++){(function(k){
var b=document.createElement("button");b.type="button";b.innerHTML="<b>"+em(k)+"</b>"+F[k][1];
if(pilih===k+1)b.className="on";
b.onclick=function(){pilih=k+1;tombol()};e.appendChild(b)})(k)}}
tombol();
function gambar(d){
if(d.hari_ini&&!pilih){pilih=d.hari_ini.skor;tombol();g("ct70").value=d.hari_ini.catatan||""}
g("st70").innerHTML='<div><b>'+d.streak+'</b><small>hari beruntun</small></div><div><b>'+(d.rata?d.rata:"-")+'</b><small>rata-rata 14 hari</small></div>';
var map={};d.riwayat.forEach(function(x){map[x.day]=x});
var p=String(d.hari).split("-"),base=Date.UTC(+p[0],+p[1]-1,+p[2]),bar="";
for(var i=13;i>=0;i--){
var dt=new Date(base-i*86400000).toISOString().slice(0,10),x=map[dt];
bar+=x?'<i style="height:'+(x.skor*18)+'px;background:'+WRN[x.skor-1]+'"></i>':'<i></i>'}
g("br70").innerHTML=bar;
var h="",n=0;
d.riwayat.forEach(function(x){if(n<7){n++;h+='<div class="r"><span>'+tgl(x.day)+" "+em(x.skor-1)+"</span><div>"+(x.catatan?esc(x.catatan):'<i style="color:var(--muted)">tanpa catatan</i>')+"</div></div>"}});
g("ls70").innerHTML=h||'<div class="r"><span></span><div style="color:var(--muted)">Belum ada catatan. Mulai dari hari ini ya.</div></div>'}
api({}).then(gambar).catch(function(e){g("ls70").textContent=e.message});
g("sv70").onclick=async function(){
if(!pilih){g("ms70").innerHTML='<div class="msg">Pilih dulu perasaanmu hari ini.</div>';return}
try{
var d=await api({aksi:"simpan",skor:pilih,catatan:g("ct70").value});
gambar(d);
var m=KATA[pilih],x="";
if(pilih<=2)x='<div style="margin-top:8px;color:var(--muted);font-size:13px">Kalau terasa sangat berat, kamu bisa menghubungi layanan Healing119.id di 119 ext 8, atau 112 kalau darurat.</div><button class="pb gh" id="ng70" type="button" style="margin-top:10px">Ngobrol dengan Anderla</button>';
g("ms70").innerHTML='<div class="msg">'+m+x+"</div>";
try{localStorage.setItem("jm70d",tanggalHariIni())}catch(e){}
var ng=g("ng70");
if(ng)ng.onclick=function(){
var q=g("q"),s=g("send");o.remove();
if(q&&s){q.value="Aku lagi merasa kurang baik hari ini, boleh temani ngobrol?";q.dispatchEvent(new Event("input",{bubbles:true}));setTimeout(function(){s.click()},150)}}
}catch(e){g("ms70").innerHTML='<div class="msg">'+esc(e.message)+"</div>"}};
g("hp70").onclick=async function(){
if(!confirm("Hapus semua catatan jurnal mood?"))return;
try{pilih=0;g("ct70").value="";tombol();gambar(await api({aksi:"hapus_semua"}));g("ms70").innerHTML=""}catch(e){}}}
function baris(){
var st=g("prSet");if(!st)return false;
var ada=st.querySelectorAll("a span");
for(var i=0;i<ada.length;i++){if(ada[i].textContent==="Jurnal mood")return true}
var ref=st.querySelector('a[href="/syarat"]'),rr=ref?ref.parentNode:null;
var d=document.createElement("div");d.className="prr";
var a=document.createElement("a");a.href="#";a.innerHTML="<span>Jurnal mood</span><span>&rsaquo;</span>";
a.onclick=function(e){e.preventDefault();buka()};
d.appendChild(a);
if(rr)st.insertBefore(d,rr);else st.appendChild(d);
return true}
var c=0,iv=setInterval(function(){c++;if(baris()||c>60)clearInterval(iv)},500);
async function ck(){
try{
if(localStorage.getItem("jm70d")===tanggalHariIni()||g("jm70")||g("ck70"))return}catch(e){}
var q=g("q");
if(!q||!q.offsetParent)return;
var t=null;try{t=await token()}catch(e){}
if(!t)return;
var d;try{d=await api({})}catch(e){return}
if(d.hari_ini){try{localStorage.setItem("jm70d",tanggalHariIni())}catch(e){}return}
var o=document.createElement("div");o.className="ck70";o.id="ck70";
o.innerHTML='<div class="hd">'+imgTag()+'<span>Hai! Hari ini kamu merasa gimana?</span></div><div class="em" id="ce70"></div><button class="nt" id="cn70" type="button">Nanti saja</button>';
document.body.appendChild(o);
setTimeout(function(){o.classList.add("on")},20);
function tutup(){try{localStorage.setItem("jm70d",tanggalHariIni())}catch(e){}o.classList.remove("on");setTimeout(function(){o.remove()},320)}
g("cn70").onclick=tutup;
var e=g("ce70");
for(var k=0;k<5;k++){(function(k){
var b=document.createElement("button");b.type="button";b.innerHTML="<b>"+em(k)+"</b>"+F[k][1];
b.onclick=async function(){
try{await api({aksi:"simpan",skor:k+1});
o.innerHTML='<div class="hd">'+imgTag()+"<span>"+KATA[k+1]+'</span></div><button class="nt" id="cc70" type="button">Tambah catatan</button><button class="nt" id="cz70" type="button">Tutup</button>';
g("cz70").onclick=tutup;
g("cc70").onclick=function(){tutup();buka()};
try{localStorage.setItem("jm70d",tanggalHariIni())}catch(e2){}
setTimeout(function(){if(g("ck70")===o)tutup()},9000)}catch(e3){tutup()}};
e.appendChild(b)})(k)}}
setTimeout(ck,6000);
window.bukaJurnal=buka;
})();
</script>`);
