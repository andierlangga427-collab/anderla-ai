// Desain profil
ADDON.unshift(`<script>
(function(){
if(window.__pr120)return;window.__pr120=1;
function bhStart(cv){
var ctx=null;try{ctx=cv.getContext("2d")}catch(e){}
if(!ctx)return null;
var PI2=Math.PI*2,dead=false,raf=0,ready=false,last=0,t0=Date.now();
var cw=cv.clientWidth||360,ch=cv.clientHeight||470;
var H=200,W=Math.max(100,Math.round(H*cw/ch)),N=W*H;
cv.width=W;cv.height=H;
var CX=.64,CY=.72,SC=3.2;
function hh(a,b){var n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
function vn(x,y,px,py){var ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
var x0=px?((ix%px)+px)%px:ix,x1=px?(x0+1)%px:ix+1,y0=py?((iy%py)+py)%py:iy,y1=py?(y0+1)%py:iy+1;
var a=hh(x0,y0),b=hh(x1,y0),c=hh(x0,y1),d=hh(x1,y1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
function mkTex(cx,cy,res,seed){
var w=cx*res,hgt=cy*res,t=new Float32Array(w*hgt);
for(var j=0;j<hgt;j++)for(var i=0;i<w;i++){
var x=i/res,y=j/res,s=0,a=.5,f=1;
for(var o=0;o<4;o++){s+=a*vn(x*f+seed,y*f+seed*3,cx*f,cy*f);a*=.5;f*=2}
t[j*w+i]=s}
return{t:t,w:w,h:hgt,res:res,cx:cx,cy:cy}}
function samp(T,x,y){
var fx=x*T.res,fy=y*T.res;
if(fx<0)fx=0;if(fx>T.w-2)fx=T.w-2;
var ix=Math.floor(fx),iy=Math.floor(fy),ax=fx-ix,ay=fy-iy;
iy=((iy%T.h)+T.h)%T.h;var iy1=(iy+1)%T.h;
var w=T.w,t=T.t;
var a=t[iy*w+ix],b=t[iy*w+ix+1],c=t[iy1*w+ix],d=t[iy1*w+ix+1];
return a+(b-a)*ax+(c-a)*ay+(a-b-c+d)*ax*ay}
var TA=null,TB=null;
var K=3;
var cr_rr=new Float32Array(N*K),cr_ph=new Float32Array(N*K),cr_om=new Float32Array(N*K),cr_pre=new Float32Array(N*K),cr_mix=new Float32Array(N*K),cr_aw=new Float32Array(N*K);
var cnt=new Uint8Array(N);
var sR=new Float32Array(N),sG=new Float32Array(N),sB=new Float32Array(N),gl=new Float32Array(N),hz=new Uint8Array(N);
var el=.16,ro=[0,Math.sin(el)*11,-Math.cos(el)*11];
var fw=[-ro[0]/11,-ro[1]/11,-ro[2]/11];
var rt=[fw[2],0,-fw[0]];var rl=Math.sqrt(rt[0]*rt[0]+rt[2]*rt[2]);rt=[rt[0]/rl,0,rt[2]/rl];
var up=[fw[1]*rt[2]-fw[2]*rt[1],fw[2]*rt[0]-fw[0]*rt[2],fw[0]*rt[1]-fw[1]*rt[0]];
function smooth(a,b,x){var t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function trace(p){
var qx=((p%W)+.5-CX*W)/H*SC,qy=((H-Math.floor(p/W))-.5-CY*H)/H*SC;
var dx=fw[0]*1.9+rt[0]*qx+up[0]*qy,dy=fw[1]*1.9+rt[1]*qx+up[1]*qy,dz=fw[2]*1.9+rt[2]*qx+up[2]*qy;
var dl=Math.sqrt(dx*dx+dy*dy+dz*dz);dx/=dl;dy/=dl;dz/=dl;
var px=ro[0],py=ro[1],pz=ro[2],vx=dx,vy=dy,vz=dz;
var cx=py*vz-pz*vy,cy=pz*vx-px*vz,cz=px*vy-py*vx;var h2=cx*cx+cy*cy+cz*cz;
var k=0,glow=0,hit=0,esc=true;
for(var i=0;i<90;i++){
var r2=px*px+py*py+pz*pz,r=Math.sqrt(r2);
if(r<1){hit=1;esc=false;break}
if(r>36&&(px*vx+py*vy+pz*vz)>0)break;
var dt=Math.min(.8,Math.max(.04,.05*r2/(1+r*.3)));
var r5=r2*r2*r,ac=-1.5*h2/r5;
var nx=px+vx*dt,ny=py+vy*dt,nz=pz+vz*dt;
glow+=Math.exp(-Math.abs(r-1.55)*3.2)*dt*.4;
if(py*ny<0&&k<K){
var t=py/(py-ny),hx=px+(nx-px)*t,hz2=pz+(nz-pz)*t,rr=Math.sqrt(hx*hx+hz2*hz2);
if(rr>2.3&&rr<9){
var ph=Math.atan2(hz2,hx),om=1.6/(rr*Math.sqrt(rr));
var inner=smooth(2.3,2.9,rr),outer=1-smooth(6,9,rr);
var temp=Math.pow(2.6/rr,1.25);
var tx=-hz2/rr,tz=hx/rr,vl=Math.sqrt(vx*vx+vy*vy+vz*vz);
var dop=1+(.55/Math.sqrt(rr))*(-(tx*vx+tz*vz)/vl)*2.2;dop=Math.min(2.6,Math.max(.25,dop));
var o=p*K+k;
cr_rr[o]=rr;cr_ph[o]=ph;cr_om[o]=om;cr_pre[o]=temp*dop*dop*dop*inner*outer*1.5;
cr_mix[o]=Math.min(1,Math.max(0,temp*dop*.85));cr_aw[o]=inner*outer;k++}}
px=nx;py=ny;pz=nz;vx+=ac*px*dt;vy+=ac*py*dt;vz+=ac*pz*dt}
cnt[p]=k;gl[p]=glow;hz[p]=hit;
if(esc){var l=Math.sqrt(vx*vx+vy*vy+vz*vz);vx/=l;vy/=l;vz/=l;
var u=Math.atan2(vz,vx)*40,v=Math.asin(Math.max(-1,Math.min(1,vy)))*40;
var gu=Math.floor(u),gv=Math.floor(v),fu=u-gu,fv=v-gv,s=0;
if(hh(gu,gv)>.935){var ox=hh(gu+31,gv+17),oy=hh(gu+77,gv+5),dd=Math.sqrt((fu-ox)*(fu-ox)+(fv-oy)*(fv-oy));s=(1-smooth(0,.16,dd))*(.4+.6*hh(gu+13,gv+3))*1.3}
var neb=vn(u*.045+3,v*.045+3)*vn(v*.03,u*.03);neb=neb*neb*1.6;
var tint=hh(gu+9,gv);
sR[p]=s*(.7+.3*tint)+.05*neb;sG[p]=s*(.8+.2*tint)+.09*neb;sB[p]=s+.2*neb}
else{sR[p]=sG[p]=sB[p]=0}}
var LUT=new Uint8Array(1536);
for(var i=0;i<1536;i++){var c=i/256,m=c/(1+c*1.1);LUT[i]=Math.min(255,Math.round(255*Math.pow(m,.9)))}
var img=ctx.createImageData(W,H),D=img.data,row=0,stage=0;
function frame(now){
if(dead)return;raf=requestAnimationFrame(frame);
if(!cv.isConnected){dead=true;cancelAnimationFrame(raf);return}
if(document.hidden)return;
if(!ready){
var t1=Date.now();
if(stage===0){TA=mkTex(24,21,8,1);stage=1}
else if(stage===1){TB=mkTex(55,57,5,7);stage=2}
else{while(row<H&&Date.now()-t1<10){for(var x=0;x<W;x++)trace(row*W+x);row++}if(row>=H)ready=true}
return}
if(now-last<50)return;last=now;
var t=(Date.now()-t0)/1000;
for(var p=0,q=0;p<N;p++,q+=4){
var n=cnt[p],R=0,G=0,B=0,Tr=1;
for(var k=0;k<n;k++){
var o=p*K+k,rr=cr_rr[o],a=cr_ph[o]-t*cr_om[o]*.5;
a=a-Math.floor(a/PI2)*PI2;
var s1=samp(TA,rr*2.2,a*21/PI2),s2=samp(TB,rr*5,a*57/PI2);
var s=s1*.8+s2*.5;
var tex=.55+.8*smooth(.3,.9,s),b=cr_pre[o]*tex,m=cr_mix[o];
var al=Math.min(.95,.85*cr_aw[o]*(.4+.6*s));
R+=Tr*b*(.3+.7*m);G+=Tr*b*(.5+.47*m);B+=Tr*b*(1-.07*m);
Tr*=1-al}
if(!hz[p]){R+=Tr*sR[p];G+=Tr*sG[p];B+=Tr*sB[p]}
var g=gl[p]*.55;R+=.55*g;G+=.72*g;B+=g;
var iR=R*256|0,iG=G*256|0,iB=B*256|0;
D[q]=LUT[iR>1535?1535:iR];D[q+1]=LUT[iG>1535?1535:iG];D[q+2]=LUT[iB>1535?1535:iB];D[q+3]=255}
ctx.putImageData(img,0,0)}
raf=requestAnimationFrame(frame);
return{stop:function(){dead=true;cancelAnimationFrame(raf)}}}

var CSS="#ms83 #v83p .hd{position:absolute;left:0;right:0;top:0;z-index:6;border:0;background:linear-gradient(180deg,rgba(3,4,9,.9),rgba(3,4,9,0));-webkit-backdrop-filter:none;backdrop-filter:none;padding-bottom:18px}#ms83 #v83p .hd h2{font-size:25px;font-weight:800;text-transform:capitalize;letter-spacing:.01em}#ms83 #v83p .hd .ib{background:rgba(10,14,28,.55);border:1px solid rgba(160,185,255,.28)}#ms83 #v83p .hd .gr120{margin-left:auto}#ms83 #v83p .sc{padding:0 0 24px}#ms83 #pb83{padding:0 16px 130px}#ms83 #pfh90{margin:0 -16px}#ms83 .q9{overflow:visible}#ms83 .q9cv{left:0!important;right:0!important;top:0!important;height:470px!important;background:none!important;overflow:visible!important;z-index:0!important}#ms83 .q9cv:after,#ms83 .q9cv:before{display:none!important}#ms83 .q9cv.nogl{background:radial-gradient(circle at 62% 38%,#000 0,#000 9%,rgba(160,190,255,.55) 11%,rgba(60,80,150,.25) 22%,rgba(0,0,0,0) 46%)}#bh120{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:470px!important;display:block!important;z-index:0;pointer-events:none;-webkit-mask-image:linear-gradient(180deg,#000 50%,rgba(0,0,0,0));mask-image:linear-gradient(180deg,#000 50%,rgba(0,0,0,0))}#ms83 .pfWrap .q9hd,#ms83 .q9hd,#ms83 #pfh90 .q9hd{padding-top:215px!important;position:relative;z-index:2}#ms83 .q9r{width:124px;height:124px;padding:4px;background:conic-gradient(from 200deg,#fff,#7d93c4,#eaf0ff,#3f4f78,#fff);box-shadow:0 0 0 2px rgba(150,180,255,.22),0 0 34px rgba(120,160,255,.45),0 0 84px rgba(80,120,230,.25);animation:gl120 5s ease-in-out infinite}@keyframes gl120{0%,100%{box-shadow:0 0 0 2px rgba(150,180,255,.22),0 0 30px rgba(120,160,255,.38),0 0 70px rgba(80,120,230,.2)}50%{box-shadow:0 0 0 2px rgba(170,195,255,.35),0 0 42px rgba(130,170,255,.6),0 0 96px rgba(90,130,240,.32)}}#ms83 .q9r .av{font-size:48px;border:3px solid #04050a}#ms83 .q9nm{padding-top:58px}#ms83 .q9nm h3{font-size:27px;font-weight:800}#ms83 .q9vf{color:#9dbcff;filter:drop-shadow(0 0 6px rgba(120,160,255,.7))}#ms83 .q9un{color:#8d9bb8;font-size:16px}#ms83 .pill120{display:inline-flex;align-items:center;gap:7px;margin-top:10px;padding:7px 14px;border-radius:99px;border:1px solid rgba(150,180,255,.5);background:rgba(90,130,230,.14);color:#d3e2ff;font-size:13.5px;font-weight:700;box-shadow:0 0 16px rgba(100,140,240,.2)}#ms83 .pill120 svg{width:16px;height:16px;fill:currentColor;stroke:none}#ms83 .q9st{border:1px solid rgba(160,185,255,.24);border-radius:28px;background:linear-gradient(160deg,rgba(120,150,230,.16),rgba(255,255,255,.03));padding:18px 0 16px;margin:24px 0 16px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 0 26px rgba(90,130,230,.1),inset 0 1px 0 rgba(255,255,255,.08)}#ms83 .q9i svg{width:30px;height:30px;stroke:#cfdcff}#ms83 .q9c b{font-size:26px;font-weight:800}#ms83 .q9c small{font-size:15px;color:#9fb0d2}#ms83 .q9dv{background:rgba(160,185,255,.25)}#ms83 .row120{display:flex;align-items:center;gap:14px;margin:8px 0 0}#ms83 .row120 svg{flex:none;width:26px;height:26px;fill:none;stroke:#a9bfff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 6px rgba(120,160,255,.5))}#ms83 .row120 span{min-width:0;word-break:break-word}#ms83 .q9bio.row120{font-size:19px;font-weight:700;color:#fff;margin-top:12px}#ms83 .q9j.row120{font-size:16px;color:#8d9bb8}#ms83 .pfA{gap:12px;margin:18px 16px 6px;flex-wrap:nowrap}#ms83 .pfA .pfX{flex:1;min-width:0;flex-direction:row;justify-content:center;gap:9px;height:58px;padding:0 10px;border-radius:30px;border:1px solid rgba(160,185,255,.5);background:linear-gradient(180deg,rgba(130,160,240,.2),rgba(255,255,255,.03));color:#fff;box-shadow:0 0 20px rgba(100,140,240,.2),inset 0 1px 0 rgba(255,255,255,.14)}#ms83 .pfA .pfX svg{width:24px;height:24px}#ms83 .pfA .pfX span{font-size:15px;font-weight:700;line-height:1.1}#ms83 .pfTb{margin:16px 16px 0;border:1px solid rgba(160,185,255,.22);border-radius:26px;background:rgba(255,255,255,.03);overflow:hidden}#ms83 .pfTb button{padding:15px 0;border-bottom:3px solid transparent;color:#7c8bab}#ms83 .pfTb button.on{color:#fff;border-bottom-color:#8fb0ff;background:linear-gradient(180deg,rgba(130,160,240,0),rgba(130,160,240,.16))}#ms83 .pfPn{padding:16px 16px 4px}#ms83 .pfD{border-radius:24px;border:1px solid rgba(160,185,255,.24);background:linear-gradient(160deg,rgba(120,150,230,.16),rgba(255,255,255,.03));box-shadow:0 0 20px rgba(90,130,230,.1)}#ms83 .pfD small{color:#8d9bb8}#ms83 .pfEd{margin:26px 20px 4px;color:#8d9bb8}#ms83 #bn94{left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));padding:7px 8px;border-radius:32px;border:1px solid rgba(160,185,255,.3);background:rgba(7,9,17,.84);box-shadow:0 10px 34px rgba(0,0,0,.65),0 0 26px rgba(100,140,240,.14)}#ms83 #bn94 button{border-radius:26px;border:1px solid transparent;color:#8794b3}#ms83 #bn94 button.on{color:#fff;border-color:rgba(180,200,255,.5);background:linear-gradient(180deg,rgba(130,160,240,.32),rgba(255,255,255,.05));box-shadow:0 0 18px rgba(110,150,250,.28)}#ms83.bn94 .sc{padding-bottom:116px}.top .ttl{gap:8px!important}.top .ttl .mk{overflow:visible!important;width:42px!important;height:30px!important}.top .ttl .mk img{width:70px!important;height:70px!important;max-width:none!important;min-width:70px!important;left:-14px!important;top:-16px!important;clip-path:inset(0 0 41% 0)!important}";
var st=document.createElement("style");st.id="css120";st.textContent=CSS;document.head.appendChild(st);
var SVG={
rocket:'<svg viewBox="0 0 24 24"><path d="M5 19c-1-3 0-5 2-7l5-5c3-3 6-4 9-4 0 3-1 6-4 9l-5 5c-2 2-4 3-7 2zM9 15l-3 3M15 9h.01"/></svg>',
cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 14h2M12 14h2M16 14h2M8 17h2M12 17h2"/></svg>',
gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
spark:'<svg viewBox="0 0 24 24"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/></svg>'};
var MEM=null,tmr=0;
function memLoad(){if(MEM!==null)return;MEM=false;try{if(window.sb&&sb.rpc){var r=sb.rpc("member_me");if(r&&r.then)r.then(function(x){MEM=!!(x&&x.data&&x.data.ok===true&&x.data.joined);deco()},function(){})}}catch(e){}}
function row(el,k){
if(!el||el.getAttribute("data-r120"))return;
var t=el.textContent;if(!t)return;
el.setAttribute("data-r120","1");el.classList.add("row120");
el.textContent="";
var i=document.createElement("span");i.innerHTML=SVG[k];i.style.display="contents";
el.appendChild(i);
var s=document.createElement("span");s.textContent=t;el.appendChild(s)}
function deco(){
var root=document.getElementById("ms83");if(!root)return;
var cvs=root.querySelectorAll(".q9cv");
for(var i=0;i<cvs.length;i++){var cv=cvs[i];
if(!cv.querySelector("#bh120")&&!cv.getAttribute("data-b120")){
cv.setAttribute("data-b120","1");
var c=document.createElement("canvas");c.id="bh120";cv.appendChild(c);
var h=null;try{h=bhStart(c)}catch(e){h=null}
if(!h){c.remove();cv.classList.add("nogl")}}}
var qs=root.querySelectorAll(".q9");
for(var k=0;k<qs.length;k++){row(qs[k].querySelector(".q9bio"),"rocket");row(qs[k].querySelector(".q9j"),"cal")}
var me=document.getElementById("pfh90");
if(me){var nm=me.querySelector(".q9nm");
if(nm&&MEM&&!nm.querySelector(".pill120")){var p=document.createElement("div");p.className="pill120";p.innerHTML=SVG.spark+"<span>Member Pengembangan</span>";nm.appendChild(p)}
memLoad()}
var hd=root.querySelector("#v83p .hd");
if(hd&&!hd.querySelector(".gr120")){
var g=document.createElement("button");g.type="button";g.className="ib gr120";g.setAttribute("aria-label","Pengaturan profil");g.innerHTML=SVG.gear;
g.onclick=function(){var f=document.querySelector("#pb83 .lb");if(f&&f.scrollIntoView)f.scrollIntoView({behavior:"smooth",block:"start"})};
hd.appendChild(g)}}
function sched(){if(tmr)return;tmr=requestAnimationFrame(function(){tmr=0;try{deco()}catch(e){}})}
try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){}
sched();
})();
</script>`);
