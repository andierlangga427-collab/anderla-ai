// Ikon gelombang suara
ADDON.push(`<script>
(function(){
if(window.__wv)return;window.__wv=1;
var vm=document.getElementById("vm"),mb=document.getElementById("vMute");
if(!vm||!mb)return;
var NS="http://www.w3.org/2000/svg",N=29,W=7.4,CX=W*N;
var st=document.createElement("style");
st.textContent="#vm #vMute{width:min(78vw,300px)!important;height:92px!important;border:0!important;border-radius:20px!important;background:transparent!important;box-shadow:none!important;animation:none!important;color:#fff!important;padding:0!important}"
+"#vm #vMute svg.vw2{width:100%;height:100%;display:block;fill:none;stroke:none;overflow:visible;filter:drop-shadow(0 0 8px rgba(var(--ac),.55))}"
+"#vMute .vw2 rect{transform-box:fill-box;transform-origin:50% 50%;animation:wv2 1.5s ease-in-out infinite}"
+"#vMute .vw2 .wa{fill:#fff}#vMute .vw2 .wb{fill:rgb(var(--ac))}"
+"#vm[data-s=listen] .vw2 rect{animation-duration:1s}"
+"#vm[data-s=think] .vw2 rect{animation-duration:2.1s}"
+"#vm[data-s=speak] .vw2 rect{animation-duration:.62s}"
+"@keyframes wv2{0%,100%{transform:scaleY(.28)}50%{transform:scaleY(1)}}"
+"#vm #vMute.off{background:transparent!important;color:#ff7a7f!important}"
+"#vMute.off .vw2 rect{animation:none;transform:scaleY(.07)}"
+"#vMute.off .vw2 .wa,#vMute.off .vw2 .wb{fill:#ff7a7f}";
document.head.appendChild(st);
var svg=document.createElementNS(NS,"svg");
svg.setAttribute("class","vw2");svg.setAttribute("viewBox","0 0 "+CX+" 90");
function env(i){
var u=i/(N-1),a=0,k;
for(k=0;k<3;k++){var c=(k+.5)/3,d=Math.abs(u-c)*3;a=Math.max(a,Math.max(0,1-d))}
return .12+.88*a}
for(var i=0;i<N;i++){
var e=env(i),ha=8+72*e,hb=ha*.8,x=i*W;
var ra=document.createElementNS(NS,"rect");
ra.setAttribute("class","wa");ra.setAttribute("x",x.toFixed(1));ra.setAttribute("width","2.8");ra.setAttribute("rx","1.2");
ra.setAttribute("y",(45-ha*.58).toFixed(1));ra.setAttribute("height",ha.toFixed(1));
ra.style.animationDelay=(-i*0.05).toFixed(2)+"s";
var rb=document.createElementNS(NS,"rect");
rb.setAttribute("class","wb");rb.setAttribute("x",(x+3.3).toFixed(1));rb.setAttribute("width","2.8");rb.setAttribute("rx","1.2");
rb.setAttribute("y",(45-hb*.42).toFixed(1));rb.setAttribute("height",hb.toFixed(1));
rb.style.animationDelay=(-i*0.05-0.22).toFixed(2)+"s";
svg.appendChild(ra);svg.appendChild(rb)}
mb.innerHTML="";mb.appendChild(svg);
})();

</script>`);
