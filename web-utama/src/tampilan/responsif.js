// Tata letak responsif
// Semua halaman HTML: viewport dikunci (tanpa zoom), tidak bisa geser ke samping, gambar tidak melebihi layar.
{
  const ZSEEN = new WeakSet();
  const ZVP =
    "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";
  const ZCSS =
    "html,body{width:100%;margin:0;padding:0;overflow-x:hidden;touch-action:pan-x pan-y;-webkit-text-size-adjust:100%;text-size-adjust:100%}img,video{max-width:100%;height:auto}svg{max-width:100%}";
  const ZSTYLE = '<style id="zl119">' + ZCSS + "</style>";
  const zsha = async (t) => {
    const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    let s = "";
    new Uint8Array(d).forEach((x) => (s += String.fromCharCode(x)));
    return btoa(s);
  };
  const zadd = (csp, dir, h) => {
    const parts = csp
      .split(";")
      .map((x) => x.trim())
      .filter(Boolean);
    let done = false;
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].split(" ")[0] === dir) {
        if (parts[i].indexOf("'unsafe-inline'") < 0) parts[i] += " 'sha256-" + h + "'";
        done = true;
      }
    }
    if (!done) {
      const d = parts.findIndex((x) => x.split(" ")[0] === "default-src");
      if (d >= 0 && parts[d].indexOf("'unsafe-inline'") < 0)
        parts.push(dir + " " + parts[d].split(" ").slice(1).join(" ") + " 'sha256-" + h + "'");
    }
    return parts.join("; ");
  };
  const zfix = (html) => {
    let out = "",
      pos = 0,
      n = 0;
    const low = html.toLowerCase();
    while (true) {
      const k = low.indexOf('name="viewport"', pos);
      const k2 = low.indexOf("name='viewport'", pos);
      const idx = k < 0 ? k2 : k2 < 0 ? k : Math.min(k, k2);
      if (idx < 0) break;
      const s = low.lastIndexOf("<meta", idx);
      const e = low.indexOf(">", idx);
      if (s < pos || e < 0) break;
      out += html.slice(pos, s) + '<meta name="viewport" content="' + ZVP + '">';
      pos = e + 1;
      n++;
    }
    out += html.slice(pos);
    const hi = out.toLowerCase().indexOf("</head>");
    if (n === 0) {
      const m = '<meta name="viewport" content="' + ZVP + '">';
      return hi >= 0 ? out.slice(0, hi) + m + ZSTYLE + out.slice(hi) : m + ZSTYLE + out;
    }
    return hi >= 0 ? out.slice(0, hi) + ZSTYLE + out.slice(hi) : ZSTYLE + out;
  };
  const zself = async (request, env, url) => {
    try {
      if (request.method !== "GET" || url.pathname.startsWith("/api/") || url.pathname.startsWith("/sb/"))
        return null;
      if (ZSEEN.has(request) || typeof route !== "function") return null;
      ZSEEN.add(request);
      let res = null;
      for (const h of HOOKS) {
        if (h === zself) continue;
        const r = await h(request, env, url);
        if (r) {
          res = r;
          break;
        }
      }
      if (!res) res = await route(request, env, url);
      if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0)
        return res;
      const html = await res.text();
      const hd = new Headers(res.headers);
      hd.delete("content-length");
      if (html.indexOf('id="zl119"') >= 0) return new Response(html, { status: res.status, headers: hd });
      const out = zfix(html);
      let csp = hd.get("content-security-policy");
      if (csp) {
        csp = zadd(csp, "style-src", await zsha(ZCSS));
        hd.set("content-security-policy", csp);
      }
      return new Response(out, { status: res.status, headers: hd });
    } catch (e) {
      return null;
    }
  };
  HOOKS.unshift(zself);
}
