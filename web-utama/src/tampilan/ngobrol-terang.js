// Mode Ngobrol tema terang
if (!globalThis.__x138) {
  globalThis.__x138 = true;

  const CSS138 =
    '<style id="s138">' +
    'html[data-theme="light"] #vm{background:radial-gradient(ellipse at 50% 40%,#ffffff,#eef2fb)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html[data-theme="light"] #vm #vClose,html[data-theme="light"] #vm #vClose svg{color:#09090b!important;stroke:#09090b!important}' +
    'html[data-theme="light"] #vm #vMute svg rect.wa{fill:#93b4ff!important}' +
    "</style>";

  const SEEN138 = new WeakSet();
  const self138 = async (request, env, url) => {
    if (
      request.method !== "GET" ||
      (url.pathname !== "/" && url.pathname !== "") ||
      url.searchParams.get("app") !== "1"
    )
      return null;
    if (SEEN138.has(request) || typeof route !== "function") return null;
    SEEN138.add(request);
    let res = null;
    for (const h of HOOKS) {
      if (h === self138) continue;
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
    if (html.indexOf('id="s138"') < 0) html = html.replace("</head>", () => CSS138 + "</head>");
    return new Response(html, { status: res.status, headers: hd });
  };
  HOOKS.unshift(self138);
}
