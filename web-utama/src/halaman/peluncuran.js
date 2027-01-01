// Kunci web sebelum peluncuran
const LNC_C = { t: 0, d: null };

async function lncRead(env) {
  const now = Date.now();
  if (LNC_C.d && now - LNC_C.t < 10000) return LNC_C.d;
  const base = String(env.SUPABASE_URL || "https://PROJECT-ID.supabase.co").replace(/\/+$/, "");
  const anon = env.SUPABASE_ANON_KEY || "sb_publishable_ISI_PUNYAMU";
  try {
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 3000);
    const r = await fetch(base + "/rest/v1/launch?id=eq.1&select=enabled,launch_at,founder,legal", {
      headers: { apikey: anon },
      signal: ctl.signal,
    });
    clearTimeout(tm);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const rows = await r.json();
    const row = Array.isArray(rows) && rows[0] ? rows[0] : null;
    const at = row && row.launch_at ? Date.parse(row.launch_at) : NaN;
    LNC_C.d = {
      enabled: !!(row && row.enabled && !isNaN(at)),
      at: isNaN(at) ? 0 : at,
      launch_at: !isNaN(at) ? new Date(at).toISOString() : null,
      founder: String((row && row.founder) || "Andi Erlangga").slice(0, 60),
      legal: String((row && row.legal) || "").slice(0, 1500),
    };
    LNC_C.t = now;
  } catch (e) {
    // Gagal membaca: pakai data terakhir; kalau belum ada, web dibiarkan terbuka (jangan sampai terkunci tanpa sengaja)
    if (!LNC_C.d) LNC_C.d = { enabled: false, at: 0, launch_at: null, founder: "Andi Erlangga", legal: "" };
    LNC_C.t = now - 5000;
  }
  return LNC_C.d;
}

function lncBypass(request, env) {
  const k = String(env.LAUNCH_BYPASS || "");
  return k.length >= 8 && request.headers.get("X-Launch-Preview") === k;
}

async function launchGate(request, env, url) {
  const p = url.pathname;
  const isApi = p === "/api/chat" || p === "/api/tts" || p === "/api/web";
  if (p !== "/api/launch" && !isApi) return null;
  if (request.method === "OPTIONS") return null;
  const d = await lncRead(env);
  const bypass = lncBypass(request, env);
  const locked = d.enabled && Date.now() < d.at && !bypass;
  if (p === "/api/launch") {
    if (request.method !== "GET") return null;
    return new Response(
      JSON.stringify({
        enabled: d.enabled,
        launch_at: d.launch_at,
        founder: d.founder,
        legal: d.legal,
        now: new Date().toISOString(),
        bypass: bypass,
      }),
      { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } },
    );
  }
  if (!locked) return null;
  return new Response(
    JSON.stringify({
      error: "Belum diluncurkan",
      detail: "Anderla AI belum diluncurkan. Sampai jumpa saat peluncuran!",
    }),
    { status: 403, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } },
  );
}

