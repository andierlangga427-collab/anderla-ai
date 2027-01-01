// Pertahanan berlapis dan blokir otomatis
// Perlu Secret baru: VIP_KEY (isi bebas, minimal 12 huruf/angka acak). Dimasukkan lewat dashboard, JANGAN dikirim lewat chat.
// Lapisan: (1) jalur VIP rahasia + daftar IP aman (admin tidak pernah terblokir), (2) IP terblokir ditolak,
// (3) jebakan (honeypot) dan pemindaian celah, (4) batas permintaan bertahap tanpa login, (5) brute-force login.
const D123 = { allow: new Map(), blk: new Map(), win: new Map(), st: new Map(), init: false };
function d123Num(v, d) {
  const n = parseFloat(v);
  return isFinite(n) && n > 0 ? n : d;
}
function d123Cfg(env) {
  return {
    t1: d123Num(env.SEC_T1, 40),
    t2: d123Num(env.SEC_T2, 120),
    ta: d123Num(env.SEC_TA, 300),
    hd: d123Num(env.SEC_HONEY_DAYS, 7),
    fh: d123Num(env.SEC_FLOOD_HOURS, 24),
  };
}
function d123Db(env) {
  return env && env.DB && typeof env.DB.prepare === "function" ? env.DB : null;
}
async function d123Init(db) {
  if (D123.init) return;
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS sec_block (ip TEXT PRIMARY KEY, until INTEGER, reason TEXT, at INTEGER)",
    )
    .run();
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS sec_allow (ip TEXT PRIMARY KEY, label TEXT, until INTEGER, at INTEGER)",
    )
    .run();
  try {
    if (typeof s82Init === "function") await s82Init(db);
  } catch (e) {}
  D123.init = true;
}
function d123Win(m, k, ms) {
  const now = Date.now();
  let r = m.get(k);
  if (!r || now - r.t >= ms) {
    r = { t: now, n: 0 };
    m.set(k, r);
  }
  r.n++;
  if (m.size > 3000) for (const [x, v] of m) if (now - v.t >= ms) m.delete(x);
  return r.n;
}
function d123Mark(ip) {
  const m = Math.floor(Date.now() / 60000);
  let r = D123.st.get("fm|" + ip);
  if (!r) {
    r = { t: Date.now(), a: [] };
    D123.st.set("fm|" + ip, r);
  }
  r.a = r.a.filter((x) => m - x < 10);
  if (r.a.indexOf(m) < 0) r.a.push(m);
  return r.a.length;
}
async function d123Sig(key, msg) {
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const s = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(s))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 40);
}
function d123Eq(a, b) {
  a = String(a);
  b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
async function d123Vip(request, env) {
  const key = String(env.VIP_KEY || "");
  if (key.length < 12) return false;
  const m = /(?:^|;\s*)vip123=([^;]+)/.exec(request.headers.get("Cookie") || "");
  if (!m) return false;
  const parts = decodeURIComponent(m[1]).split(".");
  const exp = parseInt(parts[0], 10);
  if (!isFinite(exp) || exp < Math.floor(Date.now() / 1000) || !parts[1]) return false;
  return d123Eq(parts[1], await d123Sig(key, "vip123|" + exp));
}
async function d123Allowed(env, ip) {
  const db = d123Db(env);
  if (!db) return false;
  const now = Date.now();
  const c = D123.allow.get(ip);
  if (c && now - c.t < 60000) return c.b;
  let b = false;
  try {
    await d123Init(db);
    const r = await db.prepare("SELECT until FROM sec_allow WHERE ip = ?1").bind(ip).first();
    b = !!(r && r.until > Math.floor(now / 1000));
  } catch (e) {}
  if (D123.allow.size > 800) D123.allow.clear();
  D123.allow.set(ip, { b, t: now });
  return b;
}
async function d123Blocked(env, ip) {
  const db = d123Db(env);
  if (!db) return false;
  const now = Date.now();
  const c = D123.blk.get(ip);
  if (c && now - c.t < 20000) return c.b;
  let b = false;
  try {
    await d123Init(db);
    const r = await db.prepare("SELECT until FROM sec_block WHERE ip = ?1").bind(ip).first();
    b = !!(r && r.until > Math.floor(now / 1000));
  } catch (e) {}
  if (D123.blk.size > 800) D123.blk.clear();
  D123.blk.set(ip, { b, t: now });
  return b;
}
async function d123Block(env, request, ip, secs, reason) {
  if (await d123Allowed(env, ip)) return false;
  const db = d123Db(env);
  if (!db) return false;
  const now = Math.floor(Date.now() / 1000);
  try {
    await d123Init(db);
    await db
      .prepare(
        "INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET until = ?2, reason = ?3, at = ?4",
      )
      .bind(ip, now + secs, String(reason).slice(0, 120), now)
      .run();
  } catch (e) {
    return false;
  }
  D123.blk.set(ip, { b: true, t: Date.now() });
  try {
    if (typeof s82Log === "function")
      await s82Log(env, request, "blokir_otomatis", String(reason).slice(0, 150));
  } catch (e) {}
  return true;
}
function d123Reset(ip) {
  try {
    if (typeof S82_RATE !== "undefined") S82_RATE.delete(ip);
  } catch (e) {}
  try {
    if (typeof S93_R !== "undefined") S93_R.delete(ip);
  } catch (e) {}
}
function d123Resp(status, msg, extra) {
  return new Response(JSON.stringify({ error: msg }), {
    status,
    headers: Object.assign(
      { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      extra || {},
    ),
  });
}
try {
  if (typeof s82Blocked === "function") {
    // @ts-ignore
    s82Blocked = async function () {
      return false;
    };
  }
} catch (e) {}
const D123_INSTANT = [
  "/private-backup",
  "/api/internal",
  "/api/debug",
  "/api/admin",
  "/api/v1/admin",
  "/db-export",
];
const D123_SCAN = [
  "/admin",
  "/administrator",
  "/login.php",
  "/backup",
  "/config.json",
  "/config.php",
  "/console",
  "/manager/html",
  "/db.sql",
  "/database.sql",
  "/admin.php",
];
const D123_PUBLIC = ["/api/health", "/api/err"];
HOOKS.unshift(async (request, env, url) => {
  try {
    if (request.method === "OPTIONS") return null;
    const ip = String(request.headers.get("CF-Connecting-IP") || "x").slice(0, 60);
    const db = d123Db(env);
    if (ip === "x" || !db) return null;
    const C = d123Cfg(env);
    const p = url.pathname;
    const pl = p.toLowerCase();
    const now = Math.floor(Date.now() / 1000);
    // Lapisan 1: jalur VIP rahasia -> cookie bertanda tangan + IP masuk daftar aman 30 hari
    if (pl.indexOf("/auth-vip-") === 0) {
      const key = String(env.VIP_KEY || "");
      if (key.length >= 12 && d123Eq(p.slice(10), key)) {
        const exp = now + 30 * 86400;
        const tok = exp + "." + (await d123Sig(key, "vip123|" + exp));
        try {
          await d123Init(db);
          await db
            .prepare(
              "INSERT INTO sec_allow (ip, label, until, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET label = ?2, until = ?3, at = ?4",
            )
            .bind(ip, "VIP (jalur rahasia)", exp, now)
            .run();
          await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(ip).run();
        } catch (e) {}
        D123.allow.delete(ip);
        D123.blk.delete(ip);
        return new Response(null, {
          status: 302,
          headers: {
            Location: "/",
            "Set-Cookie":
              "vip123=" +
              encodeURIComponent(tok) +
              "; Max-Age=2592000; Path=/; HttpOnly; Secure; SameSite=Lax",
            "Cache-Control": "no-store",
          },
        });
      }
      if (d123Win(D123.st, "g|" + ip, 600000) >= 5)
        await d123Block(env, request, ip, C.fh * 3600, "Menebak jalur VIP");
      return d123Resp(404, "Not found");
    }
    // Admin / IP aman: tidak pernah diblokir atau dibatasi
    const vip = await d123Vip(request, env);
    if (vip || (await d123Allowed(env, ip))) {
      if (vip && !(await d123Allowed(env, ip))) {
        try {
          await d123Init(db);
          await db
            .prepare(
              "INSERT INTO sec_allow (ip, label, until, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET label = ?2, until = ?3, at = ?4",
            )
            .bind(ip, "VIP (cookie)", now + 30 * 86400, now)
            .run();
          await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(ip).run();
        } catch (e) {}
        D123.allow.delete(ip);
        D123.blk.delete(ip);
      }
      if (pl.indexOf("/api/") === 0) d123Reset(ip);
      return null;
    }
    // Lapisan 2: IP sudah diblokir
    if (await d123Blocked(env, ip)) return d123Resp(403, "Akses dari alamat ini diblokir.");
    // Lapisan 3: jebakan dan pemindaian celah
    if (D123_INSTANT.some((x) => pl.indexOf(x) === 0)) {
      await d123Block(
        env,
        request,
        ip,
        Math.round(C.hd * 86400),
        "Masuk jebakan (honeypot): " + p.slice(0, 40),
      );
      return d123Resp(404, "Not found");
    }
    const scanArr = typeof S82_PATHS !== "undefined" ? S82_PATHS : [];
    const badArr = typeof S82_BAD !== "undefined" ? S82_BAD : [];
    const raw = (p + url.search).toLowerCase();
    if (
      D123_SCAN.some((x) => pl === x || pl.indexOf(x + "/") === 0 || pl.indexOf(x + ".") === 0) ||
      scanArr.some((x) => pl.indexOf(x) >= 0) ||
      badArr.some((x) => raw.indexOf(x) >= 0)
    ) {
      if (d123Win(D123.st, "s|" + ip, 600000) >= 3) {
        await d123Block(env, request, ip, C.fh * 3600, "Memindai celah situs berulang");
        return d123Resp(403, "Akses dari alamat ini diblokir.");
      }
      return null;
    }
    // Lapisan 5: brute-force login lewat proxy Supabase
    if (pl.indexOf("/sb/auth/v1/") === 0 && /\/(token|signup|recover|otp|magiclink)\b/.test(pl)) {
      const n = d123Win(D123.win, "l|" + ip, 60000);
      if (n > 100) {
        await d123Block(env, request, ip, 6 * 3600, "Terdeteksi " + n + " percobaan login/menit");
        return d123Resp(403, "Akses dari alamat ini diblokir.");
      }
      if (n > 30) return d123Resp(429, "Terlalu banyak percobaan. Tunggu sebentar.", { "Retry-After": "60" });
      return null;
    }
    // Lapisan 4: batas bertahap untuk /api/
    if (pl.indexOf("/api/") === 0 && D123_PUBLIC.indexOf(pl) < 0) {
      const auth = String(request.headers.get("Authorization") || "");
      const authed = /^Bearer\s+\S{20,}/i.test(auth);
      if (authed) {
        const n = d123Win(D123.win, "a|" + ip, 60000);
        if (n > C.ta)
          return d123Resp(429, "Terlalu banyak permintaan. Coba lagi sebentar.", { "Retry-After": "30" });
        return null;
      }
      const n = d123Win(D123.win, "u|" + ip, 60000);
      if (n > C.t2) {
        if (n > C.t2 * 4 || d123Mark(ip) >= 2) {
          await d123Block(env, request, ip, C.fh * 3600, "Terdeteksi " + n + " permintaan/menit tanpa login");
          return d123Resp(403, "Akses dari alamat ini diblokir.");
        }
        return d123Resp(429, "Terlalu banyak permintaan tanpa login.", { "Retry-After": "60" });
      }
      if (n > C.t1) return d123Resp(429, "Terlalu banyak permintaan tanpa login.", { "Retry-After": "30" });
    }
    return null;
  } catch (e) {
    return null;
  }
});
