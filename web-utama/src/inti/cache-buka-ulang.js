// Hemat data saat dibuka ulang
// Kalau halaman belum berubah, HP cukup memakai salinan yang sudah ada (jawaban 304).
if (!globalThis.__x143) {
globalThis.__x143 = true;
const SEEN143 = new WeakSet();
const self143 = async (request, env, url) => {
  if (request.method !== "GET" || (url.pathname !== "/" && url.pathname !== "/index.html")) return null;
  if (SEEN143.has(request) || typeof route !== "function") return null;
  SEEN143.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self143) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || res.headers.has("set-cookie")) return res;
  if ((res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  if ((res.headers.get("cache-control") || "").indexOf("no-store") >= 0) return res;
  const isi = await res.arrayBuffer();
  const sidik = new Uint8Array(await crypto.subtle.digest("SHA-1", isi));
  const tag = '"' + Array.from(sidik, (b) => b.toString(16).padStart(2, "0")).join("") + '"';
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.set("etag", tag);
  hd.set("cache-control", "no-cache");
  const punya = request.headers.get("if-none-match") || "";
  if (punya.indexOf(tag) >= 0) return new Response(null, { status: 304, headers: hd });
  return new Response(isi, { status: 200, headers: hd });
};
HOOKS.unshift(self143);
}