ADDON.push(`<script>
(function(){
if(window.__lnc)return;window.__lnc=1;
var LOGO="data:image/webp;base64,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";
var SITE="www.anderla-ai.my.id";
var logoImg=new Image();logoImg.src=LOGO;
var pv="";
try{var qp=new URLSearchParams(location.search).get("lp");if(qp){sessionStorage.setItem("lncp",qp);history.replaceState(null,"",location.pathname)}pv=sessionStorage.getItem("lncp")||""}catch(e){}
if(pv){var of=window.fetch;window.fetch=function(u,o){try{var s=typeof u==="string"?u:(u&&u.url)||"";if(s.charAt(0)==="/"||s.indexOf(location.origin)===0){o=o||{};var h=new Headers(o.headers||(typeof u!=="string"&&u.headers)||{});h.set("X-Launch-Preview",pv);o.headers=h}}catch(e){}return of.call(this,u,o)}}

var D=null,off=0,ov=null,phase="idle",lastSec=-1,tmr=0,poll=0;
var cv=null,cx=null,W=0,H=0,dpr=1,galS=null,bgStars=[],ten=false,dig=0,digT=0,flashA=0,flashH=0,fl=[],sp=[],gpts=[],gimg=null,spr=[],lastTs=0;
var ac=null,mg=null,rv=null,nb=null,padG=null;
function nowS(){return Date.now()+off}
function atMs(){return D&&D.launch_at?Date.parse(D.launch_at):0}
function isLocked(d){return !!(d&&d.enabled&&!d.bypass&&d.launch_at&&Date.parse(d.launch_at)>nowS())}
function pad2(n){return(n<10?"0":"")+n}

/* ================= SUARA (WebAudio buatan sendiri) ================= */
function A(){
if(ac)return ac;
var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
try{ac=new C()}catch(e){return null}
mg=ac.createGain();mg.gain.value=.9;
var cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.knee.value=18;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.3;
mg.connect(cp);cp.connect(ac.destination);
var len=Math.floor(ac.sampleRate*2.8),ib=ac.createBuffer(2,len,ac.sampleRate),c,i,d;
for(c=0;c<2;c++){d=ib.getChannelData(c);for(i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4)}
rv=ac.createConvolver();rv.buffer=ib;var rg=ac.createGain();rg.gain.value=.36;rv.connect(rg);rg.connect(mg);
var nl=ac.sampleRate*2;nb=ac.createBuffer(1,nl,ac.sampleRate);d=nb.getChannelData(0);
var b0=0;for(i=0;i<nl;i++){b0=b0*.82+(Math.random()*2-1)*.18;d[i]=b0*3}
return ac}
function dest(n,wet){n.connect(mg);if(wet){var s=ac.createGain();s.gain.value=wet;n.connect(s);s.connect(rv)}}
function noiseSrc(){var s=ac.createBufferSource();s.buffer=nb;s.loop=true;return s}
function unlock(){
var a=A();if(!a)return;
try{if(a.state==="suspended")a.resume()}catch(e){}
if(!a.__on){a.__on=1;var t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.value=520;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g);dest(g,.3);o.start(t);o.stop(t+.3)}
if(ov){var p=ov.querySelector(".snd");if(p){p.classList.add("ok");p.querySelector("span").textContent="Suara aktif"}}}
function sTick(sec){
if(!ac||ac.state!=="running")return;
var t=ac.currentTime,hi=sec<=3,o=ac.createOscillator(),g=ac.createGain();
o.type="sine";o.frequency.setValueAtTime(hi?988:660,t);
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(hi?.3:.18,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+(hi?.24:.13));
o.connect(g);dest(g,.25);o.start(t);o.stop(t+.35);
if(hi){var o2=ac.createOscillator(),g2=ac.createGain();o2.type="sine";o2.frequency.setValueAtTime(95,t);o2.frequency.exponentialRampToValueAtTime(48,t+.25);g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(.34,t+.015);g2.gain.exponentialRampToValueAtTime(.0001,t+.3);o2.connect(g2);dest(g2,.15);o2.start(t);o2.stop(t+.4)}}
function sPad(){
if(!ac||ac.state!=="running")return;
var t=ac.currentTime,f=ac.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(900,t+10);
var g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11,t+9.5);g.gain.exponentialRampToValueAtTime(.0001,t+10.6);
[110,110.9,165].forEach(function(fr){var o=ac.createOscillator();o.type="sawtooth";o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(fr*1.5,t+10);o.connect(f);o.start(t);o.stop(t+10.7)});
f.connect(g);dest(g,.3)}
function sWhoosh(at,dur){
if(!ac||ac.state!=="running")return;
var s=noiseSrc(),bp=ac.createBiquadFilter();bp.type="bandpass";bp.Q.value=.9;
bp.frequency.setValueAtTime(160,at);bp.frequency.exponentialRampToValueAtTime(3600,at+dur);
var g=ac.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.5,at+dur*.96);g.gain.linearRampToValueAtTime(.0001,at+dur+.05);
s.connect(bp);bp.connect(g);dest(g,.3);s.start(at);s.stop(at+dur+.1);
var o=ac.createOscillator(),og=ac.createGain();o.type="sine";o.frequency.setValueAtTime(42,at);o.frequency.exponentialRampToValueAtTime(120,at+dur);
og.gain.setValueAtTime(.0001,at);og.gain.exponentialRampToValueAtTime(.34,at+dur*.96);og.gain.linearRampToValueAtTime(.0001,at+dur+.05);
o.connect(og);dest(og,.1);o.start(at);o.stop(at+dur+.1)}
function sBoom(at){
if(!ac||ac.state!=="running")return;
var o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.setValueAtTime(82,at);o.frequency.exponentialRampToValueAtTime(30,at+1.7);
g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.85,at+.05);g.gain.exponentialRampToValueAtTime(.0001,at+3.4);
o.connect(g);dest(g,.4);o.start(at);o.stop(at+3.5);
var s=noiseSrc(),lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(1100,at);lp.frequency.exponentialRampToValueAtTime(90,at+2.4);
var ng=ac.createGain();ng.gain.setValueAtTime(.0001,at);ng.gain.exponentialRampToValueAtTime(.5,at+.04);ng.gain.exponentialRampToValueAtTime(.0001,at+2.7);
s.connect(lp);lp.connect(ng);dest(ng,.45);s.start(at);s.stop(at+2.8);
[523.25,784,1046.5,1568].forEach(function(fr,i){var q=ac.createOscillator(),qg=ac.createGain();q.type="sine";q.frequency.value=fr;
qg.gain.setValueAtTime(.0001,at+.25);qg.gain.exponentialRampToValueAtTime(.05-i*.008,at+.9);qg.gain.exponentialRampToValueAtTime(.0001,at+4.2);
q.connect(qg);dest(qg,.7);q.start(at+.25);q.stop(at+4.3)})}

function sChime(at){
if(!ac||ac.state!=="running")return;
[1174.7,1568,2349.3].forEach(function(fr,i){var o=ac.createOscillator(),g=ac.createGain(),a=at+i*.09;o.type="sine";o.frequency.value=fr;
g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(.06,a+.03);g.gain.exponentialRampToValueAtTime(.0001,a+2.2);o.connect(g);dest(g,.8);o.start(a);o.stop(a+2.3)})}

/* ================= TAMPILAN ================= */
function css(){
var s=document.createElement("style");
s.textContent=[
"#lnc{position:fixed;inset:0;z-index:2147483000;overflow:hidden;color:#fff;font-family:inherit;background:#000;touch-action:manipulation}",
"#lnc .in{z-index:1;position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.4vh,22px);padding:24px 16px;text-align:center;transition:opacity .8s ease;text-shadow:0 1px 14px rgba(0,0,0,.5)}",
"#lnc.cine .in{opacity:0;pointer-events:none}",
"#lnc .lg0{width:clamp(44px,8vh,58px);height:clamp(44px,8vh,58px);border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.3),0 0 18px rgba(190,210,255,.45)}",
"#lnc h1{margin:0;font-size:clamp(20px,5.4vw,30px);font-weight:700;letter-spacing:.34em;padding-left:.34em}",
"#lnc .sub{font-size:clamp(11px,3vw,14px);letter-spacing:.2em;font-weight:600;opacity:.92;padding-left:.2em}",
"#lnc .cd{display:flex;gap:clamp(8px,2.4vw,16px);margin-top:4px}",
"#lnc .u{min-width:clamp(62px,19vw,96px);padding:12px 6px 9px;border-radius:18px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.4);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 28px rgba(0,0,0,.22)}",
"#lnc .u b{display:block;font-size:clamp(28px,9vw,46px);font-weight:700;line-height:1.05;font-variant-numeric:tabular-nums}",
"#lnc .u i{display:block;margin-top:4px;font-style:normal;font-size:10px;letter-spacing:.16em;opacity:.85}",
"#lnc .fd{margin-top:6px;font-size:12px;letter-spacing:.3em;opacity:.85;padding-left:.3em}",
"#lnc .fn{font-size:clamp(17px,4.6vw,22px);font-weight:600;letter-spacing:.08em;margin-top:-6px}",
"#lnc .snd{z-index:3;position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;display:flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:12.5px;cursor:pointer;transition:opacity .6s ease}",
"#lnc .snd.ok{opacity:.7}#lnc.cine .snd.ok{opacity:0}",
"#lnc .snd svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
"#lnc canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0}",
"#lnc.ten .in,#lnc.ten .snd{opacity:0!important;transition:none!important;pointer-events:none}",
].join("").split("__LOGO__").join(LOGO);
document.head.appendChild(s)}

function build(){
css();
ov=document.createElement("div");ov.id="lnc";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Hitung mundur peluncuran Anderla AI");
ov.innerHTML=
'<canvas></canvas>'
+'<button type="button" class="snd"><svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg><span>Nyalakan suara</span></button>'
+'<div class="in"><img class="lg0" alt="" src="'+LOGO+'"><h1>ANDERLA AI</h1><div class="sub">LAUNCHED ON GOOGLE</div>'
+'<div class="cd"><div class="u dd"><b>00</b><i>HARI</i></div><div class="u hh"><b>00</b><i>JAM</i></div><div class="u mm"><b>00</b><i>MENIT</i></div><div class="u ss"><b>00</b><i>DETIK</i></div></div>'
+'<div class="fd">FOUNDER</div><div class="fn"></div></div>';
document.body.appendChild(ov);
document.documentElement.style.overflow="hidden";
cv=ov.querySelector("canvas");sizeCv();initBg();makeSprites();
setTimeout(function(){if(!galS)galS=makeGalaxy()},40);
window.addEventListener("resize",sizeCv);
requestAnimationFrame(countLoop);
ov.addEventListener("pointerdown",unlock);
ov.querySelector(".snd").addEventListener("click",function(e){e.stopPropagation();unlock()});
fill()}
function fill(){
if(!ov||!D)return;
ov.querySelector(".fn").textContent=D.founder||"Andi Erlangga";}
function paint(){
if(!ov||phase!=="count")return;
var rem=atMs()-nowS();
if(rem<=0){cinema();return}
var s=Math.ceil(rem/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sc=s%60;
function set(c,v){var e=ov.querySelector(c+" b");if(e&&e.textContent!==v)e.textContent=v}
set(".dd",pad2(d));set(".hh",pad2(h));set(".mm",pad2(m));set(".ss",pad2(sc));
ov.querySelector(".dd").style.display=d>0?"":"none";
if(s<=10){
if(!ten){ten=true;ov.classList.add("ten");blink(1,.14,1.5)}
if(s!==lastSec){if(lastSec===-1||lastSec>10)sPad();lastSec=s;setDigit(s);sTick(s)}}
else{if(ten){ten=false;ov.classList.remove("ten")}lastSec=-1}}

function dismiss(){
if(tmr){clearInterval(tmr);tmr=0}
if(poll){clearInterval(poll);poll=0}
if(ov){ov.style.transition="opacity .6s ease";ov.style.opacity="0";var o=ov;setTimeout(function(){try{o.remove()}catch(e){}},700)}
ov=null;phase="done";document.documentElement.style.overflow=""}

/* ================= LATAR PARTIKEL + ANGKA API ================= */
function sizeCv(){
if(!cv)return;
dpr=Math.min(window.devicePixelRatio||1,1.5);W=window.innerWidth;H=window.innerHeight;
cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
cx=cv.getContext("2d");cx.setTransform(dpr,0,0,dpr,0,0);
if(dig)buildGlyph()}
function initBg(){
bgStars=[];var n=Math.round(Math.min(260,Math.max(140,W*H/3800))),i;
for(i=0;i<n;i++){var c=Math.random();bgStars.push({x:Math.random()*W,y:Math.random()*H,r:.5+Math.random()*1.5,p:Math.random()*6.28,s:.6+Math.random()*2.2,vx:(Math.random()-.5)*5,vy:-(2+Math.random()*9),c:c<.1?"255,170,205":(c<.5?"175,198,255":"235,240,255")})}}
function makeSprites(){
var cols=["255,248,215","255,196,90","255,120,30","205,55,12"],k;spr=[];
for(k=0;k<4;k++){var c=document.createElement("canvas");c.width=c.height=48;var g=c.getContext("2d"),r=g.createRadialGradient(24,24,0,24,24,24);
r.addColorStop(0,"rgba("+cols[k]+",1)");r.addColorStop(.35,"rgba("+cols[k]+",.55)");r.addColorStop(1,"rgba("+cols[k]+",0)");g.fillStyle=r;g.fillRect(0,0,48,48);spr.push(c)}}
function blink(a,hold,rate){flashA=a;flashH=performance.now()+hold*1000;flashR=rate}
var flashR=1.5;
function setDigit(n){
dig=n;digT=performance.now();buildGlyph();
if(n!==10){flashA=Math.max(flashA,.38);flashH=performance.now()+30;flashR=3}
var k;for(k=0;k<90;k++)spark(true)}
function buildGlyph(){
var txt=String(dig),fs=Math.min(H*.5,W*(txt.length>1?.62:.95)),f="900 "+fs+"px Arial Black, Impact, Arial, sans-serif";
var o=document.createElement("canvas"),oc=o.getContext("2d");oc.font=f;
var tw=Math.ceil(oc.measureText(txt).width),gw=tw+Math.ceil(fs*.7),gh=Math.ceil(fs*1.5);
o.width=Math.round(gw*dpr);o.height=Math.round(gh*dpr);oc.setTransform(dpr,0,0,dpr,0,0);
oc.font=f;oc.textAlign="center";oc.textBaseline="middle";var X=gw/2,Y=gh/2;
oc.globalCompositeOperation="lighter";
oc.shadowColor="rgba(255,70,5,1)";oc.shadowBlur=fs*.34;oc.fillStyle="rgba(255,100,20,.6)";oc.fillText(txt,X,Y);oc.fillText(txt,X,Y);
oc.shadowColor="rgba(255,160,50,1)";oc.shadowBlur=fs*.12;oc.fillStyle="rgba(255,175,70,.9)";oc.fillText(txt,X,Y);
oc.shadowBlur=0;
var gr=oc.createLinearGradient(0,Y-fs*.4,0,Y+fs*.4);gr.addColorStop(0,"#ffd9a0");gr.addColorStop(.5,"#fffaf0");gr.addColorStop(1,"#ffc377");
oc.fillStyle=gr;oc.fillText(txt,X,Y);
gimg={c:o,w:gw,h:gh};
var sc=.25,m2=document.createElement("canvas");m2.width=Math.ceil(gw*sc);m2.height=Math.ceil(gh*sc);
var mc=m2.getContext("2d");mc.font="900 "+(fs*sc)+"px Arial Black, Impact, Arial, sans-serif";mc.textAlign="center";mc.textBaseline="middle";mc.fillStyle="#fff";mc.fillText(txt,m2.width/2,m2.height/2);
var dt=mc.getImageData(0,0,m2.width,m2.height).data,x,y;gpts=[];
for(y=0;y<m2.height;y++)for(x=0;x<m2.width;x++)if(dt[(y*m2.width+x)*4+3]>128)gpts.push([(x-m2.width/2)/sc,(y-m2.height/2)/sc]);
}
function spark(burst){
if(!gpts.length)return;
var p=gpts[Math.floor(Math.random()*gpts.length)];
var up=p[1]<0||Math.random()<.5;if(!up&&!burst&&Math.random()<.5)return;
if(burst||Math.random()<.22){sp.push({x:p[0],y:p[1],vx:(Math.random()-.5)*(burst?260:70),vy:-(40+Math.random()*(burst?320:170)),l:.9+Math.random()*1.5,a:0,z:1+Math.random()*2})}
else{fl.push({x:p[0]+(Math.random()-.5)*6,y:p[1]+(Math.random()-.5)*6,vx:(Math.random()-.5)*40,vy:-(70+Math.random()*150),l:.5+Math.random()*.9,a:0,z:16+Math.random()*22})}}
function countLoop(ts){
if(phase!=="count"||!ov)return;
var dt=Math.min(.05,lastTs?(ts-lastTs)/1000:.016);lastTs=ts;var now=performance.now();
cx.globalCompositeOperation="source-over";cx.fillStyle="#000";cx.fillRect(0,0,W,H);
cx.globalCompositeOperation="lighter";
var M=Math.max(W,H),i;
if(false){cx.save();cx.translate(W/2,H/2);cx.rotate(ts/1000*.045);cx.globalAlpha=.32;var gz=M*1.25;cx.drawImage(galS,-gz/2,-gz/2,gz,gz);cx.restore();cx.globalAlpha=1}
var tt=ts/1000,sa=ten?.7:1;
for(i=0;i<bgStars.length;i++){var s=bgStars[i];s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<-3){s.y=H+3;s.x=Math.random()*W}if(s.x<-3)s.x=W+3;if(s.x>W+3)s.x=-3;
var tw=.55+.45*Math.sin(tt*s.s+s.p);cx.fillStyle="rgba("+s.c+","+(.75*tw*sa).toFixed(3)+")";cx.fillRect(s.x,s.y,s.r,s.r)}
if(ten&&gimg){
var age=(now-digT)/1000,pop=1+.38*Math.exp(-age*8),CX=W/2,CY=H/2;
var fk=.88+.12*Math.random();
cx.save();cx.translate(CX,CY);cx.scale(pop,pop);cx.globalAlpha=fk;cx.drawImage(gimg.c,-gimg.w/2,-gimg.h/2,gimg.w,gimg.h);
cx.globalAlpha=.22*Math.random();cx.drawImage(gimg.c,-gimg.w/2+(Math.random()-.5)*5,-gimg.h/2-3+Math.random()*3,gimg.w,gimg.h);cx.restore();cx.globalAlpha=1;
var n=Math.round(11+Math.random()*5);for(i=0;i<n;i++)spark(false);
var k,P;
for(k=fl.length-1;k>=0;k--){P=fl[k];P.a+=dt;if(P.a>=P.l){fl.splice(k,1);continue}P.x+=(P.vx+Math.sin(P.a*9+k)*22)*dt;P.y+=P.vy*dt;var q=P.a/P.l,st=Math.min(3,Math.floor(q*4)),z=P.z*(1-.55*q);
cx.globalAlpha=(1-q)*.85;cx.drawImage(spr[st],CX+P.x*pop-z,CY+P.y*pop-z,z*2,z*2)}
for(k=sp.length-1;k>=0;k--){P=sp[k];P.a+=dt;if(P.a>=P.l){sp.splice(k,1);continue}P.x+=P.vx*dt;P.y+=P.vy*dt;P.vx*=.985;var q2=P.a/P.l;
cx.globalAlpha=(1-q2)*(.6+.4*Math.random());cx.fillStyle=q2<.5?"rgb(255,230,170)":"rgb(255,140,50)";cx.fillRect(CX+P.x*pop,CY+P.y*pop,P.z,P.z)}
cx.globalAlpha=1;
if(fl.length>900)fl.splice(0,fl.length-900)}
if(flashA>0){if(now>flashH)flashA=Math.max(0,flashA-dt*flashR);cx.globalCompositeOperation="source-over";cx.fillStyle="rgba(255,255,255,"+flashA.toFixed(3)+")";cx.fillRect(0,0,W,H)}
requestAnimationFrame(countLoop)}

/* ================= SINEMATIK ================= */
function ease3(x){return 1-Math.pow(1-x,3)}
function cinema(){
if(phase!=="count")return;phase="cine";
if(tmr){clearInterval(tmr);tmr=0}
if(poll){clearInterval(poll);poll=0}
ov.classList.add("cine");
sizeCv();
var CX=W/2,CY=H/2,M=Math.max(W,H),m=Math.min(W,H);
var T_DOT=.9,T_GAL=2.4,T_X=8.0,T_F=9.7,T_LG=11.3,T_MV=13.8,T_TX=14.3,T_LEG=16.4,T_FADE=20.2,T_END=21.4;
if(ac&&ac.state==="running"){var n0=ac.currentTime;sWhoosh(n0+T_GAL,T_X-T_GAL);sBoom(n0+T_X);sChime(n0+T_LG)}
var gal=galS||makeGalaxy();
var stars=[],i;for(i=0;i<150;i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:.5+Math.random()*1.1,p:Math.random()*6.28,s:.5+Math.random()*2});
var li=logoImg,SH=Math.min(H,W*.5625),SY=(H-SH)/2,LS=Math.min(W*.46,SH*.66),LS2=LS*.74,pts=[],TXT=SITE;
try{if(li.complete&&li.naturalWidth){var sc=document.createElement("canvas");sc.width=sc.height=96;var s2=sc.getContext("2d");s2.drawImage(li,0,0,96,96);var dd=s2.getImageData(0,0,96,96).data,px,py;
for(py=0;py<96;py++)for(px=0;px<96;px++){var o=(py*96+px)*4;if(dd[o]+dd[o+1]+dd[o+2]>450&&Math.random()<.55)pts.push({u:px/96-.5,v:py/96-.5,d:Math.random(),a:Math.random()*6.283,r:.7+Math.random()*.7,sw:Math.random()*2-1})}}}catch(e){}
function tfont(f){return "300 "+f+"px Arial, Helvetica, sans-serif"}
var tf=Math.max(13,LS2*.3),cw,tw,gap=LS2*.16;
function lay(){cx.font=tfont(tf);cw=[];tw=0;for(var q2=0;q2<TXT.length;q2++){var w1=cx.measureText(TXT.charAt(q2)).width+tf*.16;cw.push(w1);tw+=w1}}
lay();var tot=LS2+gap+tw;if(tot>W*.92){tf=tf*W*.92/tot;lay();tot=LS2+gap+tw}
var lx2=W/2-tot/2+LS2/2,tx0=W/2-tot/2+LS2+gap,LY1=SY+SH*.5,LY2=SY+SH*.4;
var lf=Math.max(10,SH*.022),lines=[],cur="",wi,words=String(D&&D.legal||"").split(String.fromCharCode(10)).join(" ").split(" ");
cx.font="400 "+lf+"px Arial, Helvetica, sans-serif";
for(wi=0;wi<words.length;wi++){var tl=cur?cur+" "+words[wi]:words[wi];if(cx.measureText(tl).width>W*.84&&cur){lines.push(cur);cur=words[wi]}else cur=tl}
if(cur)lines.push(cur);
var maxL=Math.max(2,Math.floor((SY+SH-(LY2+LS2/2+SH*.06)-lf-6)/(lf*1.45)));
if(lines.length>maxL){lines=lines.slice(0,maxL);lines[maxL-1]=lines[maxL-1]+"..."}
var parts=null,t0=performance.now();
function mk(){parts=[];var cols=["255,255,255","190,210,255","150,175,255","255,190,215","255,226,185"];
for(var k=0;k<340;k++){var a=Math.random()*6.2832,sp=(.12+Math.pow(Math.random(),2)*1.5)*m;parts.push({a:a,sp:sp,l:1.3+Math.random()*2,z:1+Math.random()*2.2,c:cols[k%cols.length]})}}
function frame(){
if(phase!=="cine")return;
var t=(performance.now()-t0)/1000,e=t-T_X;
cx.globalCompositeOperation="source-over";cx.fillStyle="#000";cx.fillRect(0,0,W,H);
cx.globalCompositeOperation="lighter";
var sa=Math.min(1,Math.max(0,(t-T_DOT)/1.5))*.35+(e>0?Math.min(.5,e*.6):0),k2;
for(k2=0;k2<stars.length;k2++){var st=stars[k2],tw=.6+.4*Math.sin(t*st.s+st.p);cx.fillStyle="rgba(255,255,255,"+(sa*tw).toFixed(3)+")";cx.fillRect(st.x,st.y,st.r,st.r)}
if(t>=T_DOT&&e<1.2){
var da=Math.min(1,(t-T_DOT)/.7),pul=1+.18*Math.sin(t*5),dr=(6+Math.max(0,t-T_DOT)*3)*pul;
var g=cx.createRadialGradient(CX,CY,0,CX,CY,dr*3);g.addColorStop(0,"rgba(255,255,255,"+da+")");g.addColorStop(.25,"rgba(200,215,255,"+da*.55+")");g.addColorStop(1,"rgba(120,150,255,0)");
cx.fillStyle=g;cx.fillRect(CX-dr*3,CY-dr*3,dr*6,dr*6)}
if(t>=T_GAL&&gal){
var pg=Math.min(1,(t-T_GAL)/(T_X-T_GAL)),sz=M*1.5*(.012+Math.pow(pg,3)*.99),al=Math.min(1,pg*4);
if(e>0){sz*=1+e*2.6;al=Math.max(0,1-e*1.5)}
var rot=.35*(t-T_GAL)+2.4*pg*pg;
if(al>0){cx.save();cx.translate(CX,CY);cx.rotate(rot);cx.globalAlpha=al;cx.drawImage(gal,-sz/2,-sz/2,sz,sz);cx.restore();cx.globalAlpha=1}}
if(e>=0){
if(!parts)mk();
var fa=e<.1?e/.1:Math.max(0,1-(e-.1)/1.3);
if(fa>0){var fr=M*(.3+e*1.4),fg=cx.createRadialGradient(CX,CY,0,CX,CY,fr);fg.addColorStop(0,"rgba(255,250,240,"+(fa*.85)+")");fg.addColorStop(.4,"rgba(170,190,255,"+(fa*.35)+")");fg.addColorStop(1,"rgba(80,100,220,0)");cx.fillStyle=fg;cx.fillRect(0,0,W,H)}
var q;for(q=0;q<2;q++){var ee=e-q*.25;if(ee>0&&ee<1.9){var pp=ee/1.9;cx.beginPath();cx.arc(CX,CY,M*.95*ease3(pp),0,6.2832);cx.lineWidth=2+(1-pp)*14;cx.strokeStyle="rgba(190,205,255,"+((1-pp)*(q?.3:.6)).toFixed(3)+")";cx.stroke()}}
var j;for(j=0;j<parts.length;j++){var P=parts[j];if(e>P.l)continue;var di=P.sp*(1-Math.exp(-1.4*e))/1.4,al2=Math.pow(1-e/P.l,1.5);cx.fillStyle="rgba("+P.c+","+al2.toFixed(3)+")";cx.fillRect(CX+Math.cos(P.a)*di,CY+Math.sin(P.a)*di,P.z,P.z)}}
if(t>=T_F-.4){
var sf=Math.min(1,(t-(T_F-.4))/1.2),ci;
cx.globalCompositeOperation="source-over";cx.fillStyle="rgba(7,8,8,"+sf+")";cx.fillRect(0,0,W,H);
cx.save();cx.beginPath();cx.rect(0,SY,W,SH);cx.clip();
var bg=cx.createLinearGradient(0,SY,0,SY+SH);bg.addColorStop(0,"rgba(8,26,44,"+sf+")");bg.addColorStop(1,"rgba(2,8,14,"+sf+")");cx.fillStyle=bg;cx.fillRect(0,SY,W,SH);
cx.globalCompositeOperation="lighter";
for(i=0;i<7;i++){var rx=W*(.12+i*.125)+Math.sin(t*.3+i)*8,rw=W*(.09+.07*((i*37)%5)/5),ra=sf*(.5+.5*Math.sin(t*.9+i*1.7))*(i===3?.3:.14);
var rg=cx.createLinearGradient(0,SY,0,SY+SH*.85);rg.addColorStop(0,"rgba(140,170,230,"+ra.toFixed(3)+")");rg.addColorStop(1,"rgba(140,170,230,0)");cx.fillStyle=rg;cx.fillRect(rx-rw/2,SY,rw,SH*.85)}
if(t<T_LG+1){var fo=t>T_LG?1-(t-T_LG):1;
for(k2=0;k2<pts.length;k2++){var Q=pts[k2],u=Math.min(1,Math.max(0,(t-T_F-Q.d*.7)/1.7)),eu=ease3(u),rr=M*(.5+Q.r*.5),sx=CX+Math.cos(Q.a)*rr,sy=LY1+Math.sin(Q.a)*rr,tx=CX+Q.u*LS,ty=LY1+Q.v*LS,wob=(1-eu)*Math.sin(t*3+k2)*10*Q.sw;
cx.fillStyle="rgba(175,205,255,"+(Math.min(1,u*3)*fo).toFixed(3)+")";cx.fillRect(sx+(tx-sx)*eu+wob,sy+(ty-sy)*eu,1.8,1.8)}}
if(t>=T_LG&&li.complete){
var la=Math.min(1,(t-T_LG)/1.1),mv=ease3(Math.min(1,Math.max(0,(t-T_MV)/1.1))),lx=CX+(lx2-CX)*mv,ly=LY1+(LY2-LY1)*mv,ls=LS+(LS2-LS)*mv,sc2=.9+.1*ease3(la);
var gg=cx.createRadialGradient(lx,ly,ls*.3,lx,ly,ls*.95);gg.addColorStop(0,"rgba(120,160,255,"+(.28*la).toFixed(3)+")");gg.addColorStop(1,"rgba(120,160,255,0)");cx.fillStyle=gg;cx.fillRect(lx-ls,ly-ls,ls*2,ls*2);
cx.save();cx.beginPath();cx.arc(lx,ly,ls*sc2/2,0,6.2832);cx.clip();cx.globalCompositeOperation="source-over";cx.globalAlpha=la;cx.drawImage(li,lx-ls*sc2/2,ly-ls*sc2/2,ls*sc2,ls*sc2);
var sw=(t-T_LG-.7)/1.5;if(sw>0&&sw<1){cx.globalCompositeOperation="lighter";var gx=lx-ls*.8+ls*1.6*sw,sg=cx.createLinearGradient(gx-ls*.25,ly-ls*.25,gx+ls*.25,ly+ls*.25);sg.addColorStop(0,"rgba(255,255,255,0)");sg.addColorStop(.5,"rgba(255,255,255,.5)");sg.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=sg;cx.fillRect(lx-ls/2,ly-ls/2,ls,ls)}
cx.restore();cx.globalAlpha=1}
cx.globalCompositeOperation="source-over";cx.textBaseline="middle";cx.textAlign="left";
if(t>=T_TX){cx.font=tfont(tf);var xx=tx0;
for(ci=0;ci<TXT.length;ci++){var ca=Math.min(1,Math.max(0,(t-T_TX-ci*.07)/.45));cx.fillStyle="rgba(228,236,255,"+ca.toFixed(3)+")";cx.shadowColor="rgba(150,180,255,"+(.6*ca).toFixed(3)+")";cx.shadowBlur=8;cx.fillText(TXT.charAt(ci),xx+(1-ease3(ca))*14,LY2);xx+=cw[ci]}cx.shadowBlur=0}
if(t>=T_LEG){var lg=Math.min(1,(t-T_LEG)/.9);cx.font="400 "+lf+"px Arial, Helvetica, sans-serif";cx.textAlign="center";cx.fillStyle="rgba(232,238,255,"+(.82*lg).toFixed(3)+")";var ly0=LY2+LS2/2+SH*.06+lf;for(ci=0;ci<lines.length;ci++)cx.fillText(lines[ci],W/2,ly0+ci*lf*1.45);cx.textAlign="left"}
cx.restore()}
if(t>=T_FADE){ov.style.opacity=Math.max(0,1-(t-T_FADE)/1.2)}
if(t>=T_END){finish();return}
requestAnimationFrame(frame)}
function finish(){
phase="done";try{ov.remove()}catch(e){}ov=null;document.documentElement.style.overflow=""}
requestAnimationFrame(frame)}

function makeGalaxy(){
var S=720,c=document.createElement("canvas");c.width=S;c.height=S;
var g=c.getContext("2d"),C=S/2,R=S/2-6,i,r,th,t;
g.globalCompositeOperation="lighter";
function gs(){return(Math.random()+Math.random()+Math.random()+Math.random()-2)/2}
var d=g.createRadialGradient(C,C,0,C,C,R);d.addColorStop(0,"rgba(150,170,255,.22)");d.addColorStop(.55,"rgba(105,125,235,.09)");d.addColorStop(1,"rgba(60,80,200,0)");g.fillStyle=d;g.fillRect(0,0,S,S);
var b=g.createRadialGradient(C,C,0,C,C,R*.3);b.addColorStop(0,"rgba(255,240,210,1)");b.addColorStop(.3,"rgba(255,208,150,.55)");b.addColorStop(1,"rgba(255,170,110,0)");g.fillStyle=b;g.fillRect(0,0,S,S);
var arms=2,tw=2.7,r0=R*.11;
for(i=0;i<220;i++){r=Math.pow(Math.random(),1.1)*R*.92;th=(i%arms)*Math.PI+tw*Math.log(1+r/r0)+gs()*.3;
var px=C+Math.cos(th)*r,py=C+Math.sin(th)*r,rr=14+Math.random()*30,cg=g.createRadialGradient(px,py,0,px,py,rr),cc=Math.random()<.18?"255,140,180":"120,150,255";
cg.addColorStop(0,"rgba("+cc+",.07)");cg.addColorStop(1,"rgba("+cc+",0)");g.fillStyle=cg;g.fillRect(px-rr,py-rr,rr*2,rr*2)}
for(i=0;i<34000;i++){r=Math.pow(Math.random(),1.45)*R;t=r/R;th=(i%arms)*Math.PI+tw*Math.log(1+r/r0)+gs()*(.26+t*.46);
var col=t<.22?"255,226,185":(Math.random()<.07?"255,150,185":(Math.random()<.5?"170,195,255":"215,225,255"));
g.fillStyle="rgba("+col+","+(.1+Math.random()*.3).toFixed(2)+")";var s=.6+Math.random()*(t<.3?1.2:1.6);g.fillRect(C+Math.cos(th)*r,C+Math.sin(th)*r,s,s)}
for(i=0;i<420;i++){r=Math.pow(Math.random(),1.2)*R*.95;th=(i%arms)*Math.PI+tw*Math.log(1+r/r0)+gs()*.18;g.fillStyle="rgba(255,255,255,"+(.45+Math.random()*.5).toFixed(2)+")";g.fillRect(C+Math.cos(th)*r,C+Math.sin(th)*r,1.5,1.5)}
return c}

/* ================= DATA ================= */
function load(first){
fetch("/api/launch",{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(d){
if(!d||phase==="cine"||phase==="done")return;
D=d;off=Date.parse(d.now)-Date.now();if(isNaN(off))off=0;
if(isLocked(d)){
if(!ov){phase="count";build();tmr=setInterval(paint,100);poll=setInterval(function(){load(false)},30000)}
else fill();
paint()}
else if(ov&&phase==="count"){dismiss()}
}).catch(function(){})}
load(true);
})();

</script>`);
