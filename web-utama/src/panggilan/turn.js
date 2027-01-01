// Server relay panggilan
// Kunci TURN (TURN_KEY_ID dan TURN_KEY_API_TOKEN) disimpan sebagai Secret di Cloudflare, TIDAK ditulis di kode ini.
// Tanpa kunci TURN, panggilan tetap jalan lewat STUN (berhasil di sebagian besar jaringan; kadang gagal di data seluler tertentu).
HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/ice" || request.method !== "GET") return null;
  const J = (d, s) =>
    new Response(JSON.stringify(d), {
      status: s || 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  try {
    const uid = await pdUid(request, env);
    if (!uid) return J({ error: "Belum login" }, 401);
    if (env.TURN_KEY_ID && env.TURN_KEY_API_TOKEN) {
      try {
        const r = await fetch(
          "https://rtc.live.cloudflare.com/v1/turn/keys/" +
            encodeURIComponent(env.TURN_KEY_ID) +
            "/credentials/generate-ice-servers",
          {
            method: "POST",
            headers: {
              Authorization: "Bearer " + env.TURN_KEY_API_TOKEN,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ ttl: 14400 }),
          },
        );
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.iceServers) && d.iceServers.length)
            return J({ iceServers: d.iceServers, turn: true });
        }
      } catch (e) {}
    }
    return J({
      iceServers: [{ urls: ["stun:stun.cloudflare.com:3478"] }, { urls: ["stun:stun.l.google.com:19302"] }],
      turn: false,
    });
  } catch (e) {
    return J({ error: "Gagal memuat" }, 500);
  }
});
