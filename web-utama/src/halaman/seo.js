// Judul, deskripsi, robots, sitemap
function seoSite(env) {
  const s = String(env.SITE_URL || "https://anderla-ai.my.id")
    .trim()
    .replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9.-]+$/i.test(s) ? s : "https://anderla-ai.my.id";
}

function seoHead(env) {
  const site = seoSite(env);
  const title = "Anderla AI - Asisten AI Bahasa Indonesia";
  const desc =
    "Anderla AI adalah AI multi-provider routing yang memiliki banyak fitur canggih termasuk Asisten AI berbahasa Indonesia untuk tanya jawab, belajar, membaca dokumen, membantu kode, suara, dan gambar. Coba gratis.";
  const tok = String(env.GSC_TOKEN || "").replace(/[^A-Za-z0-9_-]/g, "");
  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Anderla AI",
    url: site + "/",
    inLanguage: "id",
    applicationCategory: "UtilitiesApplication",
    description: desc,
  });
  return (
    "<title>" +
    title +
    "</title>\n" +
    '<meta name="description" content="' +
    desc +
    '">\n' +
    '<link rel="canonical" href="' +
    site +
    '/">\n' +
    '<meta property="og:type" content="website">\n' +
    '<meta property="og:site_name" content="Anderla AI">\n' +
    '<meta property="og:title" content="' +
    title +
    '">\n' +
    '<meta property="og:description" content="' +
    desc +
    '">\n' +
    '<meta property="og:url" content="' +
    site +
    '/">\n' +
    '<meta name="twitter:card" content="summary">\n' +
    '<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">\n<link rel="apple-touch-icon" href="/favicon.png">\n<meta property="og:image" content="' +
    site +
    '/favicon.png">\n' +
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Anderla AI","alternateName":["Anderla"],"url":"' +
    site +
    '/"}</script>\n' +
    (tok ? '<meta name="google-site-verification" content="' + tok + '">\n' : "") +
    '<script type="application/ld+json">' +
    ld.replace(/</g, "\\u003c") +
    "</script>"
  );
}

async function seoPage(request, env) {
  const res = await BASE.fetch(request, env);
  const ct = res.headers.get("Content-Type") || "";
  if (!res.ok || !ct.includes("text/html")) return res;
  let html = await res.text();
  if (!html.includes("<title>Anderla AI</title>"))
    return new Response(html, { status: res.status, headers: res.headers });
  html = html.replace("<title>Anderla AI</title>", seoHead(env));
  const h = new Headers(res.headers);
  h.delete("Content-Length");
  return new Response(html, { status: res.status, headers: h });
}

HOOKS.push(async (request, env, url) => {
  if (request.method !== "GET") return null;
  const site = seoSite(env);
  if (url.pathname === "/robots.txt") {
    return new Response("User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: " + site + "/sitemap.xml\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
    });
  }
  if (url.pathname === "/sitemap.xml") {
    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      ["/", "/syarat", "/privasi"].map((p) => "<url><loc>" + site + p + "</loc></url>").join("\n") +
      "\n</urlset>\n";
    return new Response(xml, {
      headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
    });
  }
  return null;
});
