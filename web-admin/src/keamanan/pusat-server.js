// Pusat Keamanan (server)
// Mencatat percobaan login admin (IP, negara, kota), mendeteksi serangan, membuat insiden otomatis, dan bisa memblokir IP.
const SEC_RULES = [
  { name: "Brute force login admin", kinds: ["login_gagal", "login_banjir"], min: 5, hi: 15, sev: 3, up: 4 },
  {
    name: "Menebak banyak akun admin",
    kinds: ["login_gagal"],
    distinct: true,
    min: 4,
    hi: 10,
    sev: 3,
    up: 4,
  },
  { name: "Probing API admin tanpa izin", kinds: ["api_ditolak"], min: 15, hi: 60, sev: 2, up: 3 },
  { name: "Pemindaian celah situs", kinds: ["pindai"], min: 5, hi: 20, sev: 2, up: 3 },
  { name: "Menebak kode peluncuran", kinds: ["bypass_salah"], min: 3, hi: 10, sev: 3, up: 4 },
  { name: "Banjir permintaan (DoS)", kinds: ["banjir"], min: 1, hi: 10, sev: 2, up: 3 },
];
let SEC_READY = false;
let SEC_SCAN_AT = 0;
let SEC_USERS_AT = 0;
let SEC_PRUNE_AT = 0;
const SEC_BLK = new Map();
function secNow() {
  return Math.floor(Date.now() / 1000);
}
function secDb(env) {
  return env && env.DB && typeof env.DB.prepare === "function" ? env.DB : null;
}
async function secInit(db) {
  if (SEC_READY) return;
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS sec_events (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, kind TEXT, ip TEXT, country TEXT, city TEXT, lat REAL, lon REAL, actor TEXT, detail TEXT)",
    )
    .run();
  await db.prepare("CREATE INDEX IF NOT EXISTS sec_events_at ON sec_events (at)").run();
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS sec_incidents (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, last_at INTEGER, kind TEXT, sev INTEGER, ip TEXT, country TEXT, city TEXT, lat REAL, lon REAL, n INTEGER, status TEXT, ack INTEGER, note TEXT, sim INTEGER)",
    )
    .run();
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS sec_block (ip TEXT PRIMARY KEY, until INTEGER, reason TEXT, at INTEGER)",
    )
    .run();
  SEC_READY = true;
}
function secGeo(request) {
  const c = (request && request.cf) || {};
  const f = (x) => {
    const n = parseFloat(x);
    return isFinite(n) ? n : null;
  };
  return {
    country: String(c.country || "").slice(0, 2),
    city: String(c.city || "").slice(0, 40),
    lat: f(c.latitude),
    lon: f(c.longitude),
  };
}
async function secLog(env, request, kind, actor, detail) {
  const db = secDb(env);
  if (!db) return;
  await secInit(db);
  const g = secGeo(request);
  const ip = String(request.headers.get("CF-Connecting-IP") || "x").slice(0, 60);
  await db
    .prepare(
      "INSERT INTO sec_events (at, kind, ip, country, city, lat, lon, actor, detail) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)",
    )
    .bind(
      secNow(),
      kind,
      ip,
      g.country,
      g.city,
      g.lat,
      g.lon,
      String(actor || "").slice(0, 120),
      detail ? String(detail).slice(0, 200) : null,
    )
    .run();
}
async function secBlocked(env, ip) {
  const db = secDb(env);
  if (!db || !ip) return false;
  const now = Date.now();
  const c = SEC_BLK.get(ip);
  if (c && now - c.t < 20000) return c.b;
  await secInit(db);
  const r = await db.prepare("SELECT until FROM sec_block WHERE ip = ?1").bind(ip).first();
  const b = !!(r && r.until > secNow());
  if (SEC_BLK.size > 500) SEC_BLK.clear();
  SEC_BLK.set(ip, { b, t: now });
  return b;
}
async function secUpsert(env, x) {
  const db = env.DB;
  const now = secNow();
  const ex = await db
    .prepare(
      "SELECT id, sev, n FROM sec_incidents WHERE kind = ?1 AND ip = ?2 AND status != 'selesai' AND sim = 0 AND last_at >= ?3 ORDER BY id DESC LIMIT 1",
    )
    .bind(x.kind, x.ip, now - 3600)
    .first();
  if (ex) {
    const sev = Math.max(ex.sev, x.sev);
    const naik = x.sev > ex.sev;
    await db
      .prepare(
        "UPDATE sec_incidents SET last_at = ?1, n = ?2, sev = ?3, ack = CASE WHEN ?4 = 1 THEN 0 ELSE ack END, status = CASE WHEN ?4 = 1 THEN 'baru' ELSE status END WHERE id = ?5",
      )
      .bind(now, Math.max(ex.n, x.n), sev, naik ? 1 : 0, ex.id)
      .run();
    return;
  }
  await db
    .prepare(
      "INSERT INTO sec_incidents (at, last_at, kind, sev, ip, country, city, lat, lon, n, status, ack, note, sim) VALUES (?1,?1,?2,?3,?4,?5,?6,?7,?8,?9,'baru',0,NULL,0)",
    )
    .bind(
      now,
      x.kind,
      x.sev,
      x.ip,
      x.country || "",
      x.city || "",
      x.lat == null ? null : x.lat,
      x.lon == null ? null : x.lon,
      x.n,
    )
    .run();
}
async function secScan(env, force) {
  const db = secDb(env);
  if (!db) return;
  const now = secNow();
  if (!force && now - SEC_SCAN_AT < 15) return;
  SEC_SCAN_AT = now;
  await secInit(db);
  const w = now - 600;
  for (const r of SEC_RULES) {
    const ph = r.kinds.map((_, i) => "?" + (i + 2)).join(",");
    const cnt = r.distinct ? "COUNT(DISTINCT actor)" : "COUNT(*)";
    const q =
      "SELECT ip, " +
      cnt +
      " AS n, MAX(country) AS country, MAX(city) AS city, MAX(lat) AS lat, MAX(lon) AS lon FROM sec_events WHERE at >= ?1 AND kind IN (" +
      ph +
      ") GROUP BY ip HAVING n >= ?" +
      (r.kinds.length + 2);
    const res = await db
      .prepare(q)
      .bind(w, ...r.kinds, r.min)
      .all();
    for (const row of (res && res.results) || []) {
      await secUpsert(env, {
        kind: r.name,
        sev: row.n >= r.hi ? r.up : r.sev,
        ip: row.ip,
        country: row.country,
        city: row.city,
        lat: row.lat,
        lon: row.lon,
        n: row.n,
      });
    }
  }
  const w30 = now - 1800;
  const r3 = await db
    .prepare(
      "SELECT e.ip AS ip, MAX(e.country) AS country, MAX(e.city) AS city, MAX(e.lat) AS lat, MAX(e.lon) AS lon, COUNT(*) AS n FROM sec_events e WHERE e.kind = 'login_ok' AND e.at >= ?1 AND (SELECT COUNT(*) FROM sec_events f WHERE f.ip = e.ip AND f.kind = 'login_gagal' AND f.at BETWEEN e.at - 1800 AND e.at) >= 3 GROUP BY e.ip",
    )
    .bind(w30)
    .all();
  for (const row of (r3 && r3.results) || []) {
    await secUpsert(env, {
      kind: "Login admin berhasil setelah banyak kegagalan",
      sev: 4,
      ip: row.ip,
      country: row.country,
      city: row.city,
      lat: row.lat,
      lon: row.lon,
      n: row.n,
    });
  }
  const r4 = await db
    .prepare(
      "SELECT e.ip AS ip, e.country AS country, MAX(e.city) AS city, MAX(e.lat) AS lat, MAX(e.lon) AS lon FROM sec_events e WHERE e.kind = 'login_ok' AND e.at >= ?1 AND e.country != '' AND EXISTS (SELECT 1 FROM sec_events h WHERE h.kind = 'login_ok' AND h.id < e.id) AND NOT EXISTS (SELECT 1 FROM sec_events g WHERE g.kind = 'login_ok' AND g.country = e.country AND g.id < e.id) GROUP BY e.ip, e.country",
    )
    .bind(w30)
    .all();
  for (const row of (r4 && r4.results) || []) {
    await secUpsert(env, {
      kind: "Login admin dari negara baru",
      sev: 3,
      ip: row.ip,
      country: row.country,
      city: row.city,
      lat: row.lat,
      lon: row.lon,
      n: 1,
    });
  }
  if (now - SEC_USERS_AT >= 60) {
    SEC_USERS_AT = now;
    try {
      const n = await secRecentSignups(env, now - 900);
      if (n >= 8)
        await secUpsert(env, {
          kind: "Pendaftaran akun massal (kemungkinan bot)",
          sev: n >= 20 ? 4 : 3,
          ip: "-",
          country: "",
          city: "",
          lat: null,
          lon: null,
          n,
        });
    } catch (e) {}
  }
  if (now - SEC_PRUNE_AT > 3600) {
    SEC_PRUNE_AT = now;
    await db
      .prepare("DELETE FROM sec_events WHERE at < ?1")
      .bind(now - 90 * 86400)
      .run();
    await db
      .prepare("DELETE FROM sec_incidents WHERE last_at < ?1")
      .bind(now - 180 * 86400)
      .run();
    await db
      .prepare("DELETE FROM sec_block WHERE until < ?1")
      .bind(now - 86400)
      .run();
  }
}
async function secRecentSignups(env, since) {
  const get = async (page) => {
    const r = await sbFetch(env, "/auth/v1/admin/users?page=" + page + "&per_page=200");
    if (!r.ok) return { users: [], total: 0 };
    const j = await r.json();
    const th = parseInt(r.headers.get("x-total-count") || "", 10);
    return { users: (j && j.users) || [], total: isFinite(th) ? th : 0 };
  };
  const a = await get(1);
  let list = a.users;
  if (a.total > 200) {
    const last = await get(Math.ceil(a.total / 200));
    list = list.concat(last.users);
  }
  return list.filter((u) => {
    const t = Date.parse(u.created_at);
    return t && t / 1000 >= since;
  }).length;
}
function secIpOk(ip) {
  return (
    typeof ip === "string" &&
    ip.length <= 45 &&
    (/^[0-9]{1,3}(\.[0-9]{1,3}){3}$/.test(ip) || /^[0-9a-f:]{2,45}$/i.test(ip))
  );
}

