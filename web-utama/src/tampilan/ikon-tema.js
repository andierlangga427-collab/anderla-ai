// Tombol gelap dan terang
if (!globalThis.__x141) {
  globalThis.__x141 = true;
  const CSS141 =
    '<style id="s141">html[data-theme] #chat .top .th135{display:inline-flex!important;border-color:var(--line)!important;box-shadow:none!important}html[data-theme] #hmenu button[data-k="t139"]{display:none!important}</style>';
  const SEEN141 = new WeakSet();
  const self141 = async (request, env, url) => {
    if (
      request.method !== "GET" ||
      (url.pathname !== "/" && url.pathname !== "") ||
      url.searchParams.get("app") !== "1"
    )
      return null;
    if (SEEN141.has(request) || typeof route !== "function") return null;
    SEEN141.add(request);
    let res = null;
    for (const h of HOOKS) {
      if (h === self141) continue;
      const r = await h(request, env, url);
      if (r) {
        res = r;
        break;
      }
    }
    if (!res) res = await route(request, env, url);
    if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0)
      return res;
    let html = await res.text();
    const hd = new Headers(res.headers);
    hd.delete("content-length");
    const i = html.indexOf("</head>");
    if (i >= 0 && html.indexOf('id="s141"') < 0) html = html.slice(0, i) + CSS141 + html.slice(i);
    return new Response(html, { status: res.status, headers: hd });
  };
  HOOKS.unshift(self141);
}

// Sekalian menutup halaman tes /cache-test

HOOKS.unshift(async (request, env, url) =>
  url.pathname === "/cache-test" ? new Response("Tidak ditemukan", { status: 404 }) : null,
);
