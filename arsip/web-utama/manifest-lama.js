// TIDAK DIPAKAI (arsip): Manifest PWA versi lama
// Membuat Anderla AI bisa dipasang di layar utama dan terbuka langsung ke aplikasi (/?app=1).
HOOKS.unshift(async (request, env, url) => {
  if ((request.method !== "GET" && request.method !== "HEAD") || url.pathname !== "/manifest.webmanifest")
    return null;
  const m = {
    id: "/?app=1",
    name: "Anderla AI",
    short_name: "Anderla AI",
    description: "Teman ngobrol dan belajar berbasis AI berbahasa Indonesia.",
    lang: "id",
    start_url: "/?app=1",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#05060d",
    theme_color: "#05060d",
    icons: [
      { src: "/img/logo_besar.webp", sizes: "192x192", type: "image/webp", purpose: "any" },
      { src: "/img/logo_besar.webp", sizes: "512x512", type: "image/webp", purpose: "any" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
  return new Response(request.method === "HEAD" ? null : JSON.stringify(m), {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
