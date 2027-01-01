// Relay panggilan Metered
HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/ice" || request.method !== "GET") return null;
  if (!env.METERED_APP || !env.METERED_KEY) return null;
  const J = (d, s) =>
    new Response(JSON.stringify(d), {
      status: s || 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  try {
    const uid = await pdUid(request, env);
    if (!uid) return J({ error: "Belum login" }, 401);
    const app = String(env.METERED_APP).replace(/[^a-zA-Z0-9-]/g, "");
    const r = await fetch(
      "https://" +
        app +
        ".metered.live/api/v1/turn/credentials?apiKey=" +
        encodeURIComponent(env.METERED_KEY),
    );
    if (r.ok) {
      const d = await r.json();
      if (Array.isArray(d) && d.length) return J({ iceServers: d, turn: true });
    }
  } catch (e) {}
  return null;
});
