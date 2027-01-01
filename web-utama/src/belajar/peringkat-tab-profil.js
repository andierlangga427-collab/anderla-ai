// Peringkat di tab profil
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
css+="#prf[data-p=set] .lb114,#prf[data-p=reg] .lb114{display:none}";
css+="#ctv114{position:fixed;inset:0;z-index:100010;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;gap:12px}#ctv114 img{max-width:100%;max-height:68vh;border-radius:10px}#ctv114 a{display:block;width:100%;max-width:360px;text-align:center;padding:14px;border-radius:14px;background:#fbbf24;color:#241500;font-weight:800;text-decoration:none}#ctv114 button{width:100%;max-width:360px;height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font-weight:700}";var st=document.createElement("style");st.id="css114c";st.textContent=css;document.head.appendChild(st);
var LV="umum",ALL=false,AUTO=false;
try{var s=localStorage.getItem("bl114_lvl");if(s==="tkj"||s==="smkn")s="smkn-tkj";if(s&&NAMES[s])LV=s}catch(e){}
function paint(box){
box.innerHTML='<div class="hd"><span class="tr"><svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 01-10 0zM5 5H3v2a3 3 0 003 3M19 5h2v2a3 3 0 01-3 3M12 14v4M8 21h8"/></svg></span><div><h3>Peringkat mingguan</h3></div></div><p>Juara 1 sampai 3 dapat sertifikat Anderla AI. Diumumkan Senin 09.00 WITA.</p><div class="ch"></div><div class="bd"><p>Memuat...</p></div>';
var ch=box.querySelector(".ch");
ORDER.forEach(function(k){var b=document.createElement("button");b.type="button";b.textContent=NAMES[k];if(k===LV)b.className="on";b.onclick=function(){LV=k;ALL=false;paint(box)};ch.appendChild(b)});
api("/api/bl/board?lvl="+LV).then(function(j){
var bd=box.querySelector(".bd");
if(j.error){bd.innerHTML='<p>'+esc(j.error)+'</p>';return}
if(!j.wk||!j.rows.length){
if(!AUTO){AUTO=true;var ks=ORDER.filter(function(k){return k!==LV}),ix=0;
var nx=function(){if(ix>=ks.length){bd.innerHTML='<p>Belum ada peringkat untuk jenjang ini.</p>';return}
var k=ks[ix++];api("/api/bl/board?lvl="+k).then(function(r){if(r&&r.rows&&r.rows.length){LV=k;try{localStorage.setItem("bl114_lvl",k)}catch(e){}paint(box)}else nx()})};
nx();return}
bd.innerHTML='<p>Belum ada peringkat untuk jenjang ini.</p>';return}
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
var SIG="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
function qrMake(text){
var EC=[0,10,16,26,18,24,16,18,22,22,26],NB=[0,1,1,2,2,4,4,4,5,5,5];
var i,j,k,data=[];
for(i=0;i<text.length;i++)data.push(text.charCodeAt(i)&255);
function rawMods(v){var r=(16*v+128)*v+64;if(v>=2){var n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r}
function cap(v){return Math.floor(rawMods(v)/8)-EC[v]*NB[v]}
var ver=1;while(ver<=10&&cap(ver)<data.length+2)ver++;
if(ver>10)return null;
var bits=[];
function put(val,len){for(var b=len-1;b>=0;b--)bits.push((val>>>b)&1)}
put(4,4);put(data.length,ver<10?8:16);
for(i=0;i<data.length;i++)put(data[i],8);
var tot=cap(ver)*8;
for(i=0;i<4&&bits.length<tot;i++)bits.push(0);
while(bits.length%8)bits.push(0);
for(var pd=0xEC;bits.length<tot;pd^=0xEC^0x11)put(pd,8);
var cw=[];for(i=0;i<bits.length;i+=8){var by=0;for(j=0;j<8;j++)by=(by<<1)|bits[i+j];cw.push(by)}
var EXP=[],LOG=[];var xx=1;for(i=0;i<255;i++){EXP[i]=xx;LOG[xx]=i;xx<<=1;if(xx&256)xx^=0x11D}
function mul(a,b){return a&&b?EXP[(LOG[a]+LOG[b])%255]:0}
function rsDiv(d,n){var g=[1];for(var a=0;a<n;a++){var ng=[];for(var t=0;t<=g.length;t++)ng.push(0);for(t=0;t<g.length;t++){ng[t]^=g[t];ng[t+1]^=mul(g[t],EXP[a])}g=ng}
var rem=[];for(t=0;t<n;t++)rem.push(0);
for(t=0;t<d.length;t++){var f=d[t]^rem[0];rem.shift();rem.push(0);for(var q=0;q<n;q++)rem[q]^=mul(g[q+1],f)}return rem}
var nb=NB[ver],ecl=EC[ver],rawCw=Math.floor(rawMods(ver)/8),nShort=nb-rawCw%nb,sl=Math.floor(rawCw/nb);
var blocks=[],ecs=[],pos=0;
for(i=0;i<nb;i++){var dl=sl-ecl+(i<nShort?0:1);var d=cw.slice(pos,pos+dl);pos+=dl;blocks.push(d);ecs.push(rsDiv(d,ecl))}
var fin=[];
for(i=0;i<=sl-ecl;i++){for(j=0;j<nb;j++){if(i<blocks[j].length)fin.push(blocks[j][i])}}
for(i=0;i<ecl;i++){for(j=0;j<nb;j++)fin.push(ecs[j][i])}
var N=ver*4+17,M=[],F=[];
for(i=0;i<N;i++){M.push([]);F.push([]);for(j=0;j<N;j++){M[i].push(0);F[i].push(0)}}
function setF(x,y,v){M[y][x]=v?1:0;F[y][x]=1}
function finder(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var x=cx+dx,y=cy+dy;if(x<0||y<0||x>=N||y>=N)continue;var dd=Math.max(Math.abs(dx),Math.abs(dy));setF(x,y,dd!==2&&dd!==4)}}
finder(3,3);finder(N-4,3);finder(3,N-4);
for(i=0;i<N;i++){if(!F[6][i])setF(i,6,i%2===0);if(!F[i][6])setF(6,i,i%2===0)}
var ap=[];if(ver>1){var na=Math.floor(ver/7)+2,st=ver===32?26:Math.ceil((ver*8+4)/(na*2-2))*2;ap=[6];var arr=[];for(i=0,k=N-7;i<na-1;i++,k-=st)arr.unshift(k);ap=ap.concat(arr)}
for(i=0;i<ap.length;i++)for(j=0;j<ap.length;j++){
if((i===0&&j===0)||(i===0&&j===ap.length-1)||(i===ap.length-1&&j===0))continue;
for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)setF(ap[i]+dx,ap[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
function fmt(mask){var d=(0<<3)|mask;var r=d;for(var t=0;t<10;t++)r=(r<<1)^((r>>>9)*0x537);return((d<<10)|r)^0x5412}
function drawFmt(mask){var b=fmt(mask),t;
for(t=0;t<=5;t++)setF(8,t,(b>>>t)&1);setF(8,7,(b>>>6)&1);setF(8,8,(b>>>7)&1);setF(7,8,(b>>>8)&1);for(t=9;t<15;t++)setF(14-t,8,(b>>>t)&1);
for(t=0;t<8;t++)setF(N-1-t,8,(b>>>t)&1);for(t=8;t<15;t++)setF(8,N-15+t,(b>>>t)&1);setF(8,N-8,1)}
drawFmt(0);
if(ver>=7){var r2=ver;for(i=0;i<12;i++)r2=(r2<<1)^((r2>>>11)*0x1F25);var vb=(ver<<12)|r2;for(i=0;i<18;i++){var bt=(vb>>>i)&1,a=N-11+i%3,c=Math.floor(i/3);setF(a,c,bt);setF(c,a,bt)}}
var dbits=[];for(i=0;i<fin.length;i++)for(j=7;j>=0;j--)dbits.push((fin[i]>>>j)&1);
var bi=0;
var best=null,bs=1e9,res=null;
function place(mask){
var C=[];for(var y=0;y<N;y++){C.push(M[y].slice())}
var idx=0;
for(var right=N-1;right>=1;right-=2){if(right===6)right=5;
for(var vert=0;vert<N;vert++){for(var jj=0;jj<2;jj++){var x=right-jj,up=((right+1)&2)===0,y=up?N-1-vert:vert;
if(!F[y][x]&&idx<dbits.length){var bit=dbits[idx];idx++;var inv;
switch(mask){case 0:inv=(x+y)%2===0;break;case 1:inv=y%2===0;break;case 2:inv=x%3===0;break;case 3:inv=(x+y)%3===0;break;case 4:inv=(Math.floor(x/3)+Math.floor(y/2))%2===0;break;case 5:inv=x*y%2+x*y%3===0;break;case 6:inv=(x*y%2+x*y%3)%2===0;break;default:inv=((x+y)%2+x*y%3)%2===0}
C[y][x]=bit^(inv?1:0)}}}}
return C}
function pen(C){var s=0,y,x,run,t;
for(y=0;y<N;y++){run=1;for(x=1;x<N;x++){if(C[y][x]===C[y][x-1]){run++;if(run===5)s+=3;else if(run>5)s++}else run=1}}
for(x=0;x<N;x++){run=1;for(y=1;y<N;y++){if(C[y][x]===C[y-1][x]){run++;if(run===5)s+=3;else if(run>5)s++}else run=1}}
for(y=0;y<N-1;y++)for(x=0;x<N-1;x++){var c=C[y][x];if(c===C[y][x+1]&&c===C[y+1][x]&&c===C[y+1][x+1])s+=3}
var dk=0;for(y=0;y<N;y++)for(x=0;x<N;x++)dk+=C[y][x];
s+=Math.floor(Math.abs(dk*20-N*N*10)/(N*N))*10;return s}
for(var mk=0;mk<8;mk++){
var Cm=place(mk);
var save=[];
var Mold=M;
// apply format bits for this mask into a copy
M=Cm;drawFmt(mk);M=Mold;
var p=pen(Cm);if(p<bs){bs=p;best=Cm;}
}
return{n:N,m:best}}

var MON=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
function issueDate(wk){var p=String(wk).split("-");if(p.length!==3)return"-";var d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+7));return d.getUTCDate()+" "+MON[d.getUTCMonth()]+" "+d.getUTCFullYear()}
function loadImg(src){return new Promise(function(res){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){res(null)};i.src=src})}
function sp(x,on){try{x.letterSpacing=on}catch(e){}}
function cert(wk,lvl){
api("/api/bl/cert?wk="+encodeURIComponent(wk)+"&lvl="+encodeURIComponent(lvl)).then(function(j){
if(j.error){alert(j.error);return}
Promise.all([loadImg(SIG),loadImg("/apple-touch-icon.png")]).then(function(im){draw(j,im[0],im[1])})})}
function draw(j,sig,logo){
var W=1600,H=1130,c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");
var NAVY="#14213d",GOLD="#b8892b",GOLD2="#d9b25f",INK="#2b3350",SER="Georgia,'Times New Roman',serif",SAN="Arial,Helvetica,sans-serif";
var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#fffdf7");g.addColorStop(1,"#f3ead3");x.fillStyle=g;x.fillRect(0,0,W,H);
// guilloche halus
x.save();x.strokeStyle="rgba(184,137,43,.10)";x.lineWidth=1.2;
for(var k=0;k<46;k++){x.beginPath();for(var t=0;t<=W;t+=8){var yy=H/2+Math.sin(t/110+k*.35)*(60+k*7)*.9;if(t===0)x.moveTo(t,yy);else x.lineTo(t,yy)}x.stroke()}
x.restore();
// bingkai
x.strokeStyle=NAVY;x.lineWidth=14;x.strokeRect(34,34,W-68,H-68);
x.strokeStyle=GOLD;x.lineWidth=4;x.strokeRect(58,58,W-116,H-116);
x.strokeStyle=NAVY;x.lineWidth=1.5;x.strokeRect(72,72,W-144,H-144);
[[72,72,1,1],[W-72,72,-1,1],[72,H-72,1,-1],[W-72,H-72,-1,-1]].forEach(function(p){
x.save();x.translate(p[0],p[1]);x.scale(p[2],p[3]);x.strokeStyle=GOLD;x.lineWidth=3;
x.beginPath();x.moveTo(0,70);x.lineTo(0,0);x.lineTo(70,0);x.stroke();
x.beginPath();x.moveTo(16,56);x.lineTo(16,16);x.lineTo(56,16);x.stroke();
x.fillStyle=GOLD;x.beginPath();x.arc(30,30,6,0,6.283);x.fill();x.restore()});
// kepala
x.textAlign="center";
if(logo){x.drawImage(logo,W/2-32,92,64,64)}
x.fillStyle=NAVY;x.font="700 34px "+SAN;sp(x,"10px");x.fillText("ANDERLA AI",W/2,196);
x.fillStyle=GOLD;x.font="700 20px "+SAN;sp(x,"6px");x.fillText("ANDERLA BELAJAR",W/2,226);sp(x,"0px");
x.fillStyle=NAVY;x.font="700 78px "+SER;sp(x,"6px");x.fillText("SERTIFIKAT PENGHARGAAN",W/2,316);sp(x,"0px");
x.strokeStyle=GOLD;x.lineWidth=3;x.beginPath();x.moveTo(W/2-260,340);x.lineTo(W/2+260,340);x.stroke();
x.fillStyle=GOLD;x.save();x.translate(W/2,340);x.rotate(.785);x.fillRect(-7,-7,14,14);x.restore();
x.fillStyle=INK;x.font="italic 400 30px "+SER;x.fillText("Dengan bangga diberikan kepada",W/2,392);
var nm=String(j.name||"");var sz=110;x.font="italic 700 "+sz+"px "+SER;while(x.measureText(nm).width>1150&&sz>40){sz-=4;x.font="italic 700 "+sz+"px "+SER}
x.fillStyle=NAVY;x.fillText(nm,W/2,500);
x.strokeStyle=GOLD2;x.lineWidth=2;x.beginPath();x.moveTo(280,528);x.lineTo(W-280,528);x.stroke();
x.fillStyle=INK;x.font="400 30px "+SER;x.fillText("atas prestasinya sebagai",W/2,578);
x.fillStyle=GOLD;x.font="700 62px "+SER;x.fillText("Juara "+j.rank+" Ujian Mingguan",W/2,648);
x.fillStyle=INK;x.font="400 30px "+SER;x.fillText("Anderla Belajar jenjang "+j.lvl+", periode ujian minggu "+j.wk+", dengan nilai "+j.score+".",W/2,698);
// segel
var sx=W/2,sy=862,r;
x.save();x.translate(sx,sy);
for(var s=0;s<24;s++){x.rotate(6.283/24);x.fillStyle=s%2?GOLD:GOLD2;x.beginPath();x.moveTo(0,-84);x.lineTo(9,-72);x.lineTo(-9,-72);x.fill()}
x.restore();
var rg=x.createRadialGradient(sx-14,sy-14,8,sx,sy,76);rg.addColorStop(0,"#f6dc9a");rg.addColorStop(1,GOLD);
x.fillStyle=rg;x.beginPath();x.arc(sx,sy,74,0,6.283);x.fill();
x.strokeStyle="#fff7dc";x.lineWidth=3;x.beginPath();x.arc(sx,sy,62,0,6.283);x.stroke();
x.fillStyle=NAVY;x.font="700 20px "+SAN;x.fillText("JUARA",sx,sy-14);x.font="700 52px "+SER;x.fillText(String(j.rank),sx,sy+34);
// bawah kiri: QR
var url="https://www.anderla-ai.my.id/cek?no="+j.no;var q=qrMake(url);
var qx=150,qy=752,qs=5;
if(q){var qn=q.n,pad=2,tot=(qn+pad*2)*qs;x.fillStyle="#ffffff";x.fillRect(qx,qy,tot,tot);x.strokeStyle=NAVY;x.lineWidth=2;x.strokeRect(qx,qy,tot,tot);
x.fillStyle="#0b1224";for(var yy=0;yy<qn;yy++)for(var xx=0;xx<qn;xx++)if(q.m[yy][xx])x.fillRect(qx+(xx+pad)*qs,qy+(yy+pad)*qs,qs,qs);
x.textAlign="left";x.fillStyle=NAVY;x.font="700 17px "+SAN;x.fillText("PINDAI UNTUK VERIFIKASI",qx+tot+18,qy+34);
x.fillStyle=INK;x.font="400 16px "+SAN;x.fillText("Keaslian sertifikat dapat dicek di",qx+tot+18,qy+62);x.fillText("www.anderla-ai.my.id/cek",qx+tot+18,qy+86)}
// ID & tanggal (kiri bawah, di bawah QR)
x.textAlign="left";x.fillStyle=NAVY;x.font="700 18px "+SAN;x.fillText("ID SERTIFIKAT",150,982);
x.font="700 24px monospace";x.fillText(j.no,150,1012);
// kanan: tanda tangan
var rx=W-330;
x.textAlign="center";
x.fillStyle=INK;x.font="400 20px "+SAN;x.fillText("Diterbitkan: "+issueDate(j.wk),rx,768);
if(sig){var sw=180,sh=sw*sig.height/sig.width;x.drawImage(sig,rx-sw/2,780,sw,sh)}
x.strokeStyle=NAVY;x.lineWidth=2;x.beginPath();x.moveTo(rx-200,950);x.lineTo(rx+200,950);x.stroke();
x.fillStyle=NAVY;x.font="700 28px "+SER;x.fillText("Andi Erlangga",rx,986);
x.fillStyle=INK;x.font="400 20px "+SAN;x.fillText("Founder & Developer - Anderla AI",rx,1016);
x.fillStyle="#6b7390";x.font="400 15px "+SAN;x.fillText("Penghargaan internal Anderla AI. Bukan ijazah atau sertifikat resmi pemerintah.",W/2,1046);
var u=c.toDataURL("image/png");
var o=document.createElement("div");o.id="ctv114";
o.innerHTML='<img alt="Sertifikat"><a>Simpan gambar</a><button type="button">Tutup</button>';
o.querySelector("img").src=u;var a=o.querySelector("a");a.href=u;a.download="sertifikat-anderla-"+j.no+".png";
o.querySelector("button").onclick=function(){o.remove()};
document.body.appendChild(o)}
window.__blCert=cert;
})();

</script>`);