const SEC81_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  const db = secDb(env);
  const ip = request.headers.get("CF-Connecting-IP") || "x";
  if (db && p.indexOf("/api/") === 0) {
    try {
      if (await secBlocked(env, ip)) return send({ error: "Akses dari alamat ini diblokir." }, 403);
    } catch (e) {}
  }
  if (db && p === "/api/login" && request.method === "POST") {
    let email = "";
    try {
      const b = await request.clone().json();
      email = String(b.email || "")
        .trim()
        .toLowerCase()
        .slice(0, 120);
    } catch (e) {}
    const res = await SEC81_API0(request, env, url);
    try {
      const kind =
        res.status === 200
          ? "login_ok"
          : res.status === 429
            ? "login_banjir"
            : res.status === 401
              ? "login_gagal"
              : null;
      if (kind) {
        await secLog(env, request, kind, email, null);
        await secScan(env, true);
      }
    } catch (e) {}
    return res;
  }
  if (p === "/api/sec/status" || p === "/api/sec/aksi") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    if (request.method !== "GET") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("sec:" + ip, 200, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
    const a = await authenticate(request, env);
    if (!a) {
      try {
        await secLog(env, request, "api_ditolak", "", p.slice(0, 60));
      } catch (e) {}
      return send({ error: "Belum masuk" }, 401);
    }
    const out = (d, st = 200) => send(d, st, a.set);
    if (!db) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    try {
      await secInit(db);
      return p === "/api/sec/status"
        ? await secStatus(env, out)
        : await secAksi(request, env, out, ip, a.email);
    } catch (e) {
      return out({ error: "Gagal memuat data keamanan" }, 500);
    }
  }
  const res = await SEC81_API0(request, env, url);
  if (db && (res.status === 401 || res.status === 403) && p.indexOf("/api/") === 0 && p !== "/api/login") {
    try {
      await secLog(env, request, "api_ditolak", "", p.slice(0, 60));
    } catch (e) {}
  }
  return res;
};

