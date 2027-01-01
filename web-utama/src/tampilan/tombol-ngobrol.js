// Tombol Mulai ngobrol
if (!globalThis.__x160) {
globalThis.__x160 = true;
const SEEN160 = new WeakSet();
const self160 = async (request, env, url) => {
  if (request.method !== "GET" || url.pathname.indexOf("/api/") === 0) return null;
  if (SEEN160.has(request) || typeof route !== "function") return null;
  SEEN160.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self160) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  html = html.split('<a class="p" href="/?app=1">Coba Anderla AI</a>').join('<a class="p" href="/?app=1">Mulai ngobrol</a>');
  return new Response(html, { status: 200, headers: hd });
};
const k160 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k160 >= 0) HOOKS.splice(k160 + 1, 0, self160);
else HOOKS.unshift(self160);
}
