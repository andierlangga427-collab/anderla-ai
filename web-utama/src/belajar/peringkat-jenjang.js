// Peringkat per jenjang
ADDON.unshift(`<script>
(function(){
if(window.__bc114)return;window.__bc114=1;
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;")}
function tok(){try{return sb.auth.getSession().then(function(r){return r&&r.data&&r.data.session?r.data.session.access_token:""})}catch(e){return Promise.resolve("")}}
function api(p){return tok().then(function(t){return fetch(p,{headers:{Authorization:"Bearer "+t}})}).then(function(r){return r.json()}).catch(function(){return{error:"Koneksi bermasalah"}})}
var NAMES={sd:"SD",smp:"SMP",sma:"SMA/MA","smkn-tkj":"SMKN TKJ",kuliah:"Kuliah",umum:"Umum"};
var ORDER=["sd","smp","sma","smkn-tkj","kuliah","umum"];
var css=".lb114{margin:18px 0 8px;padding:14px;border-radius:18px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#eef1f8}"
+".lb114 h3{margin:0 0 4px;font-size:16px}.lb114 p{margin:2px 0 8px;font-size:12.5px;color:#aab2c5}"
+".lb114 .ch{display:flex;gap:6px;overflow:auto;margin:8px 0}.lb114 .ch button{flex:none;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-size:12.5px}.lb114 .ch button.on{background:#fff;color:#111}"
+".lb114 .rw{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05);margin:5px 0;font-size:13.5px}.lb114 .rw.me{outline:2px solid #a78bfa}.lb114 .rw b{width:28px;color:#fbbf24}.lb114 .rw span{flex:1}.lb114 .rw em{font-style:normal;font-weight:800}"
+".lb114 .mr{width:100%;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-weight:700;margin-top:6px}"
+".lb114 .ct{width:100%;height:44px;border-radius:12px;border:0;background:linear-gradient(90deg,#fbbf24,#f59e0b);color:#241500;font-weight:800;margin-top:6px}";
css+="#ctv114{position:fixed;inset:0;z-index:100010;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;gap:12px}#ctv114 img{max-width:100%;max-height:68vh;border-radius:10px}#ctv114 a{display:block;width:100%;max-width:360px;text-align:center;padding:14px;border-radius:14px;background:#fbbf24;color:#241500;font-weight:800;text-decoration:none}#ctv114 button{width:100%;max-width:360px;height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font-weight:700}";var st=document.createElement("style");st.id="css114c";st.textContent=css;document.head.appendChild(st);
var LV="umum",ALL=false;
try{var s=localStorage.getItem("bl114_lvl");if(s==="tkj"||s==="smkn")s="smkn-tkj";if(s&&NAMES[s])LV=s}catch(e){}
function paint(box){
box.innerHTML='<h3>Peringkat mingguan</h3><p>Juara 1 sampai 3 dapat sertifikat Anderla AI. Diumumkan Senin 09.00 WITA.</p><div class="ch"></div><div class="bd"><p>Memuat...</p></div>';
var ch=box.querySelector(".ch");
ORDER.forEach(function(k){var b=document.createElement("button");b.type="button";b.textContent=NAMES[k];if(k===LV)b.className="on";b.onclick=function(){LV=k;ALL=false;paint(box)};ch.appendChild(b)});
api("/api/bl/board?lvl="+LV).then(function(j){
var bd=box.querySelector(".bd");
if(j.error){bd.innerHTML='<p>'+esc(j.error)+'</p>';return}
if(!j.wk||!j.rows.length){bd.innerHTML='<p>Belum ada peringkat untuk jenjang ini.</p>';return}
var h='<p>Ujian minggu '+esc(j.wk)+'</p>';
if(j.me)h+='<p>Peringkatmu: <b>'+j.me.rank+'</b>, nilai '+j.me.score+'</p>'+(j.me.cert?'<button class="ct" type="button">Lihat sertifikat</button>':'');
var rows=ALL?j.rows:j.rows.slice(0,10);
rows.forEach(function(r){h+='<div class="rw'+(r.me?" me":"")+'"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><em>'+r.score+'</em></div>'});
if(!ALL&&j.rows.length>10)h+='<button class="mr" type="button">Lihat 100 besar</button>';
bd.innerHTML=h;
var m=bd.querySelector(".mr");if(m)m.onclick=function(){ALL=true;paint(box)};
var c=bd.querySelector(".ct");if(c)c.onclick=function(){cert(j.wk,LV)}})}
function attach(){
var h=$("pb83");if(!h||!h.children.length||h.querySelector(".lb114"))return;
var b=document.createElement("div");b.className="lb114";h.appendChild(b);paint(b)}
try{new MutationObserver(attach).observe(document.body,{childList:true,subtree:true})}catch(e){}
attach();setInterval(attach,2000);
function fit(ctx,txt,max,size,fam){var s=size;ctx.font="700 "+s+"px "+fam;while(ctx.measureText(txt).width>max&&s>28){s-=4;ctx.font="700 "+s+"px "+fam}return s}
function cert(wk,lvl){
api("/api/bl/cert?wk="+encodeURIComponent(wk)+"&lvl="+encodeURIComponent(lvl)).then(function(j){
if(j.error){alert(j.error);return}
var W=1600,H=1130,c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");
var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#0a0f24");g.addColorStop(1,"#1d1247");x.fillStyle=g;x.fillRect(0,0,W,H);
var r=x.createRadialGradient(W*0.85,0,0,W*0.85,0,700);r.addColorStop(0,"rgba(167,139,250,.35)");r.addColorStop(1,"rgba(167,139,250,0)");x.fillStyle=r;x.fillRect(0,0,W,H);
x.strokeStyle="#fbbf24";x.lineWidth=8;x.strokeRect(40,40,W-80,H-80);x.lineWidth=2;x.strokeRect(62,62,W-124,H-124);
x.textAlign="center";x.fillStyle="#fbbf24";x.font="700 30px sans-serif";x.fillText("ANDERLA AI  -  ANDERLA BELAJAR",W/2,150);
x.fillStyle="#ffffff";x.font="700 84px serif";x.fillText("SERTIFIKAT PENGHARGAAN",W/2,270);
x.fillStyle="#cbd2e1";x.font="400 32px sans-serif";x.fillText("Diberikan kepada",W/2,370);
var nm=String(j.name||"");var sz=fit(x,nm,1200,110,"serif");x.fillStyle="#fbbf24";x.font="700 "+sz+"px serif";x.fillText(nm,W/2,500);
x.strokeStyle="rgba(251,191,36,.6)";x.lineWidth=2;x.beginPath();x.moveTo(300,535);x.lineTo(W-300,535);x.stroke();
x.fillStyle="#ffffff";x.font="700 52px sans-serif";x.fillText("Juara "+j.rank+" Ujian Mingguan",W/2,640);
x.fillStyle="#cbd2e1";x.font="400 36px sans-serif";x.fillText("Jenjang "+j.lvl+"  |  Ujian minggu "+j.wk+"  |  Nilai "+j.score,W/2,710);
x.font="400 30px sans-serif";x.fillText("atas prestasi dalam ujian mingguan Anderla Belajar.",W/2,770);
x.fillStyle="#ffffff";x.font="700 34px serif";x.fillText("Andi Erlangga",W/2,920);
x.fillStyle="#cbd2e1";x.font="400 24px sans-serif";x.fillText("Pendiri Anderla AI",W/2,955);
x.fillStyle="#aab2c5";x.font="400 22px monospace";x.fillText("Nomor: "+j.no,W/2,1030);
x.fillText("Verifikasi: www.anderla-ai.my.id/cek?no="+j.no,W/2,1062);
x.font="400 18px sans-serif";x.fillStyle="#7d869c";x.fillText("Penghargaan internal Anderla AI. Bukan ijazah atau sertifikat resmi pemerintah.",W/2,1092);
var url=c.toDataURL("image/png");
var s=document.createElement("div");s.id="ctv114";

s.innerHTML='<img alt="Sertifikat"><a>Simpan gambar</a><button type="button">Tutup</button>';
s.querySelector("img").src=url;var a=s.querySelector("a");a.href=url;a.download="sertifikat-anderla-"+j.no+".png";
s.querySelector("button").onclick=function(){s.remove()};
document.body.appendChild(s)})}
window.__blCert=cert;
})();

</script>`);