async function secStatus(env, out) {
  const db = env.DB;
  await secScan(env, false);
  const now = secNow();
  const rows = async (sql, ...args) => {
    const st = db.prepare(sql);
    const r = await (args.length ? st.bind(...args) : st).all();
    return (r && r.results) || [];
  };
  const incidents = await rows(
    "SELECT id, at, last_at, kind, sev, ip, country, city, lat, lon, n, status, ack, note, sim FROM sec_incidents ORDER BY (CASE WHEN status = 'selesai' THEN 1 ELSE 0 END), last_at DESC LIMIT 40",
  );
  const alarmRows = incidents.filter((i) => i.status === "baru" && !i.ack && i.sev >= 3);
  const open = incidents.filter((i) => i.status !== "selesai");
  const since = now - 86400;
  const one = async (sql, ...args) => {
    const r = await rows(sql, ...args);
    return r[0] || {};
  };
  const gagal =
    (
      await one(
        "SELECT COUNT(*) AS c FROM sec_events WHERE at >= ?1 AND kind IN ('login_gagal','login_banjir')",
        since,
      )
    ).c || 0;
  const ok =
    (await one("SELECT COUNT(*) AS c FROM sec_events WHERE at >= ?1 AND kind = 'login_ok'", since)).c || 0;
  const ipu = (await one("SELECT COUNT(DISTINCT ip) AS c FROM sec_events WHERE at >= ?1", since)).c || 0;
  const blokir = await rows(
    "SELECT ip, until, reason, at FROM sec_block WHERE until > ?1 ORDER BY at DESC LIMIT 50",
    now,
  );
  const tl = await rows(
    "SELECT CAST((?1 - at) / 3600 AS INTEGER) AS h, SUM(CASE WHEN kind = 'login_ok' THEN 0 ELSE 1 END) AS bad, COUNT(*) AS n FROM sec_events WHERE at >= ?2 GROUP BY h",
    now,
    since,
  );
  const bars = [];
  for (let i = 23; i >= 0; i--) {
    const f = tl.find((x) => x.h === i);
    bars.push({ bad: f ? f.bad : 0, n: f ? f.n : 0 });
  }
  const geo = await rows(
    "SELECT ROUND(lat, 1) AS lat, ROUND(lon, 1) AS lon, MAX(country) AS country, MAX(city) AS city, COUNT(*) AS n, SUM(CASE WHEN kind = 'login_ok' THEN 0 ELSE 1 END) AS bad FROM sec_events WHERE at >= ?1 AND lat IS NOT NULL GROUP BY ROUND(lat, 1), ROUND(lon, 1) ORDER BY n DESC LIMIT 60",
    since,
  );
  const sim = incidents.filter((i) => i.sim && i.status !== "selesai");
  sim.forEach((i) => {
    if (i.lat != null)
      geo.push({ lat: i.lat, lon: i.lon, country: i.country, city: i.city, n: i.n, bad: i.n, sim: 1 });
  });
  const feed = await rows(
    "SELECT at, kind, ip, country, city, actor FROM sec_events ORDER BY id DESC LIMIT 30",
  );
  const sensors = await rows(
    "SELECT kind, COUNT(*) AS n FROM sec_events WHERE at >= ?1 GROUP BY kind",
    since,
  );
  const lvl = alarmRows.length ? "bahaya" : open.some((i) => i.sev >= 2) ? "waspada" : "aman";
  return out({
    now,
    level: lvl,
    alarm: alarmRows.length > 0,
    alarm_items: alarmRows.map((i) => ({
      id: i.id,
      kind: i.kind,
      sev: i.sev,
      ip: i.ip,
      country: i.country,
      n: i.n,
    })),
    open: open.length,
    gagal,
    ok,
    ip_unik: ipu,
    incidents,
    blokir,
    bars,
    geo,
    feed,
    sensors,
  });
}

