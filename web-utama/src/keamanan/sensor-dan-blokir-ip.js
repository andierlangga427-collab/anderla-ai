// Sensor keamanan dan blokir IP
// Mencatat pemindaian celah, tebak kode peluncuran, dan banjir permintaan ke tabel yang sama dengan web admin (D1: DB).
// Alamat IP yang diblokir dari admin otomatis ditolak di sini. Tidak mengubah login, kuota, atau data pengguna.
const S82_PATHS = [
  "/wp-",
  "/wordpress",
  "/xmlrpc",
  "/.env",
  "/.git",
  "/.aws",
  "/.ssh",
  "/phpmyadmin",
  "/pma/",
  "/phpinfo",
  "/cgi-bin",
  "/vendor/phpunit",
  "/etc/passwd",
  "/shell",
  "/eval-stdin",
  "/actuator",
  "/server-status",
  "/boaform",
  "/hnap1",
  "/solr/",
  "/jenkins",
  "/.ds_store",
  "/backup.",
  "/dump.sql",
  "/id_rsa",
];
const S82_BAD = [
  "../",
  "..%2f",
  "%2e%2e",
  "%00",
  "<script",
  "%3cscript",
  "union select",
  "union%20select",
  "/etc/passwd",
  "base64_decode",
];
const S82_RATE = new Map();
const S82_BLK = new Map();
const S82_LOGN = new Map();
function s82Ip(request) {
  return String(request.headers.get("CF-Connecting-IP") || "x").slice(0, 60);
}
async function s82Init(db) {
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS sec_events (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, kind TEXT, ip TEXT, country TEXT, city TEXT, lat REAL, lon REAL, actor TEXT, detail TEXT)",
    )
    .run();
  await db.prepare("CREATE INDEX IF NOT EXISTS sec_events_at ON sec_events (at)").run();
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS sec_block (ip TEXT PRIMARY KEY, until INTEGER, reason TEXT, at INTEGER)",
    )
    .run();
}
async function s82Log(env, request, kind, detail) {
  const db = env && env.DB && typeof env.DB.prepare === "function" ? env.DB : null;
  if (!db) return;
  const ip = s82Ip(request);
  const now = Date.now();
  const k = ip + "|" + kind;
  const c = S82_LOGN.get(k);
  if (c && now - c.t < 60000) {
    if (c.n >= 10) return;
    c.n++;
  } else S82_LOGN.set(k, { t: now, n: 1 });
  if (S82_LOGN.size > 800) S82_LOGN.clear();
  const cf = request.cf || {};
  const f = (x) => {
    const n = parseFloat(x);
    return isFinite(n) ? n : null;
  };
  const args = [
    Math.floor(now / 1000),
    kind,
    ip,
    String(cf.country || "").slice(0, 2),
    String(cf.city || "").slice(0, 40),
    f(cf.latitude),
    f(cf.longitude),
    "",
    detail ? String(detail).slice(0, 200) : null,
  ];
  const ins = () =>
    db
      .prepare(
        "INSERT INTO sec_events (at, kind, ip, country, city, lat, lon, actor, detail) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)",
      )
      .bind(...args)
      .run();
  try {
    await ins();
  } catch (e) {
    try {
      await s82Init(db);
      await ins();
    } catch (e2) {}
  }
}
async function s82Blocked(env, ip) {
  const db = env && env.DB && typeof env.DB.prepare === "function" ? env.DB : null;
  if (!db || ip === "x") return false;
  const now = Date.now();
  const c = S82_BLK.get(ip);
  if (c && now - c.t < 20000) return c.b;
  let b = false;
  try {
    const r = await db.prepare("SELECT until FROM sec_block WHERE ip = ?1").bind(ip).first();
    b = !!(r && r.until > Math.floor(now / 1000));
  } catch (e) {}
  if (S82_BLK.size > 800) S82_BLK.clear();
  S82_BLK.set(ip, { b, t: now });
  return b;
}
function s82Resp(status, msg) {
  return new Response(JSON.stringify({ error: msg }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
HOOKS.unshift(async (request, env, url) => {
  if (request.method === "OPTIONS") return null;
  const ip = s82Ip(request);
  if (await s82Blocked(env, ip)) return s82Resp(403, "Akses dari alamat ini diblokir.");
  const p = url.pathname.toLowerCase();
  const raw = (url.pathname + url.search).toLowerCase();
  if (S82_PATHS.some((x) => p.indexOf(x) >= 0) || S82_BAD.some((x) => raw.indexOf(x) >= 0)) {
    await s82Log(env, request, "pindai", p.slice(0, 80));
    return s82Resp(404, "Not found");
  }
  const lp = request.headers.get("X-Launch-Preview");
  if (lp !== null) {
    const key = String(env.LAUNCH_BYPASS || "");
    if (key.length < 8 || lp !== key) await s82Log(env, request, "bypass_salah", "");
  }
  if (p.indexOf("/api/") === 0) {
    const now = Date.now();
    let r = S82_RATE.get(ip);
    if (!r || now - r.t > 60000) {
      r = { t: now, n: 0, f: false };
      S82_RATE.set(ip, r);
      if (S82_RATE.size > 2000) S82_RATE.clear();
    }
    r.n++;
    if (r.n > 150) {
      if (!r.f) {
        r.f = true;
        await s82Log(env, request, "banjir", r.n + " permintaan/menit");
      }
      return s82Resp(429, "Terlalu banyak permintaan. Coba lagi sebentar.");
    }
  }
  return null;
});
