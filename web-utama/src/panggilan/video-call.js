// Video call
(function () {
  var P = [
    [
      "hook",
      `window.MS.ask=ask86;window.__ms86=1;`,
      `window.MS.ask=ask86;window.__ms86=1;
/* ===== langkah 97: video call (diagnosa kamera, desain video sendiri, video lawan lebih andal) ===== */
function rep97(t,e,x){try{var m="[video] "+t+" "+((e&&e.name)||"")+": "+((e&&e.message)||"")+(x?" | "+x:"")+" | "+navigator.userAgent.slice(0,70);var b=JSON.stringify({m:m.slice(0,250),p:location.pathname});if(navigator.sendBeacon)navigator.sendBeacon("/api/err",new Blob([b],{type:"application/json"}))}catch(z){}}
function camMsg97(n,mic){
var w=mic?"Mikrofon":"Kamera";
if(n==="NotAllowedError"||n==="SecurityError")return [w+" diblokir","Izin "+w.toLowerCase()+" belum diberikan untuk situs ini.","1. Ketuk ikon di sebelah kiri alamat situs, pilih Izin, lalu "+w+", lalu Izinkan.","2. Kalau tetap gagal: Pengaturan HP > Aplikasi > Chrome > Izin > "+w+" > Izinkan.","3. Muat ulang halaman ini, lalu coba lagi."];
if(n==="NotFoundError"||n==="OverconstrainedError"||n==="DevicesNotFoundError")return [w+" tidak ditemukan","HP tidak menemukan "+w.toLowerCase()+" yang bisa dipakai browser.","Cek apakah "+w.toLowerCase()+" berfungsi di aplikasi lain, lalu coba lagi."];
if(n==="NotReadableError"||n==="AbortError"||n==="TrackStartError")return [w+" sedang dipakai","Aplikasi atau tab lain sedang memakai "+w.toLowerCase()+".","Tutup aplikasi kamera, WhatsApp, Zoom, dan tab Chrome lain, lalu coba lagi."];
return [w+" gagal dibuka","Terjadi masalah saat membuka "+w.toLowerCase()+".","Muat ulang halaman, lalu coba lagi."]}
function camAsk97(err,mic,noVoice){return new Promise(function(res){
var old=document.getElementById("cf97");if(old)old.remove();
var o=el("div","");o.id="cf97";var m=camMsg97(err&&err.name,mic);
var bx=el("div","bx97");bx.appendChild(el("h3","",m[0]));bx.appendChild(el("p","",m[1]));
for(var i=2;i<m.length;i++)bx.appendChild(el("p","st97",m[i]));
bx.appendChild(el("p","kd97","Kode: "+((err&&err.name)||"error")));
var row=el("div","rw97");
function btn(t,v,c){var b=el("button","b97"+(c?" "+c:""),t);b.onclick=function(){o.remove();res(v)};row.appendChild(b)}
btn("Coba lagi","retry","pr");
if(!noVoice)btn("Suara saja","voice");
btn(noVoice?"Tutup":"Batal","cancel");
bx.appendChild(row);o.appendChild(bx);document.body.appendChild(o)})}
function batal97(){var x=new Error("batal");x.batal97=true;return x}
setTimeout(function(){getMedia=async function(kind){
var au={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
if(kind==="video"){
for(;;){
var tries=[{audio:au,video:VCON},{audio:au,video:{facingMode:"user"}},{audio:au,video:true}],er=null;
for(var i=0;i<tries.length;i++){try{return await navigator.mediaDevices.getUserMedia(tries[i])}catch(e){er=e;if(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))break}}
var micBad=false;
try{var pr=await navigator.mediaDevices.getUserMedia({audio:true});pr.getTracks().forEach(function(t){t.stop()})}catch(e2){micBad=true;er=e2}
rep97(micBad?"mikrofon":"kamera",er);
var ch=await camAsk97(er,micBad,false);
if(ch==="retry")continue;
if(ch==="cancel")throw batal97();
break}}
try{return await navigator.mediaDevices.getUserMedia({audio:au,video:false})}
catch(e){rep97("mikrofon",e);var c2=await camAsk97(e,true,true);if(c2==="retry")return getMedia(kind);throw batal97()}}},0);
/* video lawan: dianggap ada hanya bila trek benar-benar mengalir */
setInterval(function(){var C=CALL;if(!C||C.state!=="active"||C.kind!=="video"||C.dg97)return;
if(Date.now()-C.t0<10000)return;var rv=cl("rv91");if(rv&&rv.videoWidth>0)return;
C.dg97=1;var pc=C.pc;
rep97("tanpa-video-lawan",null,"conn="+(pc?pc.connectionState:"-")+" ice="+(pc?pc.iceConnectionState:"-")+" trk="+(C.rs?C.rs.getTracks().map(function(t){return t.kind+":"+t.readyState+":"+(t.muted?"m":"u")}).join(","):"-")+" lv="+(hasLocalVideo(C)?"ya":"tidak"));
toast("Video lawan belum tampil. Minta lawan bicara mengaktifkan kamera.")},3000);
`,
    ],
    [
      "mic-keluar",
      `catch(e){CALL=null;callClose();toast("Izin mikrofon ditolak. Aktifkan di pengaturan situs browser.");return}`,
      `catch(e){CALL=null;callClose();if(!(e&&e.batal97))toast("Panggilan tidak bisa dimulai ("+((e&&e.name)||"error")+").");return}`,
    ],
    [
      "mic-masuk",
      `catch(e){toast("Izin mikrofon ditolak.");callEnd(true);return}`,
      `catch(e){if(!(e&&e.batal97))toast("Panggilan tidak bisa dijawab ("+((e&&e.name)||"error")+").");callEnd(true);return}`,
    ],
    [
      "naik",
      `catch(e){toast((e&&e.name==="NotAllowedError")?"Izin kamera ditolak. Aktifkan di pengaturan situs.":("Video tidak bisa dinyalakan"+(e&&e.message?": "+e.message:"")))}`,
      `catch(e){rep97("naik-video",e);camAsk97(e,false,true).then(function(c){if(c==="retry")setTimeout(callVid,60)})}`,
    ],
    [
      "jenis",
      `var ice=await iceList();var pc=mkPc(C,ice);addLocal(C,stream);`,
      `C.kind=stream.getVideoTracks().length?"video":"voice";var ice=await iceList();var pc=mkPc(C,ice);addLocal(C,stream);`,
    ],
    [
      "trek",
      `if(e.track.kind==="video"){C.rvid=true;callDraw()}`,
      `if(e.track.kind==="video"){var vt97=e.track;C.rvid=!vt97.muted;vt97.onunmute=function(){C.rvid=true;callDraw()};vt97.onmute=function(){C.rvid=false;callDraw()};callDraw()}`,
    ],
  ];
  var CSS = `#cl91.k-video:not(.inc):before{z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.66),rgba(0,0,0,0) 26%,rgba(0,0,0,0) 56%,rgba(0,0,0,.8))}
#cl91.k-video.lvid:not(.hasv):not(.inc) #lv91{display:block;position:absolute;left:0;right:auto;top:0;width:100%;height:100%;border:0;border-radius:0;box-shadow:none;z-index:0}
#cl91.k-video.lvid:not(.inc) .cmid{visibility:hidden}
#cl91.k-video.lvid:not(.inc) .cbg{display:none}
#cl91.k-video:not(.inc) .ctt{text-align:left;padding-left:2px}
#cl91.k-video:not(.inc) .cst{display:flex;align-items:center}
#cl91.k-video:not(.inc) .cst:before{content:"VIDEO";font-size:10.5px;font-weight:700;letter-spacing:.09em;background:rgba(255,255,255,.2);padding:2px 8px;border-radius:99px;margin-right:8px}
#cl91.k-video:not(.inc) .cen{justify-content:flex-start}
#cl91.k-video:not(.inc) h2{text-shadow:0 1px 8px rgba(0,0,0,.6)}
#cl91.k-video.hasv #lv91{width:96px;height:136px;border-radius:20px;border:2px solid rgba(255,255,255,.7)}
#cl91.k-video:not(.inc) .cbt{padding-bottom:calc(env(safe-area-inset-bottom) + 24px)}
#cl91.k-video:not(.inc) .cpn{width:max-content;max-width:100%;box-sizing:border-box;margin:0 auto;gap:12px;padding:10px 14px;border-radius:999px;background:rgba(0,0,0,.42);justify-content:center;align-items:center}
#cl91.k-video:not(.inc) .cbtn em{display:none}
#cl91.k-video:not(.inc) .cbtn{min-width:0}
#cl91.k-video:not(.inc) .cbtn .ci{width:52px;height:52px}
#cl91.k-video:not(.inc) .cbtn.rd .ci{width:62px;height:62px}
#cf97{position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,sans-serif}
#cf97 .bx97{width:100%;max-width:360px;background:#12141c;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:20px 18px;box-sizing:border-box}
#cf97 h3{margin:0 0 8px;font-size:19px}
#cf97 p{margin:0 0 8px;font-size:14.5px;line-height:1.5;color:#d7dae4}
#cf97 .st97{padding-left:2px;color:#c3c8d6}
#cf97 .kd97{font-size:12px;color:#8c92a1}
#cf97 .rw97{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
#cf97 .b97{flex:1;min-width:90px;padding:12px 10px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font:inherit;font-size:14.5px}
#cf97 .b97.pr{background:#fff;color:#0a0c12;border-color:#fff;font-weight:700}
`;
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("camAsk97") >= 0) continue;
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
  if (!ok) ADDON.push("<script>console.warn('langkah97 gagal: " + bad.join(",") + "')</script>");
})();
