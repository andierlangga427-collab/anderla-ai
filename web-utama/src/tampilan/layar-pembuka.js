// Galaxy di layar pembuka
if (!globalThis.__x159) {
globalThis.__x159 = true;
const SEEN159 = new WeakSet();
const UBAH159 = [
  ['"rgba(255,45,85,.17)"', '"rgba(31,107,255,.08)"'],
  ['"rgba(255,45,85,.19)"', '"rgba(70,45,150,.17)"'],
  ['"rgba(90,40,110,.06)"', '"rgba(40,60,130,.06)"'],
];
const CSS159 = '<style id="g159">html[data-theme][data-theme][data-theme] body #bg{display:block!important;opacity:0;transition:opacity .5s ease}'
  + 'html[data-theme][data-theme][data-theme] body:has(#splash.on) #bg{opacity:1}</style>';
const self159 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN159.has(request) || typeof route !== "function") return null;
  SEEN159.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self159) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  if (html.indexOf('id="splash"') >= 0 && html.indexOf('id="g159"') < 0) {
    for (const u of UBAH159) html = html.split(u[0]).join(u[1]);
    html = html.replace("</head>", () => CSS159 + "</head>");
  }
  return new Response(html, { status: 200, headers: hd });
};
const k159 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k159 >= 0) HOOKS.splice(k159 + 1, 0, self159);
else HOOKS.unshift(self159);
}
