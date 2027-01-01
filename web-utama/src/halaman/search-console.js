// Verifikasi Google dan sitemap
// dan membuat sitemap.xml berisi /, /tentang, /syarat, /privasi dengan alamat yang sama dengan beranda.
const GSC_BUSY = new WeakSet();
function gscSite(env) {
  const s = String(env.SITE_URL || "https://www.anderla-ai.my.id")
    .trim()
    .replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9.-]+$/i.test(s) ? s : "https://www.anderla-ai.my.id";
}
const GSC_HOOK = async (request, env, url) => {
  try {
    if (request.method !== "GET") return null;
    const p = url.pathname;
    if (p === "/sitemap.xml") {
      const site = gscSite(env);
      const xml =
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ["/", "/tentang", "/syarat", "/privasi"]
          .map((x) => "<url><loc>" + site + x + "</loc></url>")
          .join("\n") +
        "\n</urlset>\n";
      return new Response(xml, {
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }
    const tok = String(env.GSC_TOKEN || "").replace(/[^A-Za-z0-9_-]/g, "");
    if (!tok) return null;
    const halaman =
      (p === "/" && url.searchParams.get("app") !== "1") || p === "/tentang" || p === "/tentang/";
    if (!halaman || GSC_BUSY.has(request)) return null;
    GSC_BUSY.add(request);
    for (const h of HOOKS) {
      if (h === GSC_HOOK) continue;
      const r = await h(request, env, url);
      if (!r) continue;
      const ct = r.headers.get("Content-Type") || "";
      if (r.status !== 200 || ct.indexOf("text/html") < 0) return r;
      const html = await r.text();
      const hd = new Headers(r.headers);
      hd.delete("Content-Length");
      if (html.indexOf("google-site-verification") >= 0)
        return new Response(html, { status: 200, headers: hd });
      const tag = '<meta name="google-site-verification" content="' + tok + '">';
      const out =
        html.indexOf("<head>") >= 0
          ? html.replace("<head>", "<head>" + tag)
          : html.replace("</head>", tag + "</head>");
      return new Response(out, { status: 200, headers: hd });
    }
  } catch (e) {}
  return null;
};
HOOKS.unshift(GSC_HOOK);
