// Video call di jaringan WiFi
// aplikasi hanya menerima server STUN, jadi WiFi tertentu gagal tersambung. Hook ini menambahkan server relay (TURN).
// Pakai Secret METERED_USER dan METERED_PASS bila ada. Jika belum ada, dipakai server relay publik gratis (kurang stabil).
{
  const selfI = async (request, env, url) => {
    try {
      if (url.pathname !== "/api/ice" || request.method !== "GET") return null;
      let base = null;
      for (const h of HOOKS) {
        if (h === selfI) continue;
        const r = await h(request, env, url);
        if (r) {
          base = r;
          break;
        }
      }
      if (!base) return null;
      if (base.status !== 200) return base;
      const data = await base.clone().json();
      if (!data || !Array.isArray(data.iceServers)) return base;
      const has = (u) =>
        data.iceServers.some((s) => [].concat(s.urls || s.url || []).some((x) => String(x).indexOf(u) === 0));
      const extra = [];
      let own = false;
      if (env.METERED_USER && env.METERED_PASS) {
        own = true;
        extra.push({ urls: "stun:stun.relay.metered.ca:80" });
        extra.push({
          urls: [
            "turn:global.relay.metered.ca:80",
            "turn:global.relay.metered.ca:80?transport=tcp",
            "turn:global.relay.metered.ca:443",
            "turns:global.relay.metered.ca:443?transport=tcp",
          ],
          username: String(env.METERED_USER),
          credential: String(env.METERED_PASS),
        });
      } else if (!has("turn:") && !has("turns:")) {
        extra.push({
          urls: [
            "turn:openrelay.metered.ca:80",
            "turn:openrelay.metered.ca:443",
            "turn:openrelay.metered.ca:443?transport=tcp",
            "turns:openrelay.metered.ca:443?transport=tcp",
          ],
          username: "openrelayproject",
          credential: "openrelayproject",
        });
      }
      const out = Object.assign({}, data, {
        iceServers: data.iceServers.concat(extra),
        turn: true,
        turnOwn: own,
      });
      return new Response(JSON.stringify(out), {
        status: 200,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    } catch (e) {
      return null;
    }
  };
  HOOKS.unshift(selfI);
}
