// Bilah bawah dan kartu panggilan
(function () {
  var P = [
    [
      "hook",
      `window.MS.ask=ask86;window.__ms86=1;`,
      `window.MS.ask=ask86;window.__ms86=1;
/* ===== langkah 94: bottom bar, riwayat panggilan, halaman status, sambung telepon lebih cepat ===== */
var P94="h",BN94=null,H94=[],HF94="all",HLOAD94=false;
IC.home94=S('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>');
IC.hist94=S('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>');
IC.st94=S('<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3.5"/>');
IC.out94=S('<path d="M7 17L17 7"/><path d="M8 7h9v9"/>');
IC.in94=S('<path d="M17 7L7 17"/><path d="M16 17H7V8"/>');
function bn94build(){
if(BN94||!root)return;
var n=el("nav");n.id="bn94";
[["h","Beranda",IC.home94],["r","Riwayat",IC.hist94],["s","Status",IC.st94],["p","Profil",IC.user]].forEach(function(x){
var b=el("button","");b.setAttribute("data-k",x[0]);b.setAttribute("aria-label",x[1]);b.innerHTML=x[2]+"<span>"+x[1]+"</span><i></i>";
b.onclick=function(){nav94(x[0])};n.appendChild(b)});
root.appendChild(n);BN94=n;
var v=$("v83l"),r=el("div","sc pn94");r.id="rw94";var s=el("div","sc pn94");s.id="sw94";v.appendChild(r);v.appendChild(s);
var fb=el("button","");fb.id="fb94";fb.setAttribute("aria-label","Tambah story");fb.innerHTML=IC.plus;fb.onclick=function(){stNew()};v.appendChild(fb)}
function upd94(){
if(!root)return;bn94build();if(!BN94)return;
var top=stack[stack.length-1],on=(top==="l"||top==="p");
BN94.classList.toggle("on",on);root.classList.toggle("bn94",on);
var act=top==="p"?"p":P94;
BN94.querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-k")===act)});
try{var c=counts(),n=c.un+c.rq,g=BN94.querySelector('button[data-k="h"] i');g.textContent=n>99?"99+":""+n;g.classList.toggle("on",n>0)}catch(e){}}
function pan94(k){
P94=k;var v=$("v83l");if(!v)return;bn94build();
v.classList.toggle("p94r",k==="r");v.classList.toggle("p94s",k==="s");
var h=v.querySelector(".hd h2");if(h)h.textContent=k==="r"?"Riwayat panggilan":k==="s"?"Status":"Pesan";
if(k==="r"){drawH94();hist94()}
else if(k==="s"){drawS94();try{stLoad87()}catch(e){}}
else{try{loadInbox()}catch(e){}}
upd94()}
function nav94(k){
var top=stack[stack.length-1];
if(k==="p"){if(top==="l")go("p");return}
if(top==="p"){hb();setTimeout(function(){pan94(k)},160);return}
if(top==="l")pan94(k)}
var show94=show;show=function(v){show94(v);upd94()};
var dt94=drawTabs;drawTabs=function(){dt94();try{upd94()}catch(e){}};
var sd94=stDraw;stDraw=function(){sd94();if(P94==="s")drawS94()};
/* --- riwayat panggilan --- */
async function hist94(){
if(HLOAD94)return;HLOAD94=true;
try{H94=await rpc("chat_call_history",{p_lim:60});HLOAD94=false;if(P94==="r")drawH94()}
catch(e){HLOAD94=false;var b=$("rw94");if(b&&!H94.length&&P94==="r"){b.innerHTML="";b.appendChild(el("div","empty","Riwayat belum bisa dimuat. Pastikan SQL langkah 94a sudah dijalankan."))}}}
function hLabel94(x){
if(x.state==="ended")return (x.talk>=3600?pad(Math.floor(x.talk/3600))+":":"")+pad(Math.floor(x.talk%3600/60))+":"+pad(x.talk%60);
if(x.state==="declined")return x.role==="caller"?"Ditolak":"Kamu menolak";
return x.role==="caller"?"Tidak dijawab":"Tak terjawab"}
function drawH94(){
var box=$("rw94");if(!box)return;box.innerHTML="";
var ft=el("div","hf94");
[["all","Semua"],["miss","Tak terjawab"]].forEach(function(f){var b=el("button","chip"+(HF94===f[0]?" ok":""),f[1]);b.onclick=function(){HF94=f[0];drawH94()};ft.appendChild(b)});
box.appendChild(ft);
var L=H94.filter(function(x){return HF94==="all"||(x.state==="missed"&&x.role==="callee")});
if(!L.length){box.appendChild(el("div","empty",HF94==="all"?"Belum ada panggilan. Mulai dengan menekan ikon telepon di chat temanmu.":"Tidak ada panggilan tak terjawab."));return}
L.forEach(function(x){
var pu=userOf(x.peer.user_id),pp={user_id:x.peer.user_id,name:x.peer.name,username:x.peer.username,avatar:pu.avatar||""};
var miss=x.state==="missed"&&x.role==="callee";
var r=el("div","row hr94");r.appendChild(ava(pp));
var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";
var nm=m.querySelector("span");nm.textContent=pp.name||"Akun";if(miss)m.querySelector("b").classList.add("rd");
var sm=m.querySelector("small"),ar=el("span","ar94"+(miss?" rd":""));ar.innerHTML=x.role==="caller"?IC.out94:IC.in94;sm.appendChild(ar);
sm.appendChild(document.createTextNode((x.kind==="video"?"Video":"Suara")+" - "+hLabel94(x)));
r.appendChild(m);
var mt=el("div","meta");mt.appendChild(el("span","",lstTime(x.at)));r.appendChild(mt);
var cb=el("button","ib cb94");cb.innerHTML=x.kind==="video"?IC.vid:IC.phone;cb.setAttribute("aria-label","Telepon");
cb.onclick=function(e){e.stopPropagation();MS.call(x.kind,pp)};r.appendChild(cb);
r.onclick=function(){try{openThread(pu.rel?pu:pp)}catch(e){}};
box.appendChild(r)})}
setInterval(function(){if(P94==="r"&&root&&root.classList.contains("on")&&stack[stack.length-1]==="l"&&!document.hidden)hist94()},12000);
/* --- halaman status --- */
function drawS94(){
var box=$("sw94");if(!box)return;box.innerHTML="";
var G=stGroups();
function ring(p,grp,own){var rg=el("div","rg94"+(grp?(grp.unseen||own?" un":" sn"):" no"));rg.appendChild(ava(p));return rg}
var me=el("div","row sr94"),rg=ring(ME||{name:"Aku"},G.mine,true);
var pl=el("button","pl94");pl.innerHTML=IC.plus;pl.setAttribute("aria-label","Tambah story");pl.onclick=function(e){e.stopPropagation();stNew()};rg.appendChild(pl);
me.appendChild(rg);
var m=el("div","mid");m.innerHTML="<b><span>Status saya</span></b><small></small>";
m.querySelector("small").textContent=G.mine?G.mine.list.length+" story - ketuk untuk melihat":"Ketuk untuk menambah story";
me.appendChild(m);me.onclick=function(){if(G.mine)stOpen(G.mine.uid);else stNew()};box.appendChild(me);
var un=G.oth.filter(function(g){return g.unseen}),sn=G.oth.filter(function(g){return !g.unseen});
function sec(t,L){if(!L.length)return;box.appendChild(el("div","sec",t));L.forEach(function(g){
var p=userOf(g.uid),r=el("div","row sr94");r.appendChild(ring(p,g,false));
var mm=el("div","mid");mm.innerHTML="<b><span></span></b><small></small>";mm.querySelector("span").textContent=p.name||"Akun";
var lastIso=g.list[g.list.length-1].created_at;
mm.querySelector("small").textContent=ago(lastIso)+(g.list.length>1?" - "+g.list.length+" story":"");
r.appendChild(mm);r.onclick=function(){stOpen(g.uid)};box.appendChild(r)})}
sec("Pembaruan terbaru",un);sec("Sudah dilihat",sn);
if(!G.oth.length)box.appendChild(el("div","empty","Belum ada story dari temanmu. Story hilang otomatis setelah 24 jam."))}
/* --- ikon di daftar chat untuk riwayat panggilan --- */
var cr94=chatRow;chatRow=function(p){
var r=cr94(p);
try{var m=/^Panggilan (suara|video)( - ([0-9][0-9]:[0-9][0-9])| ditolak| tidak terjawab)$/.exec(p.last_body||"");
if(m&&!p.last_deleted){var s=r.querySelector(".mid small");
if(s){var bad=!m[3];s.textContent="";if(p.last_mine)s.appendChild(document.createTextNode("Kamu: "));
var ic=el("span","pi94"+(bad?" rd":""));ic.innerHTML=m[1]==="video"?IC.vid:IC.phone;s.appendChild(ic);
s.appendChild(document.createTextNode("Panggilan "+m[1]+(m[3]?" - "+m[3]:(m[2].indexOf("ditolak")>0?" ditolak":" tidak terjawab"))))}}}catch(e){}
return r};
/* --- telepon: kumpulkan kandidat lebih cepat, kamera lebih tahan banting --- */
gather=function(pc){return new Promise(function(res){
if(pc.iceGatheringState==="complete"){res();return}
var done=false,t2=0,turn=false;
try{(pc.getConfiguration().iceServers||[]).forEach(function(s){[].concat(s.urls||s.url||[]).forEach(function(u){if(String(u).indexOf("turn")===0)turn=true})})}catch(e){}
function fin(){if(done)return;done=true;clearTimeout(t1);clearTimeout(t2);res()}
var t1=setTimeout(fin,3000);
pc.addEventListener("icecandidate",function(e){
if(!e.candidate){fin();return}
var c=e.candidate.candidate||"";
if(c.indexOf(" relay ")>0){clearTimeout(t2);t2=setTimeout(fin,200)}
else if(c.indexOf(" srflx ")>0&&!turn&&!t2)t2=setTimeout(fin,500)});
pc.addEventListener("icegatheringstatechange",function(){if(pc.iceGatheringState==="complete")fin()})})};
getMedia=async function(kind){
var au={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
if(kind==="video"){
var tries=[{audio:au,video:VCON},{audio:au,video:{facingMode:"user"}},{audio:au,video:true}],er=null;
for(var i=0;i<tries.length;i++){try{return await navigator.mediaDevices.getUserMedia(tries[i])}catch(e){er=e;if(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))break}}
var nm=(er&&er.name)||"error";
toast(nm==="NotAllowedError"?"Izin kamera ditolak. Ketuk ikon di sebelah alamat situs > Izin > Kamera > Izinkan. Lanjut suara saja.":"Kamera tidak bisa dibuka ("+nm+"). Tutup aplikasi lain yang memakai kamera. Lanjut suara saja.")}
return await navigator.mediaDevices.getUserMedia({audio:au,video:false})};
var oo94=MS.hooks.onOpen;
MS.hooks.onOpen=function(){if(oo94)try{oo94()}catch(e){}try{iceList()}catch(e){}HLOAD94=false;pan94("h")};
`,
    ],
    [
      "ikon",
      `var ic=el("span","cmi");ic.innerHTML=vid?IC.vid:IC.phone;b.appendChild(ic);`,
      `var ic=el("span","cmi");ic.innerHTML=vid?IC.vid:IC.phone;ic.onclick=function(e){e.stopPropagation();if(cur)MS.call(vid?"video":"voice",cur)};b.appendChild(ic);`,
    ],
    ["putar", `CALL?1500:4000`, `CALL?800:3000`],
    [
      "cepat",
      `function callPollSoon(){setTimeout(callPoll,500);setTimeout(callPoll,1500)}`,
      `function callPollSoon(){setTimeout(callPoll,300);setTimeout(callPoll,900);setTimeout(callPoll,1800)}`,
    ],
    [
      "masuk",
      `state:"incoming",t0:0};tone(true,true);callDraw();break`,
      `state:"incoming",t0:0};tone(true,true);callDraw();try{iceList()}catch(e){}break`,
    ],
  ];
  var CSS = `#ms83 #st83{display:none!important}
#ms83 #b83p{display:none}
#ms83.bn94 #v83l,#ms83.bn94 #v83p{bottom:calc(64px + env(safe-area-inset-bottom))}
#bn94{position:absolute;left:0;right:0;bottom:0;z-index:3;display:none;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:rgba(8,9,15,.94);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-top:1px solid rgba(255,255,255,.1)}
#bn94.on{display:flex}
#bn94 button{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 0 4px;border:0;border-radius:16px;background:transparent;color:#8c92a1;font:inherit;cursor:pointer}
#bn94 button svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#bn94 button span{font-size:11.5px;font-weight:600;letter-spacing:.01em}
#bn94 button.on{color:#fff;background:rgba(255,255,255,.09)}
#bn94 button.on svg{stroke-width:2.1}
#bn94 button i{position:absolute;top:2px;left:calc(50% + 8px);min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:#fff;color:#0a0c12;font:700 10.5px/17px system-ui,sans-serif;text-align:center;font-style:normal;display:none}
#bn94 button i.on{display:block}
#ms83 #v83l .pn94,#ms83 #fb94{display:none}
#ms83 #v83l.p94r #rw94,#ms83 #v83l.p94s #sw94{display:block}
#ms83 #v83l.p94r>.sr,#ms83 #v83l.p94r>.tabs,#ms83 #v83l.p94r>.sc:not(.pn94),#ms83 #v83l.p94s>.sr,#ms83 #v83l.p94s>.tabs,#ms83 #v83l.p94s>.sc:not(.pn94){display:none}
#ms83 #v83l.p94s #fb94{display:flex}
#ms83 #fb94{position:absolute;right:18px;bottom:18px;width:56px;height:56px;border-radius:50%;border:0;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.5);z-index:2;padding:0}
#ms83 #fb94 svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
#ms83 .hf94{display:flex;gap:8px;padding:8px 6px 6px}
#ms83 .hf94 .chip{padding:8px 16px;font-size:13.5px}
#ms83 .hr94 .mid b.rd span{color:#ff7b86}
#ms83 .hr94 .mid small{display:flex;align-items:center;gap:5px}
#ms83 .ar94{display:inline-flex;color:#9aa0ae}
#ms83 .ar94.rd{color:#ff7b86}
#ms83 .ar94 svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#ms83 .hr94 .meta{margin-right:2px}
#ms83 .cb94{width:42px;height:42px;background:rgba(255,255,255,.08)}
#ms83 .pi94{display:inline-flex;vertical-align:-3px;margin-right:6px;color:#b4b9c6}
#ms83 .pi94.rd{color:#ff7b86}
#ms83 .pi94 svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#ms83 .sr94 .rg94{position:relative;width:56px;height:56px;border-radius:50%;padding:3px;flex:none}
#ms83 .rg94.un{background:linear-gradient(135deg,#fff,#7d8497)}
#ms83 .rg94.sn{background:rgba(255,255,255,.22)}
#ms83 .rg94.no{background:transparent;border:2px dashed rgba(255,255,255,.28);padding:2px}
#ms83 .rg94 .av{width:100%;height:100%;border:2.5px solid #06070c}
#ms83 .pl94{position:absolute;right:-3px;bottom:-3px;width:24px;height:24px;border-radius:50%;border:2.5px solid #07080e;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;padding:0;display:flex;align-items:center;justify-content:center}
#ms83 .pl94 svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}
#ms83 .cm91 .cmb{display:none}
#ms83 .cm91 .cmi{cursor:pointer}
#ms83:has(#sv87) #bn94,#ms83:has(#sc87) #bn94{display:none}
`;
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("bn94build") >= 0) continue;
    if (s.indexOf("function callMsg91(") < 0) {
      bad.push("langkah91b-belum");
      continue;
    }
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    t = t.replace("</style>", function () {
      return CSS + "</style>";
    });
    ADDON[i] = t;
    ok++;
  }
  if (!ok) ADDON.push("<script>console.warn('langkah94 gagal: " + bad.join(",") + "')</script>");
})();
