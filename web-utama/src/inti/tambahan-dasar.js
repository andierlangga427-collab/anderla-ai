// tambahan dasar
const ADDON = [];

ADDON.push(`<script>
(function(){
function bez(x1,y1,x2,y2){
function cx(t){return 3*x1*t*(1-t)*(1-t)+3*x2*t*t*(1-t)+t*t*t}
function cy(t){return 3*y1*t*(1-t)*(1-t)+3*y2*t*t*(1-t)+t*t*t}
return function(x){var a=0,b=1,m,i;for(i=0;i<26;i++){m=(a+b)/2;if(cx(m)<x)a=m;else b=m}return cy((a+b)/2)}}
var ease=bez(.5,.05,.25,1),D=1.75,N=160,sp=[],mx=0,i,k;
for(i=0;i<N;i++){var u=i/(N-1),h=.004;sp.push((ease(Math.min(1,u+h))-ease(Math.max(0,u-h)))/(2*h))}
for(k=0;k<3;k++){var s2=sp.slice();for(i=1;i<N-1;i++)s2[i]=(sp[i-1]+sp[i]*2+sp[i+1])/4;sp=s2}
for(i=0;i<N;i++)if(sp[i]>mx)mx=sp[i];
for(i=0;i<N;i++)sp[i]=Math.max(0,sp[i]/mx);
function cv(fn){var a=new Float32Array(N),j;for(j=0;j<N;j++)a[j]=fn(sp[j]);return a}
var pm=0;for(i=0;i<N;i++){if(ease(i/(N-1))>=.5){pm=i/(N-1);break}}
window.playSword=function(){
try{
var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
var ctx=audioCtx||(audioCtx=new AC());
if(ctx.state==="suspended"){var rp=ctx.resume();if(rp&&rp.catch)rp.catch(function(){})}
var t0=ctx.currentTime+.04;
var master=ctx.createGain(),lp=ctx.createBiquadFilter(),comp=ctx.createDynamicsCompressor();
lp.type="lowpass";lp.frequency.value=6500;lp.Q.value=.3;
comp.threshold.value=-16;comp.ratio.value=3;
master.connect(lp);lp.connect(comp);comp.connect(ctx.destination);
master.gain.setValueAtTime(.0001,t0);
master.gain.linearRampToValueAtTime(.7,t0+.15);
master.gain.setValueAtTime(.7,t0+D+.8);
master.gain.exponentialRampToValueAtTime(.0001,t0+D+2);
var len=Math.floor(ctx.sampleRate*(D+.4)),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0),b=0;
for(i=0;i<len;i++){b=(b+.04*(Math.random()*2-1))/1.04;d[i]=b*9}
var n=ctx.createBufferSource();n.buffer=buf;
var bp=ctx.createBiquadFilter();bp.type="bandpass";bp.Q.value=.9;
bp.frequency.setValueAtTime(400,t0);
bp.frequency.setValueCurveAtTime(cv(function(s){return 420+3300*Math.pow(s,.9)}),t0,D);
var ng=ctx.createGain();ng.gain.setValueAtTime(0,t0);
ng.gain.setValueCurveAtTime(cv(function(s){return .75*Math.pow(s,1.15)}),t0,D);
n.connect(bp);bp.connect(ng);ng.connect(master);n.start(t0);n.stop(t0+D+.3);
function tone(ratio,gain,off,fa,fb){
var o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";
o.frequency.setValueAtTime(fa,t0);
o.frequency.setValueCurveAtTime(cv(function(s){return fa+(fb-fa)*Math.pow(s,.8)}),t0,D);
g.gain.setValueAtTime(0,t0);
g.gain.setValueCurveAtTime(cv(function(s){return gain*s}),t0,D);
o.connect(g);g.connect(master);o.start(t0);o.stop(t0+D+.1)}
tone(1,.05,0,700,2800);
tone(1.5,.028,0,1050,4200);
var ob=ctx.createOscillator(),gb=ctx.createGain();ob.type="sine";ob.frequency.value=110;
gb.gain.setValueAtTime(0,t0);gb.gain.setValueCurveAtTime(cv(function(s){return .11*s*s}),t0,D);
ob.connect(gb);gb.connect(master);ob.start(t0);ob.stop(t0+D+.1);
function ping(at,f,g,dec){
var o=ctx.createOscillator(),gg=ctx.createGain();o.type="sine";o.frequency.value=f;
gg.gain.setValueAtTime(.0001,at);gg.gain.linearRampToValueAtTime(g,at+.03);
gg.gain.exponentialRampToValueAtTime(.0001,at+dec);
o.connect(gg);gg.connect(master);o.start(at);o.stop(at+dec+.05)}
ping(t0+D*pm,1760,.035,.7);
[2300,3410,5130].forEach(function(f,j){ping(t0+D*.97,f,.11/(j+1),1.6-j*.2)})
}catch(e){}};
})();
</script>`);

