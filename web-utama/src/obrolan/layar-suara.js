// Layar suara
ADDON.push(`<script>
(function(){
if(window.__vw)return;window.__vw=1;
var vm=document.getElementById("vm");if(!vm)return;
var st=document.createElement("style");
st.textContent=
"#vEnd{display:none!important}"
+".vbar{padding-top:6px;padding-bottom:calc(env(safe-area-inset-bottom) + 30px)}"
+"#vMute{width:92px;height:92px;border-width:2px;border-color:rgba(var(--ac),.75);background:radial-gradient(circle at 50% 35%,rgba(var(--ac),.28),rgba(8,12,30,.88) 70%);color:#fff;box-shadow:0 0 0 7px rgba(var(--ac),.1),0 0 30px rgba(var(--ac),.55),inset 0 0 18px rgba(var(--ac),.35);animation:vwRing 2.6s ease-in-out infinite}"
+"html[data-theme=light] #vMute{background:radial-gradient(circle at 50% 35%,rgba(var(--ac),.2),rgba(255,255,255,.9) 70%);color:#1b3fa8}"
+"#vm[data-s=speak] #vMute{animation-duration:1s}"
+"#vm[data-s=listen] #vMute{animation-duration:1.6s}"
+"@keyframes vwRing{0%,100%{box-shadow:0 0 0 5px rgba(var(--ac),.08),0 0 22px rgba(var(--ac),.4),inset 0 0 14px rgba(var(--ac),.3)}50%{box-shadow:0 0 0 11px rgba(var(--ac),.14),0 0 38px rgba(var(--ac),.7),inset 0 0 22px rgba(var(--ac),.45)}}"
+"#vMute svg.vw{width:48px;height:48px;fill:currentColor;stroke:none}"
+"#vMute .vw rect{transform-box:fill-box;transform-origin:center;animation:vwBar 1.7s ease-in-out infinite}"
+"#vMute .vw rect:nth-child(1){animation-delay:-.9s}#vMute .vw rect:nth-child(2){animation-delay:-.3s}#vMute .vw rect:nth-child(3){animation-delay:-1.2s}#vMute .vw rect:nth-child(4){animation-delay:-.6s}#vMute .vw rect:nth-child(5){animation-delay:-1.5s}"
+"#vm[data-s=listen] .vw rect{animation-duration:1.05s}"
+"#vm[data-s=think] .vw rect{animation-duration:2.2s}"
+"#vm[data-s=speak] .vw rect{animation-duration:.6s}"
+"@keyframes vwBar{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}"
+"#vMute.off{border-color:rgba(229,72,77,.7);box-shadow:0 0 0 6px rgba(229,72,77,.08);animation:none;background:rgba(229,72,77,.16);color:#ff7a7f}"
+"#vMute.off .vw rect{animation:none;transform:scaleY(.16)}"
+"#vClose{color:#fff!important}#vClose svg{width:26px;height:26px;stroke:#fff;fill:none}";
document.head.appendChild(st);
var mute=document.getElementById("vMute");
if(mute){
mute.setAttribute("aria-label","Mikrofon");
mute.innerHTML='<svg class="vw" viewBox="0 0 48 48"><rect x="6" y="14" width="5" height="20" rx="2.5"/><rect x="15" y="8" width="5" height="32" rx="2.5"/><rect x="24" y="4" width="5" height="40" rx="2.5"/><rect x="33" y="10" width="5" height="28" rx="2.5"/><rect x="42" y="16" width="4" height="16" rx="2"/></svg>'}
var cl=document.getElementById("vClose");
if(cl){
cl.setAttribute("aria-label","Keluar");
cl.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>'}
})();

</script>`);
