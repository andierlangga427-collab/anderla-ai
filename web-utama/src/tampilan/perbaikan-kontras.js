// Kontras tulisan, centang, riwayat
if (!globalThis.__x157) {
globalThis.__x157 = true;
const SEEN157 = new WeakSet();
const UBAH157 = [
  ['#ff2d55 180deg,#ff2d55 220deg', '#9ca3af 180deg,#9ca3af 220deg'],
  ['tm=0,LIM=10;', 'tm=0,LIM=5;'],
];
const TITIK157 = '<style>#dg157{position:fixed;left:-48px;top:-48px;right:-48px;bottom:-48px;z-index:-1;pointer-events:none;background-image:radial-gradient(rgba(161,161,170,.38) 1.3px,transparent 1.9px);background-size:24px 24px;animation:dg157 3.5s linear infinite;will-change:transform}html body{position:relative;isolation:isolate}@keyframes dg157{to{transform:translate(24px,24px)}}@media (prefers-reduced-motion:reduce){#dg157{animation:none}}</style><div id="dg157" aria-hidden="true"></div>';
const JS157 = `(function(){
if(window.__g157)return;window.__g157=1;
var D=document,R=D.documentElement;
function tema(){return R.getAttribute("data-theme")||R.getAttribute("data-tema")||"dark"}
function pre(t,sel){return sel.split(",").map(function(s){return "html[data-theme="+t+"][data-theme][data-theme] "+s+",html[data-tema="+t+"][data-tema][data-tema] "+s}).join(",")}
function dua(sel){return pre("light",sel)+","+pre("dark",sel)}
var css=dua("#chat #empty img")+"{display:none!important}"
+dua("#chat #empty")+"{padding-top:24vh!important}"
+dua(".ptag,#drawer .ni em")+"{background:#2563eb!important;color:#fff!important;border:1px solid #60a5fa!important;opacity:1!important;font-weight:700!important;box-shadow:0 0 6px #3b82f6,0 0 14px rgba(59,130,246,.85)!important}"
+dua("svg.vf,.q9vf svg")+"{width:19px!important;height:19px!important;filter:none!important}"
+dua(".q9vf svg")+"{width:23px!important;height:23px!important}"
+dua("svg .wa157a")+"{fill:#1d9bf0!important;stroke:none!important}"
+dua("svg .wa157b")+"{fill:none!important;stroke:#fff!important;stroke-width:2.4!important}"
/* panel member dan lencana: warna jelas */
+pre("light",".mmp,.mmo,.mmo small,.mmo em,.mmi,.mmh,.mmh span,.mms.ok,.mmq,.mmr,.mmr small,.mmr b,.mmk,.mml,.lc72,.lc72 small,.lc72 b,.lc72 .nx,.mmx,.mmxh,.mmxh button,.mmxb")+"{color:#18181b!important;opacity:1!important}"
+pre("light",".mmo svg,.mmi svg")+"{stroke:#18181b!important}"
+pre("light",".mmf")+"{background:#fff!important;color:#111!important;border:1px solid #a1a1aa!important;opacity:1!important}"
+pre("light",".mmo,.mml")+"{background:#f4f4f5!important;border:1px solid #d4d4d8!important}"
+pre("light",".mmx")+"{background:#fff!important}"
+pre("light",".mmh,.mmr,.mmxh")+"{border-color:#d4d4d8!important}"
+pre("light",".mms")+"{color:#b91c1c!important}"
+pre("light",".mmbt.ghost")+"{color:#111!important;border-color:#71717a!important}"
+pre("light","input::placeholder,textarea::placeholder")+"{color:#52525b!important;opacity:1!important}"
+pre("dark","input::placeholder,textarea::placeholder")+"{color:#a1a1aa!important;opacity:1!important}";
var st=D.createElement("style");st.id="g157";st.textContent=css;

/* centang biru seperti WhatsApp */
var CAP='<path class="wa157a" d="M9.03 2.87Q12.00 -0.60 14.97 2.87Q19.41 1.81 19.77 6.36Q23.98 8.11 21.60 12.00Q23.98 15.89 19.77 17.64Q19.41 22.19 14.97 21.13Q12.00 24.60 9.03 21.13Q4.59 22.19 4.23 17.64Q0.02 15.89 2.40 12.00Q0.02 8.11 4.23 6.36Q4.59 1.81 9.03 2.87Z"/><path class="wa157b" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.4l3 3 5.8-6"/>';
function rapikan(){
var i,l=D.querySelectorAll("svg.vf,.q9vf svg");
for(i=0;i<l.length;i++)if(!l[i].querySelector(".wa157a")){l[i].setAttribute("viewBox","0 0 24 24");l[i].innerHTML=CAP}
var t=D.querySelectorAll(".ni[data-k=pesan],#ms83 .hd h2,#hmenu button[data-k=pesan]");
for(i=0;i<t.length;i++){var n=t[i].firstChild;while(n){if(n.nodeType===3&&n.nodeValue.trim()==="Pesan")n.nodeValue="Messa";n=n.nextSibling}}}

/* pemeriksaan berkala: tulisan yang kontrasnya rendah diperjelas */
function urai(c){var a=c.slice(c.indexOf("(")+1,c.indexOf(")")).split(",").map(parseFloat);if(a.length<4)a.push(1);return a}
function lum(a){var v=[0,1,2].map(function(i){var x=a[i]/255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2]}
var tandai=[];
function periksa(){
var semua=D.body.querySelectorAll("*"),i,e,n,ada,s,bg,al,p,ps,lewati,c,campur,a,b;
for(i=0;i<semua.length;i++){e=semua[i];
if(e.__k157||e.closest("svg,script,style,button:disabled,#empty,.dm73 .ch"))continue;
ada=false;for(n=e.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim().length>1){ada=true;break}
if(!ada||!e.offsetWidth)continue;
s=getComputedStyle(e);if(s.visibility!=="visible"||s.webkitTextFillColor!==s.color)continue;
bg=null;al=1;lewati=false;
for(p=e;p&&p.nodeType===1;p=p.parentElement){ps=getComputedStyle(p);al*=parseFloat(ps.opacity);
if(!bg){if(ps.backgroundImage!=="none"){lewati=true;break}c=urai(ps.backgroundColor);if(c[3]>0.6)bg=c}}
if(lewati||al<0.3)continue;
if(!bg)bg=tema()==="light"?[255,255,255,1]:[0,0,0,1];
c=urai(s.color);campur=[0,1,2].map(function(k){return c[k]*c[3]*al+bg[k]*(1-c[3]*al)});
a=lum(campur);b=lum(bg);if((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)>=4.2)continue;
e.__k157=[e.style.getPropertyValue("color"),e.style.getPropertyPriority("color")];tandai.push(e);
e.style.setProperty("color",b>0.35?"#3f3f46":"#d4d4d8","important")}}
function pulihkan(){var i,e,k;for(i=0;i<tandai.length;i++){e=tandai[i];k=e.__k157;if(!k)continue;if(k[0])e.style.setProperty("color",k[0],k[1]);else e.style.removeProperty("color");e.__k157=null}tandai=[]}
var tunda=0,cek=0;
function nanti(){if(!tunda)tunda=setTimeout(function(){tunda=0;rapikan()},60);clearTimeout(cek);cek=setTimeout(periksa,700)}
function mulai(){
D.body.appendChild(st);rapikan();setTimeout(periksa,1200);
new MutationObserver(nanti).observe(D.body,{childList:true,subtree:true});
new MutationObserver(function(){pulihkan();clearTimeout(cek);cek=setTimeout(periksa,900)}).observe(R,{attributes:true,attributeFilter:["data-theme","data-tema"]});
setInterval(periksa,4000);setTimeout(function(){D.body.appendChild(st)},2000)}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",mulai);else mulai();
})();
`;
const self157 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN157.has(request) || typeof route !== "function") return null;
  SEEN157.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self157) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  for (const u of UBAH157) html = html.split(u[0]).join(u[1]);
  const f = html.lastIndexOf("<footer");
  const depan = f >= 0 && html.indexOf('href="#fitur"', f) >= 0;
  const i = html.lastIndexOf("</body>");
  if (i >= 0 && html.indexOf("__g157") < 0) {
    html = html.slice(0, i) + (depan ? TITIK157 : "") + "<script>" + JS157 + "</scr" + "ipt>" + html.slice(i);
  }
  return new Response(html, { status: 200, headers: hd });
};
const k157 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k157 >= 0) HOOKS.splice(k157 + 1, 0, self157);
else HOOKS.unshift(self157);
}
