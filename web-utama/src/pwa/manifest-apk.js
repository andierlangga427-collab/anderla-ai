// Manifest dan verifikasi APK
const AIX192 = [
  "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",
  "z98ewP8Bf/eTtgyfIFoAAAAASUVORK5CYII=",
].join("");
HOOKS.unshift(async (request, env, url) => {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const p = url.pathname;
  if (p === "/icons/anderla-192.png") {
    const r = atob(AIX192);
    const b = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
    return new Response(request.method === "HEAD" ? null : b, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  if (p === "/.well-known/assetlinks.json") {
    const v = String(env.ASSETLINKS_JSON || "").trim();
    if (!v)
      return new Response("[]", {
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    try {
      JSON.parse(v);
    } catch (e) {
      return new Response("[]", { headers: { "Content-Type": "application/json" } });
    }
    return new Response(v, {
      headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" },
    });
  }
  if (p === "/manifest.webmanifest") {
    const m = {
      id: "/?app=1",
      name: "Anderla AI",
      short_name: "Anderla",
      description:
        "Teman ngobrol dan belajar berbasis AI berbahasa Indonesia, dengan pesan dan panggilan aman.",
      lang: "id",
      dir: "ltr",
      start_url: "/?app=1",
      scope: "/",
      display: "standalone",
      orientation: "portrait",
      background_color: "#05060d",
      theme_color: "#05060d",
      categories: ["education", "productivity", "social"],
      prefer_related_applications: false,
      icons: [
        { src: "/icons/anderla-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icons/anderla-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/icons/anderla-512m.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    };
    return new Response(request.method === "HEAD" ? null : JSON.stringify(m), {
      headers: {
        "Content-Type": "application/manifest+json; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return null;
});