ADDON.push(`<script>
    (function(){
    store.init=async function(uid){
    this.uid=uid;this.why="";
    try{
    var r=await sb.from("conversations").select("id").limit(1);
    if(r.error){this.mode="local";this.why=r.error.message||"tidak diketahui"}
    else{
    var r2=await sb.from("messages").select("id").limit(1);
    if(r2.error){this.mode="local";this.why="tabel messages: "+(r2.error.message||"tidak diketahui")}
    else this.mode="db"}
    }catch(e){this.mode="local";this.why=String(e.message||e)}};
    var orh=renderHist;
    renderHist=async function(){
    await orh.apply(this,arguments);
    if(store.mode==="local"&&store.why){
    var n=document.createElement("div");n.className="none";
    n.textContent="Penyebab: "+store.why;$("hist").appendChild(n)}};
    })();</script>`);

ADDON.push(`<script>
        (function(){
        var DEF={ew:20,eh:26,hp:0,lid:0,ang:0,ch:0,ht:0,mw:14,mc:.4,mo:0,bl:.5,my:0,ey:0,er:255,eg:255,eb:255,gr:70,gg:130,gb:255};
        var COL={er:1,eg:1,eb:1,gr:1,gg:1,gb:1};
        function X(o){var r={},k;for(k in DEF)r[k]=DEF[k];for(k in o)r[k]=o[k];return r}
        var EX={
        netral:X({}),
        dengar:X({ew:21,eh:29,mc:.5,mw:12,bl:.6}),
        senang:X({hp:.9,mw:17,mc:.9,mo:.35,bl:1}),
        ketawa:X({ch:1,mw:19,mc:.9,mo:.85,bl:1}),
        sedih:X({lid:.4,ang:-.5,mc:-.8,mw:11,bl:0,ey:4,my:3,er:225,eg:235,eb:255,gr:90,gg:180,gb:255}),
        marah:X({lid:.48,ang:.5,eh:25,mc:-.55,mw:15,mo:.08,bl:0,er:255,eg:225,eb:215,gr:255,gg:60,gb:60}),
        kaget:X({ew:23,eh:33,mw:7,mc:0,mo:.85,bl:0}),
        mikir:X({eh:23,lid:.12,ang:.15,mw:9,mc:-.1,bl:.2,my:2}),
        cinta:X({ht:1,mw:15,mc:.9,mo:.3,bl:1,er:255,eg:150,eb:190,gr:255,gg:90,gb:160})};
        var cv,cx,lay,lx,hd,P=X({}),T=X({}),V={},run=false,raf=0,last=0,k=1,mode="idle",spk=false,cur="netral";
        var env=0,kick=0,nextG=0,nextB=1.5,bT=-1,B=1,nextL=4,tiltOff=0,tiltT=0,microT=0,micro=0;
        var G={x:0,y:0,vx:0,vy:0,tx:0,ty:0};
        var H={x:0,y:0,r:0,s:1,vx:0,vy:0,vr:0,vs:0};
        var PL={x:0,v:0};
        var i0;for(i0 in DEF)V[i0]=0;
        function cl(v,a,b){return v<a?a:(v>b?b:v)}
        function size(){
        var w=cv.clientWidth||300,d=Math.min(window.devicePixelRatio||1,2);
        cv.width=Math.round(w*d);cv.height=Math.round(w*340/376*d);
        lay.width=cv.width;lay.height=cv.height;k=cv.width/376}
        function rgb(r,g,b,a){return"rgba("+cl(r|0,0,255)+","+cl(g|0,0,255)+","+cl(b|0,0,255)+","+a+")"}
        function pick(t){
        var by=cur==="sedih"?.45:0,big;
        if(mode==="think"){G.tx=(Math.random()<.5?-1:1)*(.55+Math.random()*.4);G.ty=-.75;nextG=t+1+Math.random()*.9;return}
        if(cur==="marah"||cur==="cinta"){G.tx=(Math.random()-.5)*.3;G.ty=(Math.random()-.5)*.2;nextG=t+1.5+Math.random()*2;return}
        if(Math.random()<(mode==="listen"?.72:.55)){G.tx=(Math.random()-.5)*.35;G.ty=by+(Math.random()-.5)*.25;nextG=t+1+Math.random()*2.2}
        else{G.tx=(Math.random()<.5?-1:1)*(.5+Math.random()*.5);G.ty=by+(Math.random()-.5)*.8;nextG=t+.5+Math.random()*.9;if(Math.random()<.35&&bT<0)nextB=0}}
        function draw(){
        lx.setTransform(k,0,0,k,0,0);lx.clearRect(0,0,376,340);
        lx.lineCap="round";lx.lineJoin="round";
        var ox=G.x*10,oy=G.y*7,sx=1-Math.abs(G.x)*.1,i,ex,x,y,rx,ry,al,d,s;
        var ch=cl(P.ch,0,1),ht=cl(P.ht,0,1),lid=cl(P.lid,0,.92),hp=cl(P.hp,0,1.05);
        var fill=rgb(P.er,P.eg,P.eb,1),pul=1+PL.x*.16;
        for(i=0;i<2;i++){
        ex=i?252:122;x=ex+ox;y=187+P.ey+oy;rx=Math.max(4,P.ew*sx*(2-pul));ry=Math.max(1.6,P.eh*B*pul);
        al=(1-ch)*(1-ht);
        if(al>.01){
        lx.save();lx.globalAlpha=al;lx.fillStyle=fill;lx.beginPath();lx.ellipse(x,y,rx,ry,0,0,6.2832);lx.fill();
        lx.globalCompositeOperation="destination-out";lx.globalAlpha=1;
        if(lid>.01){lx.save();lx.translate(x,y);lx.rotate(i?-P.ang:P.ang);lx.fillRect(-70,-90,140,90-ry+2*ry*lid);lx.restore()}
        if(hp>.01){lx.beginPath();lx.arc(x,y+ry*(2.9-1.9*hp),ry*1.75,0,6.2832);lx.fill()}
        lx.restore()}
        if(ch>.01){
        lx.save();lx.globalAlpha=ch;lx.strokeStyle=fill;lx.lineWidth=6.5;d=i?-1:1;
        lx.beginPath();lx.moveTo(x-11*d,y-13);lx.lineTo(x+9*d,y);lx.lineTo(x-11*d,y+13);lx.stroke();lx.restore()}
        if(ht>.01){
        lx.save();lx.globalAlpha=ht;lx.fillStyle=fill;s=21*pul;lx.beginPath();
        lx.moveTo(x,y+s*.95);lx.bezierCurveTo(x-s*1.55,y+s*.05,x-s*.95,y-s*1.05,x,y-s*.35);
        lx.bezierCurveTo(x+s*.95,y-s*1.05,x+s*1.55,y+s*.05,x,y+s*.95);lx.fill();lx.restore()}}
        var o=cl(P.mo+env*.85,0,1),w=Math.max(3,P.mw),c=P.mc,yb=c*7+o*30;
        lx.save();lx.translate(187+G.x*4,219+P.my+G.y*2);
        if(w<10&&o>.15){
        var oy2=3+o*9;lx.beginPath();lx.ellipse(0,oy2,w*.85,oy2,0,0,6.2832);
        var g2=lx.createLinearGradient(0,0,0,oy2*2);g2.addColorStop(0,"#2f6bff");g2.addColorStop(1,"#62b9ff");lx.fillStyle=g2;lx.fill();
        lx.strokeStyle="#fff";lx.lineWidth=2.6;lx.stroke()}
        else{
        if(o>.05){
        lx.beginPath();lx.moveTo(-w,0);lx.quadraticCurveTo(0,c*14,w,0);lx.quadraticCurveTo(0,2*yb,-w,0);lx.closePath();
        var g=lx.createLinearGradient(0,0,0,yb+2);g.addColorStop(0,"#2f6bff");g.addColorStop(1,"#62b9ff");
        lx.fillStyle=g;lx.fill();
        lx.save();lx.clip();lx.fillStyle="rgba(150,220,255,.9)";lx.beginPath();lx.ellipse(0,yb*.92,w*.45,Math.max(1,o*6),0,0,6.2832);lx.fill();lx.restore()}
        lx.strokeStyle="#fff";lx.lineWidth=3.3;lx.beginPath();lx.moveTo(-w,0);lx.quadraticCurveTo(0,c*14,w,0);lx.stroke()}
        lx.restore();
        var bl=cl(P.bl,0,1);
        if(bl>.02){
        lx.save();lx.globalAlpha=bl;lx.strokeStyle="rgb(90,155,255)";lx.lineWidth=2.4;
        [100,276].forEach(function(bx){for(var j=0;j<3;j++){lx.beginPath();lx.moveTo(bx-8+j*7,226);lx.lineTo(bx-4+j*7,217);lx.stroke()}});
        lx.restore()}
        cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
        cx.shadowColor=rgb(P.gr,P.gg,P.gb,.95);cx.shadowBlur=20*k;cx.drawImage(lay,0,0);
        cx.shadowBlur=8*k;cx.drawImage(lay,0,0);cx.shadowBlur=0}
        function sp(o,p,tg,kk,dd,dt){var a=(tg-o[p])*kk-o["v"+p]*dd;o["v"+p]+=a*dt;o[p]+=o["v"+p]*dt}
        function step(dt,t){
        var i,a;
        for(i in DEF){
        var kk=COL[i]?60:170,dd=COL[i]?15.5:17;
        a=(T[i]-P[i])*kk-V[i]*dd;V[i]+=a*dt;P[i]+=V[i]*dt}
        a=-PL.x*150-PL.v*9;PL.v+=a*dt;PL.x+=PL.v*dt;
        sp(G,"x",G.tx+Math.sin(t*1.1)*.03,150,15,dt);sp(G,"y",G.ty+Math.sin(t*.9+1)*.03,150,15,dt);
        var tg=spk?.3+.55*Math.abs(Math.sin(t*9.3+Math.sin(t*2.3)*1.5)*Math.sin(t*3.1+1)):0;
        kick=Math.max(0,kick-dt*3);
        var want=Math.max(tg,kick);
        env+=(want-env)*Math.min(1,dt*(want>env?24:9));
        var mt=mode==="think"?5:(mode==="listen"?-3+Math.sin(t*.5)*3:0);
        if(cur==="sedih")mt-=3;
        var hxT=Math.sin(t*.7)*3+Math.sin(t*1.9)*1.1+G.x*5;
        var hyT=Math.sin(t*1.25)*4+Math.sin(t*.43)*2+env*2.5+Math.sin(t*5.2)*env*1.6+(cur==="sedih"?4:0);
        var hrT=G.x*2.2+Math.sin(t*.6)*1.1+mt+tiltOff;
        var hsT=1+Math.sin(t*1.6)*.008+env*.012;
        sp(H,"x",hxT,46,8,dt);sp(H,"y",hyT,46,8,dt);sp(H,"r",hrT,38,7.5,dt);sp(H,"s",hsT,60,8,dt)}
        function loop(now){
        if(!run)return;
        raf=requestAnimationFrame(loop);
        var dt=Math.min(.05,(now-last)/1000),t=now/1000,n=dt>.024?2:1,j;
        last=now;
        if(t>nextG)pick(t);
        if(t>nextL){tiltOff=(Math.random()-.5)*7;nextL=t+3+Math.random()*3.5;
        if(Math.random()<.25&&(cur==="dengar"||cur==="netral")&&mode!=="think"&&!spk){var back=cur;set("senang");setTimeout(function(){if(run&&cur==="senang"&&!spk)set(mode==="listen"?"dengar":back)},1300)}}
        for(j=0;j<n;j++)step(dt/n,t);
        if(bT<0&&t>nextB)bT=t;
        if(bT>=0){var u=(t-bT)/.2;if(u>=1){bT=-1;B=1;nextB=t+(Math.random()<.2?.2:2.2+Math.random()*3)}else{var e=u<.36?u/.36:1-(u-.36)/.64;B=1-.96*(e*e*(3-2*e))}}
        draw();
        hd.style.transform="translate("+H.x.toFixed(2)+"px,"+H.y.toFixed(2)+"px) rotate("+H.r.toFixed(2)+"deg) scale("+H.s.toFixed(4)+")";
        var q=(cv.clientWidth||300)/376;
        cv.style.transform="translate("+(G.x*3.2*q).toFixed(2)+"px,"+(G.y*2.4*q).toFixed(2)+"px)";
        var ac=document.getElementById("vm");if(ac)ac.style.setProperty("--ac",cl(P.gr|0,0,255)+","+cl(P.gg|0,0,255)+","+cl(P.gb|0,0,255))}
        function set(n){
        n=emoName(n)||"netral";
        if(n!==cur){PL.v+=3.2}
        cur=n;var e=EX[n],i;
        for(i in DEF)T[i]=e[i];nextG=0}
        Face={
        start:function(c,h){
        cv=c;hd=h;cx=cv.getContext("2d");lay=document.createElement("canvas");lx=lay.getContext("2d");size();
        H.s=.82;H.vs=0;H.y=14;H.vy=0;
        if(!run){run=true;last=performance.now();raf=requestAnimationFrame(loop)}},
        stop:function(){run=false;cancelAnimationFrame(raf);spk=false;env=0},
        resize:function(){if(cv)size()},
        set:set,
        mode:function(m){mode=m;nextG=0;if(m==="speak")H.vs+=.5},
        speaking:function(v){spk=!!v},
        kick:function(){kick=1},
        jump:function(n){set(n);var i;for(i in DEF){P[i]=T[i];V[i]=0}PL.x=0;PL.v=0}};
        })();
        </script>`);

