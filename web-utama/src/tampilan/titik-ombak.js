// Titik bergelombang di beranda
if (!globalThis.__x158) {
globalThis.__x158 = true;
const SEEN158 = new WeakSet();
const JS158 = `(function(){
if(window.__g158)return;window.__g158=1;
var D=document,R=D.documentElement;
var st=D.createElement("style");
st.textContent="#dg157{display:none!important}"
+"html body .hero2.top,html body .end .wrap{position:relative!important;isolation:isolate;overflow:hidden}"
+"html body .hero2.top::before{display:none!important}"
+"canvas.ombak158{position:absolute;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none}";
var diam=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var daftar=[];
function pasang(el,pudar){
if(!el)return;var c=D.createElement("canvas");c.className="ombak158";c.setAttribute("aria-hidden","true");el.insertBefore(c,el.firstChild);
var o={el:el,c:c,pudar:pudar,tampak:true,w:0,h:0};daftar.push(o);
if(window.IntersectionObserver)new IntersectionObserver(function(l){o.tampak=l[0].isIntersecting}).observe(el)}
function gambar(o,t){
var w=o.el.clientWidth,h=o.el.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
if(!w||!h)return;
if(o.w!==w||o.h!==h){o.w=w;o.h=h;o.c.width=Math.round(w*d);o.c.height=Math.round(h*d)}
var g=o.c.getContext("2d");g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
var terang=R.getAttribute("data-tema")!=="dark";
g.fillStyle=terang?"rgb(113,113,122)":"rgb(161,161,170)";
var x,y,f,a,batas=o.pudar?Math.min(h,560):h;
for(y=10;y<batas+20;y+=20){for(x=8;x<w+10;x+=20){
f=x*0.032+y*0.018-t*2.2;
a=Math.sin(f);
g.globalAlpha=(0.28+0.27*(a+1)/2)*(o.pudar?Math.max(0,1-y/batas):1);
g.beginPath();g.arc(x+Math.cos(f)*3,y+a*7,1.2+0.8*(a+1)/2,0,6.2832);g.fill()}}
g.globalAlpha=1}
var lalu=0;
function putar(ms){
requestAnimationFrame(putar);
if(ms-lalu<33||D.hidden)return;lalu=ms;
for(var i=0;i<daftar.length;i++)if(daftar[i].tampak)gambar(daftar[i],ms/1000)}
function ulang(){for(var i=0;i<daftar.length;i++)gambar(daftar[i],0)}
function mulai(){
D.body.appendChild(st);
pasang(D.querySelector(".hero2.top"),true);pasang(D.querySelector(".end .wrap"),false);
ulang();
if(diam){new MutationObserver(ulang).observe(R,{attributes:true,attributeFilter:["data-tema"]});window.addEventListener("resize",ulang)}
else requestAnimationFrame(putar)}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",mulai);else mulai();
})();
`;
const self158 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN158.has(request) || typeof route !== "function") return null;
  SEEN158.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self158) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  const f = html.lastIndexOf("<footer");
  const i = html.lastIndexOf("</body>");
  if (f >= 0 && i >= 0 && html.indexOf('href="#fitur"', f) >= 0 && html.indexOf("__g158") < 0) {
    html = html.slice(0, i) + "<script>" + JS158 + "</scr" + "ipt>" + html.slice(i);
  }
  return new Response(html, { status: 200, headers: hd });
};
const k158 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k158 >= 0) HOOKS.splice(k158 + 1, 0, self158);
else HOOKS.unshift(self158);
}
