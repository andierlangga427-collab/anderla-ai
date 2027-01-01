// Penghitung jatah harian di D1
let D1_READY = false;

async function d1Init(db) {
  if (D1_READY) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)").run();
  D1_READY = true;
}

function withD1(env) {
  if (!env || !env.DB || typeof env.DB.prepare !== "function" || env.__d1) return env;
  const db = env.DB;
  const kv = env.LIMITS;
  const shim = {
    async get(key) {
      try {
        await d1Init(db);
        const now = Math.floor(Date.now() / 1000);
        const r = await db
          .prepare("SELECT v FROM kv WHERE k = ?1 AND (exp IS NULL OR exp > ?2)")
          .bind(String(key), now)
          .first();
        return r ? r.v : null;
      } catch (e) {
        return kv ? kv.get(key) : null;
      }
    },
    async put(key, val, opts) {
      try {
        await d1Init(db);
        const now = Math.floor(Date.now() / 1000);
        const ttl = opts && opts.expirationTtl ? parseInt(opts.expirationTtl, 10) : 0;
        const exp = ttl > 0 ? now + ttl : null;
        await db
          .prepare(
            "INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = excluded.v, exp = excluded.exp",
          )
          .bind(String(key), String(val), exp)
          .run();
        if (Math.random() < 0.01) {
          await db.prepare("DELETE FROM kv WHERE exp IS NOT NULL AND exp < ?1").bind(now).run();
        }
      } catch (e) {
        if (kv) return kv.put(key, val, opts);
      }
    },
    async delete(key) {
      try {
        await d1Init(db);
        await db.prepare("DELETE FROM kv WHERE k = ?1").bind(String(key)).run();
      } catch (e) {
        if (kv) return kv.delete(key);
      }
    },
  };
  return Object.assign(Object.create(env), { LIMITS: shim, __d1: true });
}
