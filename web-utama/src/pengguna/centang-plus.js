// Centang biru akun Plus
if (!globalThis.__x162) {
globalThis.__x162 = true;
const SEEN162 = new WeakSet();
const JS162 = `(function(){
if(window.__g162)return;window.__g162=1;
var D=document,PLUS={},ambil=0;
var st=D.createElement("style");
st.textContent=".pv162{display:inline-flex;margin-left:5px;vertical-align:-3px;flex:none}html body .pv162 svg{width:17px!important;height:17px!important;fill:none;stroke:none;filter:none!important}html body .pv162 svg .b162a{fill:#1d9bf0!important;stroke:none!important}html body .pv162 svg .b162b{fill:none!important;stroke:#fff!important;stroke-width:2.4!important}html body .q9nm .pv162 svg{width:22px!important;height:22px!important}";
function lencana(){var s=D.createElement("span");s.className="pv162";s.title="Anderla Plus";s.innerHTML='<svg viewBox="0 0 24 24"><path class="b162a" d="M9.03 2.87Q12.00 -0.60 14.97 2.87Q19.41 1.81 19.77 6.36Q23.98 8.11 21.60 12.00Q23.98 15.89 19.77 17.64Q19.41 22.19 14.97 21.13Q12.00 24.60 9.03 21.13Q4.59 22.19 4.23 17.64Q0.02 15.89 2.40 12.00Q0.02 8.11 4.23 6.36Q4.59 1.81 9.03 2.87Z"/><path class="b162b" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.4l3 3 5.8-6"/></svg>';return s}
function pasang(){
var l=D.querySelectorAll("[data-u]"),i,a,t,r,q,vb,ada;
for(i=0;i<l.length;i++){a=l[i];if(!PLUS[a.getAttribute("data-u")])continue;t=null;
r=a.closest(".row");q=a.closest(".q9");
if(r)t=r.querySelector(".mid b");
else if(a.closest("#c83a"))t=D.getElementById("c83n");
else if(q)t=q.querySelector(".q9nm h3");
else t=a.parentNode.querySelector("h3");
if(!t)continue;
ada=t.querySelector(".pv162");vb=t.querySelector(".q9vf");
if((vb&&vb.style.display!=="none")||t.querySelector("svg.vf")){if(ada)ada.remove();continue}
if(!ada)t.appendChild(lencana())}}
function muat(){
if(!window.sb||!window.sb.rpc||Date.now()-ambil<60000)return;ambil=Date.now();
window.sb.rpc("plus_ids").then(function(r){if(!r||r.error||!Array.isArray(r.data)){ambil=Date.now()-45000;return}
var baru={},i;for(i=0;i<r.data.length;i++){var x=r.data[i];if(x&&typeof x==="object")x=x.plus_ids||x.user_id;if(typeof x==="string")baru[x]=1}PLUS=baru;
var lama=D.querySelectorAll(".pv162");for(i=0;i<lama.length;i++)lama[i].remove();pasang()}).catch(function(){})}
var tunda=0;
function nanti(){if(!tunda)tunda=setTimeout(function(){tunda=0;if(D.querySelector("[data-u]")){muat();pasang()}},120)}
function mulai(){D.body.appendChild(st);new MutationObserver(nanti).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:["data-u","style","class"]});setInterval(nanti,2000)}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",mulai);else mulai();
})();`;
const self162 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN162.has(request) || typeof route !== "function") return null;
  SEEN162.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self162) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  const lama = 'function ava(p,cls){var a=el("div","av"+(cls?" "+cls:""));';
  const baru = lama + 'if(p&&p.user_id)a.setAttribute("data-u",p.user_id);';
  const i = html.lastIndexOf("</body>");
  if (i >= 0 && html.indexOf('id="splash"') >= 0 && html.indexOf("__g162") < 0) {
    html = html.slice(0, i) + "<script>" + JS162 + "</scr" + "ipt>" + html.slice(i);
    html = html.split(lama).join(baru);
  }
  return new Response(html, { status: 200, headers: hd });
};
const k162 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k162 >= 0) HOOKS.splice(k162 + 1, 0, self162);
else HOOKS.unshift(self162);
}
