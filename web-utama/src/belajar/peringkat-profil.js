// Peringkat di profil
// Peringkat pindah dari "Profil saya" di chat ke halaman Profil (di bawah kartu paket), desain podium juara 1-3.
ADDON.unshift(`<script>
(function(){
if(window.__bc114)return;window.__bc114=1;
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;")}
function tok(){try{return sb.auth.getSession().then(function(r){return r&&r.data&&r.data.session?r.data.session.access_token:""})}catch(e){return Promise.resolve("")}}
function api(p){return tok().then(function(t){return fetch(p,{headers:{Authorization:"Bearer "+t}})}).then(function(r){return r.json()}).catch(function(){return{error:"Koneksi bermasalah"}})}
var NAMES={sd:"SD",smp:"SMP",sma:"SMA/MA","smkn-tkj":"SMKN TKJ",kuliah:"Kuliah",umum:"Umum"};
var ORDER=["sd","smp","sma","smkn-tkj","kuliah","umum"];
var css=".lb114{position:relative;margin:14px 0;padding:16px 14px;border-radius:22px;border:1px solid rgba(255,255,255,.16);background:linear-gradient(160deg,rgba(251,191,36,.12),rgba(167,139,250,.08) 55%,rgba(255,255,255,.04));color:#eef1f8;overflow:hidden}"
+".lb114 .hd{display:flex;align-items:center;gap:10px;margin-bottom:4px}.lb114 .tr{flex:none;width:40px;height:40px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#241500}.lb114 .tr svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".lb114 h3{margin:0;font-size:17px}.lb114 p{margin:2px 0 8px;font-size:12.5px;color:#aab2c5}.lb114 .wk{display:inline-block;margin:2px 0 6px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.1);font-size:11.5px;color:#d5dbea}"
+".lb114 .ch{display:flex;gap:6px;overflow:auto;margin:8px 0 12px}.lb114 .ch button{flex:none;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-size:12.5px}.lb114 .ch button.on{background:#fff;color:#111;font-weight:800}"
+".lb114 .pd{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:6px 0 12px}.lb114 .pc{flex:1;max-width:112px;text-align:center}.lb114 .pc .av{width:46px;height:46px;margin:0 auto 6px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;color:#10131b}.lb114 .pc.r1 .av{width:56px;height:56px;font-size:22px;background:linear-gradient(135deg,#fde68a,#f59e0b);box-shadow:0 0 18px rgba(251,191,36,.55)}.lb114 .pc.r2 .av{background:linear-gradient(135deg,#f1f5f9,#94a3b8)}.lb114 .pc.r3 .av{background:linear-gradient(135deg,#fdba74,#b45309)}"
+".lb114 .pc .nm{font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lb114 .pc .sc{font-size:12px;color:#aab2c5;margin-bottom:5px}.lb114 .pc .bs{border-radius:12px 12px 0 0;display:flex;align-items:flex-start;justify-content:center;padding-top:6px;font-weight:900;font-size:20px;color:#10131b}.lb114 .pc.r1 .bs{height:74px;background:linear-gradient(180deg,#fbbf24,#f59e0b)}.lb114 .pc.r2 .bs{height:54px;background:linear-gradient(180deg,#e2e8f0,#94a3b8)}.lb114 .pc.r3 .bs{height:40px;background:linear-gradient(180deg,#fdba74,#b45309)}.lb114 .pc.me .nm{color:#fbbf24}"
+".lb114 .rw{display:flex;align-items:center;gap:8px;padding:9px 11px;border-radius:13px;background:rgba(255,255,255,.06);margin:5px 0;font-size:13.5px}.lb114 .rw.me{outline:2px solid #a78bfa}.lb114 .rw b{width:28px;color:#fbbf24}.lb114 .rw span{flex:1}.lb114 .rw em{font-style:normal;font-weight:800}"
+".lb114 .you{margin:10px 0 4px;padding:11px 12px;border-radius:14px;background:rgba(167,139,250,.16);border:1px solid rgba(167,139,250,.4);font-size:13.5px}"
+".lb114 .mr{width:100%;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-weight:700;margin-top:6px}"
+".lb114 .ct{width:100%;height:44px;border-radius:12px;border:0;background:linear-gradient(90deg,#fbbf24,#f59e0b);color:#241500;font-weight:800;margin-top:8px}";
css+="#ctv114{position:fixed;inset:0;z-index:100010;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;gap:12px}#ctv114 img{max-width:100%;max-height:68vh;border-radius:10px}#ctv114 a{display:block;width:100%;max-width:360px;text-align:center;padding:14px;border-radius:14px;background:#fbbf24;color:#241500;font-weight:800;text-decoration:none}#ctv114 button{width:100%;max-width:360px;height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font-weight:700}";var st=document.createElement("style");st.id="css114c";st.textContent=css;document.head.appendChild(st);
var LV="umum",ALL=false;
try{var s=localStorage.getItem("bl114_lvl");if(s==="tkj"||s==="smkn")s="smkn-tkj";if(s&&NAMES[s])LV=s}catch(e){}
function paint(box){
box.innerHTML='<div class="hd"><span class="tr"><svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 01-10 0zM5 5H3v2a3 3 0 003 3M19 5h2v2a3 3 0 01-3 3M12 14v4M8 21h8"/></svg></span><div><h3>Peringkat mingguan</h3></div></div><p>Juara 1 sampai 3 dapat sertifikat Anderla AI. Diumumkan Senin 09.00 WITA.</p><div class="ch"></div><div class="bd"><p>Memuat...</p></div>';
var ch=box.querySelector(".ch");
ORDER.forEach(function(k){var b=document.createElement("button");b.type="button";b.textContent=NAMES[k];if(k===LV)b.className="on";b.onclick=function(){LV=k;ALL=false;paint(box)};ch.appendChild(b)});
api("/api/bl/board?lvl="+LV).then(function(j){
var bd=box.querySelector(".bd");
if(j.error){bd.innerHTML='<p>'+esc(j.error)+'</p>';return}
if(!j.wk||!j.rows.length){bd.innerHTML='<p>Belum ada peringkat untuk jenjang ini.</p>';return}
var h='<span class="wk">Ujian minggu '+esc(j.wk)+'</span>';
var top=j.rows.slice(0,3);
if(top.length){
var ord=[1,0,2];h+='<div class="pd">';
ord.forEach(function(ix){var r=top[ix];if(!r)return;
h+='<div class="pc r'+r.rank+(r.me?" me":"")+'"><div class="av">'+esc(String(r.name).charAt(0).toUpperCase())+'</div><div class="nm">'+esc(r.name)+'</div><div class="sc">'+r.score+'</div><div class="bs">'+r.rank+'</div></div>'});
h+='</div>'}
if(j.me)h+='<div class="you">Peringkatmu: <b>'+j.me.rank+'</b> &middot; nilai <b>'+j.me.score+'</b></div>'+(j.me.cert?'<button class="ct" type="button">Lihat sertifikat</button>':'');
var rest=j.rows.slice(3);
if(!ALL)rest=rest.slice(0,7);
rest.forEach(function(r){h+='<div class="rw'+(r.me?" me":"")+'"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><em>'+r.score+'</em></div>'});
if(!ALL&&j.rows.length>10)h+='<button class="mr" type="button">Lihat 100 besar</button>';
bd.innerHTML=h;
var m=bd.querySelector(".mr");if(m)m.onclick=function(){ALL=true;paint(box)};
var c=bd.querySelector(".ct");if(c)c.onclick=function(){cert(j.wk,LV)}})}
function attach(){
var old=$("pb83");if(old){var o=old.querySelector(".lb114");if(o)o.remove()}
var p=$("prS");if(!p||p.querySelector(".lb114"))return;
var b=document.createElement("div");b.className="lb114";
var ref=$("prMemC")||$("prSet");
if(ref&&ref.parentNode===p)p.insertBefore(b,ref);else p.appendChild(b);
paint(b)}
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