ADDON.push(`<script>
            (function(){
            function ctxGet(){
            var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
            var c=audioCtx||(audioCtx=new AC());
            if(c.state==="suspended"){var r=c.resume();if(r&&r.catch)r.catch(function(){})}
            return c}
            function bus(c){
            var lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3000;lp.Q.value=.3;
            var m=c.createGain();m.gain.value=1.6;m.connect(lp);lp.connect(c.destination);return m}
            function nt(c,dst,at,f,g,dec){
            var o=c.createOscillator(),o2=c.createOscillator(),gn=c.createGain(),g2=c.createGain();
            o.type="sine";o.frequency.value=f;o2.type="sine";o2.frequency.value=f*2.01;g2.gain.value=.16;
            gn.gain.setValueAtTime(.0001,at);gn.gain.linearRampToValueAtTime(g,at+.03);
            gn.gain.exponentialRampToValueAtTime(.0001,at+dec);
            o.connect(gn);o2.connect(g2);g2.connect(gn);gn.connect(dst);
            o.start(at);o2.start(at);o.stop(at+dec+.05);o2.stop(at+dec+.05)}
            function pop(c,dst,at){
            var o=c.createOscillator(),gn=c.createGain();o.type="sine";
            o.frequency.setValueAtTime(520,at);o.frequency.exponentialRampToValueAtTime(860,at+.09);
            gn.gain.setValueAtTime(.0001,at);gn.gain.linearRampToValueAtTime(.06,at+.025);
            gn.gain.exponentialRampToValueAtTime(.0001,at+.2);
            o.connect(gn);gn.connect(dst);o.start(at);o.stop(at+.25)}
            window.anderlaSnd=function(name){
            try{
            var c=ctxGet();if(!c)return;
            var b=bus(c),t=c.currentTime+.02;
            if(name==="micon"){nt(c,b,t,659,.07,.3);nt(c,b,t+.08,880,.07,.45)}
            else if(name==="micoff"){nt(c,b,t,880,.05,.25);nt(c,b,t+.08,659,.045,.35)}
            else if(name==="open"){
            nt(c,b,t,523,.055,.7);nt(c,b,t+.1,659,.055,.7);nt(c,b,t+.2,784,.055,.8);nt(c,b,t+.32,1047,.05,1.1);
            nt(c,b,t,262,.035,1.4)}
            else if(name==="close"){nt(c,b,t,784,.05,.4);nt(c,b,t+.11,587,.05,.45);nt(c,b,t+.22,440,.045,.7)}
            else if(name==="heard")pop(c,b,t)
            else if(name==="turn")nt(c,b,t,988,.025,.3)
            }catch(e){}};
            var mic=document.getElementById("mic"),vm=document.getElementById("vm"),vs=document.getElementById("vStat");
            var wasRec=false,prev="";
            new MutationObserver(function(){
            var r=mic.classList.contains("rec");
            if(r!==wasRec){wasRec=r;window.anderlaSnd(r?"micon":"micoff")}}).observe(mic,{attributes:true,attributeFilter:["class"]});
            var wasOn=false;
            new MutationObserver(function(){
            var o=vm.classList.contains("on");
            if(o!==wasOn){wasOn=o;window.anderlaSnd(o?"open":"close")}}).observe(vm,{attributes:true,attributeFilter:["class"]});
            new MutationObserver(function(){
            var t=vs.textContent;
            if(t===prev)return;
            if(t==="Berpikir…")window.anderlaSnd("heard");
            else if(t==="Mendengarkan…"&&prev==="Berbicara…")window.anderlaSnd("turn");
            prev=t}).observe(vs,{childList:true,characterData:true,subtree:true});
            })();
            </script>`);
