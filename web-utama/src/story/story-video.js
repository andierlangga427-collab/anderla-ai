// Story video
(function () {
  var P = [
    [
      "hook",
      `window.MS.ask=ask86;window.__ms86=1;`,
      `window.MS.ask=ask86;window.__ms86=1;/* ===== langkah 92: story video (maks 1 menit, dikompres di HP) ===== */
function vidSkin92(){
var d=$("cd87");if(!d||!SC)return;var vv=$("cv92");
if(SC.vid&&SC.mode==="photo"&&SC.url){$("ci87").style.display="none";
if(!vv){vv=document.createElement("video");vv.id="cv92";vv.controls=true;vv.playsInline=true;vv.loop=true;vv.setAttribute("playsinline","");d.insertBefore(vv,d.firstChild)}
if(vv.getAttribute("data-u")!==SC.url){vv.setAttribute("data-u",SC.url);vv.src=SC.url;vv.muted=true;var pl=vv.play();if(pl&&pl.catch)pl.catch(function(){})}}
else if(vv)vv.remove()}
function vidSet92(blob,cam){
if(!SC)return;if(SC.url){try{URL.revokeObjectURL(SC.url)}catch(e){}}
SC.blob=blob;SC.url=URL.createObjectURL(blob);SC.mode="photo";SC.vid=true;SC.cam=cam;stSkin()}
function vidBar92(on,txt,pct,cancel){
var o=$("cp92");if(!on){if(o)o.remove();return}
if(!o){o=el("div","");o.id="cp92";o.innerHTML='<div class="cpb"><b id="cpt92"></b><div class="cpr"><i id="cpi92"></i></div><button class="btn" id="cpx92">Batal</button></div>';var c=$("sc87");if(c)c.appendChild(o);$("cpx92").onclick=function(){if(o._x)o._x()}}
$("cpt92").textContent=txt;$("cpi92").style.width=Math.round(pct*100)+"%";o._x=cancel||null}
function vidPick92(file,cam){
var u=URL.createObjectURL(file),v=document.createElement("video");v.preload="metadata";v.muted=true;
v.onloadedmetadata=function(){var d=v.duration;try{URL.revokeObjectURL(u)}catch(e){}
if(!isFinite(d)||d<=0){toast("Video tidak bisa dibaca.");return}
if(d>61){toast("Video maksimal 1 menit. Durasi videomu "+Math.round(d)+" detik, potong dulu.");return}
var mt=String(file.type||"").split(";")[0];
if(file.size<=12*1048576&&(mt==="video/mp4"||mt==="video/webm"||mt==="video/quicktime")){vidSet92(file,cam);return}
vidComp92(file,d).then(function(b){if(b)vidSet92(b,cam)}).catch(function(e){vidBar92(false);if(file.size<=30*1048576&&(mt==="video/mp4"||mt==="video/webm"||mt==="video/quicktime")){vidSet92(file,cam);toast("Video tidak bisa dikompres, dipakai apa adanya.")}else toast("Video terlalu besar dan tidak bisa dikompres di browser ini.")})};
v.onerror=function(){try{URL.revokeObjectURL(u)}catch(e){}toast("Video tidak bisa dibaca. Coba format MP4.")};
v.src=u}
function vidComp92(file,dur){
return new Promise(function(res,rej){
if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return rej(new Error("x"));
var mime="";["video/webm;codecs=vp8,opus","video/webm","video/mp4"].forEach(function(m){if(!mime&&MediaRecorder.isTypeSupported(m))mime=m});
if(!mime)return rej(new Error("x"));
var v=document.createElement("video"),url=URL.createObjectURL(file),stop=false,rec=null,raf=0,ac=null;
v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";
function done(err,blob){if(stop)return;stop=true;cancelAnimationFrame(raf);try{v.pause()}catch(e){}try{URL.revokeObjectURL(url)}catch(e){}try{if(ac)ac.close()}catch(e){}vidBar92(false);if(err)rej(err);else res(blob)}
v.onerror=function(){done(new Error("x"))};
v.onloadedmetadata=function(){
var sc=Math.min(1,640/Math.max(v.videoWidth||640,v.videoHeight||640)),w=Math.max(2,Math.round((v.videoWidth||640)*sc/2)*2),h=Math.max(2,Math.round((v.videoHeight||360)*sc/2)*2);
var cv=document.createElement("canvas");cv.width=w;cv.height=h;var cx=cv.getContext("2d");
var vs=cv.captureStream(24),tr=vs.getVideoTracks()[0],ms=new MediaStream([tr]);
try{ac=new (window.AudioContext||window.webkitAudioContext)();var src=ac.createMediaElementSource(v),dst=ac.createMediaStreamDestination();src.connect(dst);dst.stream.getAudioTracks().forEach(function(t){ms.addTrack(t)})}catch(e){}
var chunks=[];
try{rec=new MediaRecorder(ms,{mimeType:mime,videoBitsPerSecond:1100000,audioBitsPerSecond:64000})}catch(e){return done(e)}
rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
rec.onstop=function(){if(stop)return;var b=new Blob(chunks,{type:mime.split(";")[0]});if(b.size<1000)return done(new Error("x"));done(null,b)};
rec.onerror=function(){done(new Error("x"))};
function draw(){if(stop)return;try{cx.drawImage(v,0,0,w,h)}catch(e){}
vidBar92(true,"Memproses video... jangan tutup halaman",Math.min(1,(v.currentTime||0)/dur),function(){done(new Error("batal"))});
if(v.ended||v.currentTime>=dur-0.05){try{rec.stop()}catch(e){done(new Error("x"))}return}
raf=requestAnimationFrame(draw)}
v.onended=function(){if(!stop){try{rec.stop()}catch(e){}}};
vidBar92(true,"Memproses video... jangan tutup halaman",0,function(){done(new Error("batal"))});
rec.start(500);var pl=v.play();if(pl&&pl.catch)pl.catch(function(){done(new Error("x"))});draw()};
v.src=url})}
`,
    ],
    ["pilih", `f.accept="image/*";if(cam)`, `f.accept="image/*,video/*";if(cam)`],
    [
      "ubah",
      `if(!x)return;procImg(x,`,
      `if(!x)return;if(/^video/.test(x.type||"")||/[.](mp4|mov|webm|3gp|m4v)$/i.test(x.name||"")){vidPick92(x,cam);return}procImg(x,`,
    ],
    ["foto", `SC.mode="photo";SC.cam=cam;stSkin()`, `SC.mode="photo";SC.vid=false;SC.cam=cam;stSkin()`],
    [
      "kulit",
      `if(!tx&&SC.url)$("ci87").src=SC.url;`,
      `if(!tx&&SC.url&&!SC.vid)$("ci87").src=SC.url;vidSkin92();`,
    ],
    [
      "kirim",
      `await rpc("chat_story_add",{p_kind:"image",`,
      `await rpc("chat_story_add",{p_kind:(SC.vid?"video":"image"),`,
    ],
    [
      "sibuk",
      `SC.busy=true;btn.disabled=true;`,
      `SC.busy=true;btn.disabled=true;if(SC.vid)toast("Mengunggah video...");`,
    ],
    [
      "lihat",
      `var im=document.createElement("img");im.onload=function(){ph.remove();`,
      `var im=document.createElement(s.kind==="video"?"video":"img");if(s.kind==="video"){im.playsInline=true;im.setAttribute("playsinline","");im.onloadedmetadata=function(){var go=function(){ph.remove();if(SV&&SV.q[SV.qi].list[SV.i]===s){var du=isFinite(im.duration)?im.duration*1000+300:61000;stStart(Math.min(61000,Math.max(2000,du)));var pp=im.play();if(pp&&pp.catch)pp.catch(function(){im.muted=true;im.play().catch(function(){})})}};if(!isFinite(im.duration)){im.ontimeupdate=function(){im.ontimeupdate=null;im.currentTime=0;go()};im.currentTime=1e101}else go()};im.onended=function(){if(SV&&SV.q[SV.qi].list[SV.i]===s&&SV.run){SV.run=false;stNext()}};}im.onload=function(){ph.remove();`,
    ],
    [
      "henti",
      `if(!(SV.hold||SV.typ||SV.sh))SV.acc+=n-SV.last;`,
      `var vv=document.querySelector("#sd87 video"),pz=!!(SV.hold||SV.typ||SV.sh);if(vv){if(pz&&!vv.paused)vv.pause();else if(!pz&&vv.paused&&!vv.ended&&vv.readyState>2)vv.play().catch(function(){})}if(!pz)SV.acc+=n-SV.last;`,
    ],
    ["balas", `:"foto";await rpc("chat_send"`, `:(s.kind==="video"?"video":"foto");await rpc("chat_send"`],
  ];
  var CSS = `#ms83 .cbd #cv92{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;background:#000;z-index:0}
#ms83 .cbd #cc87{z-index:2}
#ms83 .sbd video{width:100%;height:100%;object-fit:contain;background:#000}
#cp92{position:absolute;inset:0;z-index:9;background:rgba(5,6,10,.86);display:flex;align-items:center;justify-content:center}
#cp92 .cpb{width:78%;max-width:320px;text-align:center}
#cp92 b{display:block;font-size:15px;margin-bottom:14px}
#cp92 .cpr{height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;margin-bottom:18px}
#cp92 .cpr i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8e94a3,#fff);border-radius:99px;transition:width .3s}
`;
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("vidPick92") >= 0) continue;
    if (s.indexOf("function stPick(") < 0) continue;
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
  if (!ok) ADDON.push("<script>console.warn('langkah92 gagal: " + bad.join(",") + "')</script>");
})();
