// Nada dering dan getar
(function () {
  var P = [
    [
      "hook",
      `window.MS.ask=ask86;window.__ms86=1;`,
      `window.MS.ask=ask86;window.__ms86=1;
/* ===== langkah 95: nada dering sendiri, suara panggilan lebih keras, getar ===== */
var GN95=1.4,GK95=2.2;
function ac95(){
try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
if(!ACX)ACX=new AC();if(ACX.state==="suspended")ACX.resume();
if(!ACX.__m95){var mg=ACX.createGain();mg.gain.value=0.9;var cp=ACX.createDynamicsCompressor();mg.connect(cp);cp.connect(ACX.destination);ACX.__m95=mg}
return ACX}catch(e){return null}}
function note95(f,t,d,v){
var c=ACX,o1=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();
o1.type="sine";o1.frequency.value=f;o2.type="triangle";o2.frequency.value=f*2;
var g2=c.createGain();g2.gain.value=0.25;
g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.01);g.gain.exponentialRampToValueAtTime(0.0008,t+d);
o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(c.__m95);
o1.start(t);o2.start(t);o1.stop(t+d+0.05);o2.stop(t+d+0.05)}
var SEQ95=[659,784,1047,784,659,784,1047,1319,1047,784,1047,1319,1568,1319,1047,784];
tone=function(on,incoming){
if(TONE){clearInterval(TONE);TONE=0}
if(!on)return;
function play(){try{if(!ac95())return;var t=ACX.currentTime+0.03;
if(incoming){SEQ95.forEach(function(f,i){note95(f,t+i*0.17,0.36,i%4===0?0.6:0.45)});
if(navigator.vibrate)navigator.vibrate([500,250,500,250,500])}
else{[0,0.35].forEach(function(o){note95(425,t+o,0.3,0.3)})}}catch(e){}}
play();TONE=setInterval(play,incoming?3600:2200)};
function unlock95(){var c=ac95();if(!c)return;try{var b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(e){}
if(c.state==="running"){["pointerdown","touchend","click","keydown"].forEach(function(n){document.removeEventListener(n,unlock95,true)})}}
["pointerdown","touchend","click","keydown"].forEach(function(n){document.addEventListener(n,unlock95,true)});
function boost95(C,tr){
if(C.bg||!tr)return;
try{var c=ac95();if(!c)return;
var src=c.createMediaStreamSource(new MediaStream([tr])),g=c.createGain(),cp=c.createDynamicsCompressor();
g.gain.value=C.spk?GK95:GN95;src.connect(g);g.connect(cp);cp.connect(c.destination);
C.bg=g;C.bs=src;var rv=cl("rv91");if(rv)rv.muted=true}catch(e){}}
callSpk=async function(){var C=CALL;if(!C)return;C.spk=!C.spk;if(C.bg)C.bg.gain.value=C.spk?GK95:GN95;callDraw()};
window.MS.dbg95=function(){return CALL&&CALL.bg?CALL.bg.gain.value:null};
`,
    ],
    [
      "suara",
      `if(e.track.kind==="video"){C.rvid=true;callDraw()}};`,
      `if(e.track.kind==="audio")boost95(C,e.track);if(e.track.kind==="video"){C.rvid=true;callDraw()}};`,
    ],
    [
      "getar",
      `if(C.state!=="active"){C.state="active";C.t0=Date.now();tone(false);callDraw()}`,
      `if(C.state!=="active"){C.state="active";C.t0=Date.now();tone(false);try{if(navigator.vibrate)navigator.vibrate(90)}catch(x){}callDraw()}`,
    ],
    [
      "keras",
      `if(typeof HTMLMediaElement!=="undefined"&&HTMLMediaElement.prototype.setSinkId&&!CMOB&&!lv)pb(IC.spk,"Speaker",function(){callSpk()},C.spk?"on":"");`,
      `if(!lv)pb(IC.spk,"Keras",function(){callSpk()},C.spk?"on":"");`,
    ],
  ];
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("boost95") >= 0) continue;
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
    ADDON[i] = t;
    ok++;
  }
  if (!ok) ADDON.push("<script>console.warn('langkah95 gagal: " + bad.join(",") + "')</script>");
})();
