// Centang biru di obrolan AI
if (!globalThis.__x161) {
globalThis.__x161 = true;
const SEEN161 = new WeakSet();
const JS161 = `(function(){
if(window.__g161)return;window.__g161=1;
var D=document;
var st=D.createElement("style");
st.textContent="html #ngb#ngb .ngn svg{width:19px!important;height:19px!important;filter:none!important;vertical-align:-3px}html #ngb#ngb .ngn svg .b161a{fill:#1d9bf0!important;stroke:none!important}html #ngb#ngb .ngn svg .b161b{fill:none!important;stroke:#fff!important;stroke-width:2.4!important}";
function ganti(){var l=D.querySelectorAll("#ngb .ngn svg"),i;for(i=0;i<l.length;i++)if(!l[i].querySelector(".b161a")){l[i].setAttribute("viewBox","0 0 24 24");
l[i].innerHTML='<path class="b161a" d="M9.03 2.87Q12.00 -0.60 14.97 2.87Q19.41 1.81 19.77 6.36Q23.98 8.11 21.60 12.00Q23.98 15.89 19.77 17.64Q19.41 22.19 14.97 21.13Q12.00 24.60 9.03 21.13Q4.59 22.19 4.23 17.64Q0.02 15.89 2.40 12.00Q0.02 8.11 4.23 6.36Q4.59 1.81 9.03 2.87Z"/><path class="b161b" stroke-linecap="round" stroke-linejoin="round" d="M7.6 12.4l3 3 5.8-6"/>'}}
var t=0;function mulai(){D.body.appendChild(st);ganti();new MutationObserver(function(){if(!t)t=setTimeout(function(){t=0;ganti()},100)}).observe(D.body,{childList:true,subtree:true})}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",mulai);else mulai();
})();`;
const self161 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN161.has(request) || typeof route !== "function") return null;
  SEEN161.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self161) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  const i = html.lastIndexOf("</body>");
  if (i >= 0 && html.indexOf('id="splash"') >= 0 && html.indexOf("__g161") < 0) {
    html = html.slice(0, i) + "<script>" + JS161 + "</scr" + "ipt>" + html.slice(i);
  }
  return new Response(html, { status: 200, headers: hd });
};
const k161 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k161 >= 0) HOOKS.splice(k161 + 1, 0, self161);
else HOOKS.unshift(self161);
}
