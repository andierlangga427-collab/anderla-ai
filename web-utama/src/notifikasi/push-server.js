// Notifikasi push (server)
// Kunci VAPID dibuat otomatis oleh worker dan disimpan di D1 (tabel push_kv). Isi notifikasi TIDAK memuat isi pesan.
let PSH_READY = null;
function pshInit(env) {
  if (!PSH_READY) {
    PSH_READY = env.DB.batch([
      env.DB.prepare("CREATE TABLE IF NOT EXISTS push_kv (k TEXT PRIMARY KEY, v TEXT)"),
      env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, uid TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, ts INTEGER NOT NULL)",
      ),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS push_subs_uid ON push_subs (uid)"),
    ]).catch((e) => {
      PSH_READY = null;
      throw e;
    });
  }
  return PSH_READY;
}
function pshB64u(buf) {
  const b = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).split("+").join("-").split("/").join("_").split("=").join("");
}
function pshUnb64u(s) {
  let t = String(s).split("-").join("+").split("_").join("/");
  while (t.length % 4) t += "=";
  const r = atob(t);
  const o = new Uint8Array(r.length);
  for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
  return o;
}
function pshCat() {
  let n = 0;
  for (let i = 0; i < arguments.length; i++) n += arguments[i].length;
  const o = new Uint8Array(n);
  let p = 0;
  for (let i = 0; i < arguments.length; i++) {
    o.set(arguments[i], p);
    p += arguments[i].length;
  }
  return o;
}
let PSH_KEYS = null;
async function pshKeys(env) {
  if (PSH_KEYS) return PSH_KEYS;
  await pshInit(env);
  let row = await env.DB.prepare("SELECT v FROM push_kv WHERE k = 'vapid'").first();
  if (!row) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
      "sign",
      "verify",
    ]);
    const priv = await crypto.subtle.exportKey("jwk", kp.privateKey);
    const pub = pshB64u(await crypto.subtle.exportKey("raw", kp.publicKey));
    await env.DB.prepare("INSERT OR IGNORE INTO push_kv (k, v) VALUES ('vapid', ?1)")
      .bind(JSON.stringify({ priv, pub }))
      .run();
    row = await env.DB.prepare("SELECT v FROM push_kv WHERE k = 'vapid'").first();
  }
  const o = JSON.parse(row.v);
  const key = await crypto.subtle.importKey("jwk", o.priv, { name: "ECDSA", namedCurve: "P-256" }, false, [
    "sign",
  ]);
  PSH_KEYS = { key, pub: o.pub };
  return PSH_KEYS;
}
async function pshHkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(
    await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8),
  );
}
// Enkripsi RFC 8291 (aes128gcm). "fix" hanya dipakai untuk pengujian.
async function pshEnc(p256dh, auth, plain, fix) {
  const ua = pshUnb64u(p256dh);
  const au = pshUnb64u(auth);
  let asPriv, asPub;
  if (fix && fix.priv) {
    asPriv = await crypto.subtle.importKey("jwk", fix.priv, { name: "ECDH", namedCurve: "P-256" }, false, [
      "deriveBits",
    ]);
    asPub = fix.pub;
  } else {
    const kp = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    asPriv = kp.privateKey;
    asPub = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
  }
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, asPriv, 256));
  const te = new TextEncoder();
  const prk = await pshHkdf(au, secret, pshCat(te.encode("WebPush: info\0"), ua, asPub), 32);
  const salt = fix && fix.salt ? fix.salt : crypto.getRandomValues(new Uint8Array(16));
  const cek = await pshHkdf(salt, prk, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await pshHkdf(salt, prk, te.encode("Content-Encoding: nonce\0"), 12);
  const ck = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, ck, pshCat(plain, new Uint8Array([2]))),
  );
  const head = new Uint8Array([0, 0, 16, 0, asPub.length]);
  const body = pshCat(salt, head, asPub, ct);
  if (fix) fix.out = { prk, cek, nonce, secret };
  return body;
}
async function pshJwt(env, aud) {
  const K = await pshKeys(env);
  const te = new TextEncoder();
  const h = pshB64u(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const c = pshB64u(
    te.encode(
      JSON.stringify({
        aud,
        exp: Math.floor(Date.now() / 1000) + 12 * 3600,
        sub: "mailto:admin@anderla-ai.my.id",
      }),
    ),
  );
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, K.key, te.encode(h + "." + c));
  return h + "." + c + "." + pshB64u(sig) + "|" + K.pub;
}
async function pshSendOne(env, sub, data, ttl) {
  const u = new URL(sub.endpoint);
  const jk = (await pshJwt(env, u.origin)).split("|");
  const body = await pshEnc(sub.p256dh, sub.auth, new TextEncoder().encode(JSON.stringify(data)));
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(sub.endpoint, {
      method: "POST",
      headers: {
        Authorization: "vapid t=" + jk[0] + ", k=" + jk[1],
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: String(ttl),
        Urgency: "high",
      },
      body,
      signal: ctl.signal,
    });
    if (r.status === 404 || r.status === 410)
      await env.DB.prepare("DELETE FROM push_subs WHERE endpoint = ?1").bind(sub.endpoint).run();
    return r.status;
  } catch (e) {
    return 0;
  } finally {
    clearTimeout(tm);
  }
}
const PSH_RL = new Map();
function pshJson(o, st) {
  return new Response(JSON.stringify(o), {
    status: st || 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
HOOKS.unshift(async (request, env, url) => {
  const p = url.pathname;
  if (p.indexOf("/api/push/") !== 0) return null;
  const m = request.method;
  if (!env.DB) return pshJson({ error: "D1 belum aktif" }, 503);
  try {
    if (p === "/api/push/key" && m === "GET") return pshJson({ key: (await pshKeys(env)).pub });
    if (m !== "POST") return null;
    const uid = typeof pdUid === "function" ? await pdUid(request, env) : await getUserId(request, env);
    if (!uid) return pshJson({ error: "Silakan login dulu." }, 401);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {}
    await pshInit(env);
    if (p === "/api/push/sub") {
      const s = b && b.sub,
        k = s && s.keys;
      if (
        !s ||
        typeof s.endpoint !== "string" ||
        s.endpoint.length > 600 ||
        s.endpoint.indexOf("https://") !== 0 ||
        !k ||
        typeof k.p256dh !== "string" ||
        typeof k.auth !== "string" ||
        k.p256dh.length > 200 ||
        k.auth.length > 60
      )
        return pshJson({ error: "Data langganan tidak valid." }, 400);
      await env.DB.prepare(
        "INSERT INTO push_subs (endpoint, uid, p256dh, auth, ts) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(endpoint) DO UPDATE SET uid = ?2, p256dh = ?3, auth = ?4, ts = ?5",
      )
        .bind(s.endpoint, String(uid), k.p256dh, k.auth, Date.now())
        .run();
      await env.DB.prepare(
        "DELETE FROM push_subs WHERE uid = ?1 AND endpoint NOT IN (SELECT endpoint FROM push_subs WHERE uid = ?1 ORDER BY ts DESC LIMIT 5)",
      )
        .bind(String(uid))
        .run();
      return pshJson({ ok: true });
    }
    if (p === "/api/push/unsub") {
      if (typeof b.endpoint === "string")
        await env.DB.prepare("DELETE FROM push_subs WHERE endpoint = ?1 AND uid = ?2")
          .bind(b.endpoint, String(uid))
          .run();
      return pshJson({ ok: true });
    }
    if (p === "/api/push/send") {
      const kind = b.kind === "voice" || b.kind === "video" ? b.kind : "msg";
      const to = String(b.to || "");
      if (!/^[0-9a-f-]{36}$/i.test(to)) return pshJson({ ok: false });
      const rk = uid + ":" + to + ":" + kind,
        now = Date.now(),
        last = PSH_RL.get(rk) || 0;
      if (now - last < 2500) return pshJson({ ok: false, wait: true });
      if (PSH_RL.size > 3000) PSH_RL.clear();
      PSH_RL.set(rk, now);
      const auth = request.headers.get("Authorization") || "";
      const r = await fetch(obBase(env) + "/rest/v1/rpc/chat_push_ok", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: env.SUPABASE_ANON_KEY || "sb_publishable_ISI_PUNYAMU",
          Authorization: auth,
        },
        body: JSON.stringify({ p_to: to, p_kind: kind }),
      });
      if (!r.ok) return pshJson({ ok: false });
      const g = await r.json();
      if (!g || !g.ok) return pshJson({ ok: false });
      const subs =
        (await env.DB.prepare("SELECT endpoint, p256dh, auth FROM push_subs WHERE uid = ?1").bind(to).all())
          .results || [];
      const data = {
        t: String(g.name || "Anderla"),
        b:
          kind === "msg"
            ? "Pesan baru"
            : kind === "video"
              ? "Panggilan video masuk"
              : "Panggilan suara masuk",
        k: kind,
        g: "p" + String(uid).slice(0, 8),
      };
      const st = await Promise.all(subs.map((s) => pshSendOne(env, s, data, kind === "msg" ? 3600 : 45)));
      return pshJson({ ok: true, n: subs.length, st });
    }
    return pshJson({ error: "Tidak ditemukan" }, 404);
  } catch (e) {
    return pshJson({ error: "Notifikasi gagal: " + String((e && e.message) || e).slice(0, 120) }, 500);
  }
});
// Service worker: tampilkan notifikasi + buka pesan saat diketuk.
function pshSwBody() {
  self.addEventListener("push", function (e) {
    var d = {};
    try {
      d = e.data.json();
    } catch (x) {}
    e.waitUntil(
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
        for (var i = 0; i < cs.length; i++) if (cs[i].visibilityState === "visible") return;
        var call = d.k === "voice" || d.k === "video";
        return self.registration.showNotification(d.t || "Anderla", {
          body: d.b || "Pesan baru",
          icon: "/apple-touch-icon.png",
          badge: "/img/logo_besar.webp",
          tag: d.g || "anderla",
          renotify: true,
          requireInteraction: call,
          vibrate: call ? [500, 250, 500, 250, 500] : [120, 60, 120],
          data: { u: "/?app=1&pesan=1" },
        });
      }),
    );
  });
  self.addEventListener("notificationclick", function (e) {
    e.notification.close();
    var u = (e.notification.data && e.notification.data.u) || "/?app=1&pesan=1";
    e.waitUntil(
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
        for (var i = 0; i < cs.length; i++) {
          if (cs[i].url.indexOf(self.location.origin) === 0 && "focus" in cs[i]) {
            cs[i].postMessage({ t: "pesan" });
            return cs[i].focus();
          }
        }
        return self.clients.openWindow(u);
      }),
    );
  });
}
if (typeof obSw === "function" && !globalThis.__psh99) {
  globalThis.__psh99 = 1;
  const PSH_SW0 = obSw;
  // @ts-ignore
  obSw = function (env) {
    return PSH_SW0(env) + "\n(" + pshSwBody.toString() + ")();";
  };
}