async function secAksi(request, env, out, myIp, who) {
  const db = env.DB;
  let b = {};
  try {
    b = await request.json();
  } catch (e) {}
  const a = String(b.aksi || "");
  const id = Number.isInteger(b.id) ? b.id : null;
  const now = secNow();
  if (a === "ack" && id != null)
    await db.prepare("UPDATE sec_incidents SET ack = 1 WHERE id = ?1").bind(id).run();
  else if (a === "ack_semua")
    await db.prepare("UPDATE sec_incidents SET ack = 1 WHERE status = 'baru'").run();
  else if (a === "status" && id != null && ["baru", "ditangani", "selesai"].indexOf(b.status) >= 0)
    await db
      .prepare(
        "UPDATE sec_incidents SET status = ?1, ack = CASE WHEN ?1 = 'baru' THEN ack ELSE 1 END WHERE id = ?2",
      )
      .bind(b.status, id)
      .run();
  else if (a === "catatan" && id != null)
    await db
      .prepare("UPDATE sec_incidents SET note = ?1 WHERE id = ?2")
      .bind(String(b.note || "").slice(0, 500), id)
      .run();
  else if (a === "blokir") {
    const ip = String(b.ip || "").trim();
    if (!secIpOk(ip) || ip === "x") return out({ error: "Alamat IP tidak valid" }, 400);
    if (ip === myIp) return out({ error: "Tidak bisa memblokir alamat IP kamu sendiri" }, 400);
    const jam = [1, 24, 168].indexOf(b.jam) >= 0 ? b.jam : 24;
    await db
      .prepare(
        "INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET until = ?2, reason = ?3, at = ?4",
      )
      .bind(ip, now + jam * 3600, String(b.alasan || "Insiden keamanan").slice(0, 120), now)
      .run();
    SEC_BLK.delete(ip);
    await writeLog(env, who || "admin", "blokir_ip", { note: ip + " " + jam + " jam" });
  } else if (a === "buka_blokir") {
    const ip = String(b.ip || "").trim();
    if (!secIpOk(ip)) return out({ error: "Alamat IP tidak valid" }, 400);
    await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(ip).run();
    SEC_BLK.delete(ip);
  } else if (a === "tes") {
    await db
      .prepare(
        "INSERT INTO sec_incidents (at, last_at, kind, sev, ip, country, city, lat, lon, n, status, ack, note, sim) VALUES (?1,?1,?2,4,'203.0.113.77','XX','Simulasi',50.11,8.68,23,'baru',0,NULL,1)",
      )
      .bind(now, "SIMULASI: Brute force login admin")
      .run();
  } else if (a === "hapus_simulasi") {
    await db.prepare("DELETE FROM sec_incidents WHERE sim = 1").run();
  } else return out({ error: "Aksi tidak dikenal" }, 400);
  return out({ ok: true });
}
