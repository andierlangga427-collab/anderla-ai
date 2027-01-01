// Inti: konfigurasi, pembantu, dan rute dasar
// Anderla Admin - Cloudflare Worker (terpisah dari web utama)
// Login: email + kata sandi akun admin di Supabase. Hanya email di ADMIN_EMAILS yang boleh masuk.
// Rahasia: SUPABASE_SERVICE_KEY (Secret) hanya dipakai di server ini, tidak pernah dikirim ke browser.

const DEFAULT_URL = "https://PROJECT-ID.supabase.co";
const DEFAULT_ANON = "sb_publishable_ISI_PUNYAMU";

function cfg(env) {
  return {
    url: String(env.SUPABASE_URL || DEFAULT_URL).replace(/\/+$/, ""),
    anon: env.SUPABASE_ANON_KEY || DEFAULT_ANON,
    key: env.SUPABASE_SERVICE_KEY || "",
    admins: String(env.ADMIN_EMAILS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  };
}

// ---------- pembatas kecepatan (per isolate, perkiraan) ----------
const HITS = new Map();
function hit(key, max, ms) {
  const now = Date.now();
  const arr = (HITS.get(key) || []).filter((t) => now - t < ms);
  const ok = arr.length < max;
  if (ok) arr.push(now);
  HITS.set(key, arr);
  if (HITS.size > 3000) {
    for (const [k, v] of HITS) if (!v.length || now - v[v.length - 1] > ms * 2) HITS.delete(k);
  }
  return ok;
}

// ---------- util ----------
function parseCookies(request) {
  const out = {};
  String(request.headers.get("Cookie") || "")
    .split(";")
    .forEach((p) => {
      const i = p.indexOf("=");
      if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
    });
  return out;
}

function cookie(name, value, maxAge) {
  return (
    name +
    "=" +
    encodeURIComponent(value) +
    "; Max-Age=" +
    maxAge +
    "; Path=/; HttpOnly; Secure; SameSite=Strict"
  );
}

const SEC = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function send(data, status = 200, cookies = []) {
  const h = new Headers({ "Content-Type": "application/json", ...SEC });
  cookies.forEach((c) => h.append("Set-Cookie", c));
  return new Response(JSON.stringify(data), { status, headers: h });
}

function sbHeaders(c, extra = {}) {
  const bearer = String(c.key).startsWith("eyJ") ? { Authorization: "Bearer " + c.key } : {};
  return { apikey: c.key, ...extra, ...bearer };
}

async function sbFetch(env, path, opts = {}) {
  const c = cfg(env);
  const headers = sbHeaders(c, { "Content-Type": "application/json", ...(opts.headers || {}) });
  const res = await fetch(c.url + path, { ...opts, headers });
  return res;
}

async function sbJson(env, path, opts) {
  const res = await sbFetch(env, path, opts);
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = text;
  }
  return { ok: res.ok, status: res.status, data, headers: res.headers };
}

function why(r) {
  const m =
    r && r.data && (r.data.message || r.data.msg || r.data.error_description || r.data.error || r.data.hint);
  return " (" + (r ? r.status : "?") + (m ? ": " + String(m).slice(0, 140) : "") + ")";
}

// ---------- autentikasi ----------
async function authUser(env, token) {
  const c = cfg(env);
  try {
    const res = await fetch(c.url + "/auth/v1/user", {
      headers: { apikey: c.anon, Authorization: "Bearer " + token },
    });
    if (!res.ok) return null;
    const u = await res.json();
    return u && u.email ? String(u.email).toLowerCase() : null;
  } catch (e) {
    return null;
  }
}

async function authenticate(request, env) {
  const c = cfg(env);
  const ck = parseCookies(request);
  let email = ck.adm_at ? await authUser(env, ck.adm_at) : null;
  let set = [];
  if (!email && ck.adm_rt) {
    try {
      const res = await fetch(c.url + "/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: { apikey: c.anon, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: ck.adm_rt }),
      });
      if (res.ok) {
        const d = await res.json();
        email = d.user && d.user.email ? String(d.user.email).toLowerCase() : null;
        if (email) set = [cookie("adm_at", d.access_token, 3300), cookie("adm_rt", d.refresh_token, 604800)];
      }
    } catch (e) {}
  }
  if (!email || !c.admins.includes(email)) return null;
  return { email, set };
}

async function writeLog(env, actor, action, detail) {
  try {
    await sbFetch(env, "/rest/v1/admin_logs", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ actor, action, detail: detail || null }),
    });
  } catch (e) {}
}

async function doLogin(request, env) {
  const c = cfg(env);
  if (!c.key || !c.admins.length) return send({ error: "Server admin belum dikonfigurasi" }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return send({ error: "Permintaan tidak valid" }, 400);
  }
  const email = String(b.email || "")
    .trim()
    .toLowerCase();
  const password = String(b.password || "");
  const bad = () => send({ error: "Email atau kata sandi salah" }, 401);
  if (!email || !password || password.length > 200) return bad();
  if (!c.admins.includes(email)) return bad();
  let res;
  try {
    res = await fetch(c.url + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { apikey: c.anon, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch (e) {
    return send({ error: "Tidak bisa terhubung ke server. Coba lagi." }, 502);
  }
  if (!res.ok) {
    await writeLog(env, email, "login_gagal", null);
    return bad();
  }
  const d = await res.json();
  const got = d.user && d.user.email ? String(d.user.email).toLowerCase() : "";
  if (got !== email) return bad();
  await writeLog(env, email, "login", null);
  return send({ ok: true, email }, 200, [
    cookie("adm_at", d.access_token, 3300),
    cookie("adm_rt", d.refresh_token, 604800),
  ]);
}

// ---------- data ----------
function witaStart(kind) {
  const w = new Date(Date.now() + 8 * 3600 * 1000);
  const y = w.getUTCFullYear(),
    m = w.getUTCMonth(),
    d = w.getUTCDate();
  const t = kind === "month" ? Date.UTC(y, m, 1) : Date.UTC(y, m, d);
  return new Date(t - 8 * 3600 * 1000).toISOString();
}

async function summary(env) {
  const now = new Date().toISOString();
  const [pend, paidM, subs, users] = await Promise.all([
    sbJson(env, "/rest/v1/orders?select=id,created_at&status=eq.pending&order=created_at.asc&limit=1000"),
    sbJson(
      env,
      "/rest/v1/orders?select=amount,decided_at&status=eq.paid&decided_at=gte." +
        encodeURIComponent(witaStart("month")) +
        "&limit=5000",
    ),
    sbJson(
      env,
      "/rest/v1/subscriptions?select=plan&expires_at=gt." + encodeURIComponent(now) + "&limit=5000",
    ),
    sbJson(env, "/auth/v1/admin/users?page=1&per_page=1"),
  ]);
  const dayStart = witaStart("day");
  let revM = 0,
    revD = 0,
    cntM = 0;
  (Array.isArray(paidM.data) ? paidM.data : []).forEach((o) => {
    revM += o.amount || 0;
    cntM++;
    if (o.decided_at && o.decided_at >= dayStart) revD += o.amount || 0;
  });
  const act = { go: 0, plus: 0 };
  (Array.isArray(subs.data) ? subs.data : []).forEach((s) => {
    if (act[s.plan] != null) act[s.plan]++;
  });
  const pl = Array.isArray(pend.data) ? pend.data : [];
  let total = null;
  const th = users.headers && users.headers.get("x-total-count");
  if (th && !isNaN(parseInt(th, 10))) total = parseInt(th, 10);
  else if (users.data && typeof users.data.total === "number") total = users.data.total;
  return {
    pending: pl.length,
    oldestPending: pl[0] ? pl[0].created_at : null,
    revenueMonth: revM,
    revenueToday: revD,
    paidMonth: cntM,
    active: act,
    users: total,
    ok: pend.ok && paidM.ok && subs.ok,
  };
}

async function orders(env, status, q) {
  let path = "/rest/v1/orders?select=*&order=created_at.desc&limit=100";
  if (["pending", "paid", "rejected"].includes(status)) path += "&status=eq." + status;
  const s = String(q || "")
    .replace(/[^a-zA-Z0-9@._+-]/g, "")
    .slice(0, 60);
  if (s) path += "&email=ilike." + encodeURIComponent("*" + s + "*");
  const r = await sbJson(env, path);
  if (!r.ok) return { error: "Gagal membaca pesanan" + why(r) };
  const c = cfg(env);
  const rows = Array.isArray(r.data) ? r.data : [];
  await Promise.all(
    rows.map(async (o) => {
      o.proof_url = null;
      if (!o.proof_path) return;
      try {
        const sr = await sbJson(
          env,
          "/storage/v1/object/sign/proofs/" + o.proof_path.split("/").map(encodeURIComponent).join("/"),
          {
            method: "POST",
            body: JSON.stringify({ expiresIn: 600 }),
          },
        );
        const u = sr.ok && sr.data && (sr.data.signedURL || sr.data.signedUrl);
        if (u) o.proof_url = c.url + "/storage/v1" + (String(u).startsWith("/") ? "" : "/") + u;
      } catch (e) {}
    }),
  );
  return { orders: rows };
}

async function decide(env, who, body, kind, set) {
  const id = String(body.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return send({ error: "ID pesanan tidak valid" }, 400, set);
  let r;
  if (kind === "approve") {
    r = await sbJson(env, "/rest/v1/rpc/approve_order", {
      method: "POST",
      body: JSON.stringify({ p_order: id, p_actor: who }),
    });
  } else {
    const note = String(body.note || "").slice(0, 200) || null;
    r = await sbJson(env, "/rest/v1/rpc/reject_order", {
      method: "POST",
      body: JSON.stringify({ p_order: id, p_note: note, p_actor: who }),
    });
  }
  if (!r.ok) {
    const msg = r.data && r.data.message ? String(r.data.message) : "Gagal memproses";
    return send({ error: msg }, 400, set);
  }
  return send({ ok: true, order: r.data }, 200, set);
}

async function logs(env) {
  const r = await sbJson(env, "/rest/v1/admin_logs?select=*&order=created_at.desc&limit=100");
  if (!r.ok) return { error: "Gagal membaca catatan" + why(r) };
  return { logs: r.data || [] };
}

// ---------- statistik & pengguna ----------
function dayKey(ms) {
  return new Date(ms + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

let USERS_ERR = "";
async function allUsers(env) {
  USERS_ERR = "";
  const out = [];
  for (let page = 1; page <= 5; page++) {
    const r = await sbJson(env, "/auth/v1/admin/users?page=" + page + "&per_page=1000");
    if (!r.ok) {
      if (page === 1) {
        USERS_ERR = why(r);
        return null;
      }
      return out;
    }
    const list = r.data && Array.isArray(r.data.users) ? r.data.users : [];
    list.forEach((u) => out.push(u));
    if (list.length < 1000) break;
  }
  return out;
}

async function stats(env) {
  const DAYS = 30;
  const now = Date.now();
  const since60 = new Date(now - 60 * 86400000).toISOString();
  const since30 = new Date(now - 30 * 86400000).toISOString();
  const [paid, all, subs, users] = await Promise.all([
    sbJson(
      env,
      "/rest/v1/orders?select=amount,plan,decided_at&status=eq.paid&decided_at=gte." +
        encodeURIComponent(since60) +
        "&limit=5000",
    ),
    sbJson(
      env,
      "/rest/v1/orders?select=status,created_at&created_at=gte." +
        encodeURIComponent(since30) +
        "&limit=5000",
    ),
    sbJson(
      env,
      "/rest/v1/subscriptions?select=plan,expires_at&expires_at=gt." +
        encodeURIComponent(new Date(now).toISOString()) +
        "&limit=5000",
    ),
    allUsers(env),
  ]);
  const keys = [];
  for (let i = DAYS - 1; i >= 0; i--) keys.push(dayKey(now - i * 86400000));
  const idx = {};
  keys.forEach((k, i) => (idx[k] = i));
  const rev = keys.map(() => 0),
    cnt = keys.map(() => 0),
    sign = keys.map(() => 0),
    ord = keys.map(() => 0);
  let revNow = 0,
    revPrev = 0,
    byPlan = { go: 0, plus: 0 };
  (Array.isArray(paid.data) ? paid.data : []).forEach((o) => {
    const t = new Date(o.decided_at).getTime();
    if (isNaN(t)) return;
    if (now - t < DAYS * 86400000) {
      revNow += o.amount || 0;
      if (byPlan[o.plan] != null) byPlan[o.plan] += o.amount || 0;
      const i = idx[dayKey(t)];
      if (i != null) {
        rev[i] += o.amount || 0;
        cnt[i]++;
      }
    } else revPrev += o.amount || 0;
  });
  const st = { pending: 0, paid: 0, rejected: 0 };
  (Array.isArray(all.data) ? all.data : []).forEach((o) => {
    if (st[o.status] != null) st[o.status]++;
    const i = idx[dayKey(new Date(o.created_at).getTime())];
    if (i != null) ord[i]++;
  });
  let new7 = 0;
  (users || []).forEach((u) => {
    const t = new Date(u.created_at).getTime();
    if (isNaN(t)) return;
    if (now - t < 7 * 86400000) new7++;
    const i = idx[dayKey(t)];
    if (i != null) sign[i]++;
  });
  const act = { go: 0, plus: 0 };
  let soon = 0;
  (Array.isArray(subs.data) ? subs.data : []).forEach((s) => {
    if (act[s.plan] != null) act[s.plan]++;
    if (new Date(s.expires_at).getTime() - now < 7 * 86400000) soon++;
  });
  const total = users ? users.length : null;
  const payers = act.go + act.plus;
  return {
    days: keys,
    revenue: rev,
    payments: cnt,
    signups: sign,
    orders: ord,
    revenue30: revNow,
    revenuePrev30: revPrev,
    revenueByPlan: byPlan,
    orderStatus30: st,
    active: act,
    expiringSoon: soon,
    users: total,
    newUsers7: new7,
    conversion: total ? Math.round((payers / total) * 1000) / 10 : null,
    ok: paid.ok && all.ok && subs.ok && users !== null,
  };
}

async function usersList(env, q) {
  const [list, subs] = await Promise.all([
    allUsers(env),
    sbJson(env, "/rest/v1/subscriptions?select=user_id,plan,expires_at&limit=5000"),
  ]);
  if (!list) return { error: "Gagal membaca pengguna" + USERS_ERR };
  const m = {};
  (Array.isArray(subs.data) ? subs.data : []).forEach((s) => (m[s.user_id] = s));
  const s = String(q || "")
    .toLowerCase()
    .replace(/[^a-z0-9@._+-]/g, "")
    .slice(0, 60);
  const now = Date.now();
  let rows = list.map((u) => {
    const sb = m[u.id];
    const act = sb && sb.expires_at && new Date(sb.expires_at).getTime() > now;
    return {
      id: u.id,
      email: u.email || "",
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at || null,
      plan: act ? sb.plan : "free",
      expires_at: act ? sb.expires_at : null,
    };
  });
  if (s) rows = rows.filter((u) => u.email.toLowerCase().includes(s));
  rows.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  return { total: rows.length, users: rows.slice(0, 100) };
}

async function grantPlan(env, who, body, set) {
  const id = String(body.user_id || "");
  const plan = String(body.plan || "");
  const days = parseInt(body.days, 10);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return send({ error: "ID pengguna tidak valid" }, 400, set);
  if (plan !== "go" && plan !== "plus") return send({ error: "Paket tidak valid" }, 400, set);
  if (!(days >= 1 && days <= 365)) return send({ error: "Jumlah hari harus 1 sampai 365" }, 400, set);
  const cur = await sbJson(env, "/rest/v1/subscriptions?select=plan,expires_at&user_id=eq." + id);
  let base = Date.now();
  const s = Array.isArray(cur.data) ? cur.data[0] : null;
  if (s && s.plan === plan && s.expires_at && new Date(s.expires_at).getTime() > base)
    base = new Date(s.expires_at).getTime();
  const exp = new Date(base + days * 86400000).toISOString();
  const r = await sbJson(env, "/rest/v1/subscriptions?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: id, plan, expires_at: exp, updated_at: new Date().toISOString() }),
  });
  if (!r.ok) return send({ error: "Gagal memberi paket" + why(r) }, 502, set);
  await writeLog(env, who, "grant_plan", {
    user_id: id,
    plan,
    days,
    email: String(body.email || "").slice(0, 120),
  });
  return send({ ok: true, expires_at: exp }, 200, set);
}

async function revokePlan(env, who, body, set) {
  const id = String(body.user_id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return send({ error: "ID pengguna tidak valid" }, 400, set);
  const r = await sbJson(env, "/rest/v1/subscriptions?user_id=eq." + id, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ expires_at: new Date().toISOString(), updated_at: new Date().toISOString() }),
  });
  if (!r.ok) return send({ error: "Gagal mencabut paket" + why(r) }, 502, set);
  await writeLog(env, who, "revoke_plan", { user_id: id, email: String(body.email || "").slice(0, 120) });
  return send({ ok: true }, 200, set);
}

// ---------- peluncuran ----------
const LAUNCH_DEFAULT_LEGAL =
  "Anderla AI adalah layanan asisten kecerdasan buatan. Dengan memakai layanan ini kamu menyetujui Syarat Layanan dan Kebijakan Privasi. Jawaban AI bisa keliru, periksa kembali hal penting. Seluruh hak cipta Anderla AI dimiliki pengelola.";

async function launchGet(env) {
  const r = await sbJson(env, "/rest/v1/launch?select=enabled,launch_at,founder,legal&id=eq.1&limit=1");
  if (!r.ok) return { error: "Gagal membaca pengaturan peluncuran" + why(r) };
  const row = Array.isArray(r.data) && r.data[0] ? r.data[0] : {};
  return {
    enabled: !!row.enabled,
    launch_at: row.launch_at || null,
    founder: row.founder || "Andi Erlangga",
    legal: row.legal || LAUNCH_DEFAULT_LEGAL,
    now: new Date().toISOString(),
  };
}

async function launchSave(env, who, body, set) {
  const now = Date.now();
  let at = null;
  if (body.test_seconds != null) {
    const s = parseInt(body.test_seconds, 10);
    if (!(s >= 15 && s <= 600)) return send({ error: "Uji coba harus 15 sampai 600 detik" }, 400, set);
    at = new Date(now + s * 1000).toISOString();
  } else if (body.launch_at) {
    const t = Date.parse(String(body.launch_at));
    if (isNaN(t)) return send({ error: "Waktu peluncuran tidak valid" }, 400, set);
    if (t < now - 86400000 || t > now + 400 * 86400000)
      return send({ error: "Waktu peluncuran di luar rentang yang wajar" }, 400, set);
    at = new Date(t).toISOString();
  }
  const enabled = !!body.enabled;
  if (enabled && !at) return send({ error: "Isi waktu peluncuran dulu sebelum mengunci web" }, 400, set);
  const founder =
    String(body.founder || "Andi Erlangga")
      .trim()
      .slice(0, 60) || "Andi Erlangga";
  const legal =
    String(body.legal || "")
      .trim()
      .slice(0, 1500) || LAUNCH_DEFAULT_LEGAL;
  const r = await sbJson(env, "/rest/v1/launch?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      id: 1,
      enabled,
      launch_at: at,
      founder,
      legal,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!r.ok) return send({ error: "Gagal menyimpan peluncuran" + why(r) }, 502, set);
  await writeLog(env, who, "update_launch", { enabled, launch_at: at, test: body.test_seconds != null });
  return send({ ok: true, launch_at: at, enabled }, 200, set);
}

// ---------- Member Pengembangan: tinjauan kiriman, penarikan, anggota ----------
const PCA_HOST = "https://INDEX-HOST.pinecone.io";
const PCA_VER = "2026-07";

function pcaBase(env) {
  const h = String(env.PINECONE_HOST || PCA_HOST).replace(/\/+$/, "");
  return (
    (/^https?:/.test(h) ? h : "https://" + h) +
    "/namespaces/" +
    encodeURIComponent(env.CACHE_NS || "anderla-v1")
  );
}

async function pcaId(q) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(q.toLowerCase()));
  return Array.from(new Uint8Array(buf))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Simpan jawaban yang disetujui ke Pinecone (indeks yang sama dengan cache web utama)
async function pcaUpsert(env, q, answer) {
  if (!env.PINECONE_API_KEY) return { ok: false, why: "PINECONE_API_KEY belum diisi di worker admin" };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const qn = String(q).replace(/\s+/g, " ").trim();
    const rec = {
      _id: await pcaId(qn),
      chunk_text: qn,
      answer: String(answer),
      provider: "member",
      createdAt: Date.now(),
    };
    const res = await fetch(pcaBase(env) + "/documents/upsert", {
      method: "POST",
      signal: ctl.signal,
      headers: {
        "Api-Key": env.PINECONE_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Pinecone-Api-Version": PCA_VER,
      },
      body: JSON.stringify({ documents: [rec] }),
    });
    if (!res.ok) return { ok: false, why: "Pinecone menolak (" + res.status + ")" };
    return { ok: true };
  } catch (e) {
    return { ok: false, why: "Pinecone tidak bisa dihubungi" };
  } finally {
    clearTimeout(timer);
  }
}

const UUID_RE = /^[0-9a-f-]{36}$/i;

async function memberMap(env, ids) {
  const uniq = Array.from(new Set(ids.filter((x) => UUID_RE.test(String(x)))));
  const map = {};
  if (!uniq.length) return map;
  const r = await sbJson(
    env,
    "/rest/v1/members?select=user_id,full_name,phone,pay_method,pay_bank,pay_account,strikes,banned,suspended_until&user_id=in.(" +
      uniq.join(",") +
      ")",
  );
  (Array.isArray(r.data) ? r.data : []).forEach((m) => {
    map[m.user_id] = m;
  });
  return map;
}

async function subsList(env, status) {
  let path =
    "/rest/v1/submissions?select=id,user_id,question,answer,source,reward,status,note,reviewed_at,reviewed_by,in_pinecone,created_at&limit=100";
  if (["pending", "approved", "rejected"].includes(status)) path += "&status=eq." + status;
  path += status === "pending" ? "&order=created_at.asc" : "&order=created_at.desc";
  const r = await sbJson(env, path);
  if (!r.ok) return { error: "Gagal membaca kiriman" + why(r) };
  const rows = Array.isArray(r.data) ? r.data : [];
  const mm = await memberMap(
    env,
    rows.map((x) => x.user_id),
  );
  rows.forEach((x) => {
    const m = mm[x.user_id];
    x.member = m ? { name: m.full_name, strikes: m.strikes, banned: m.banned } : null;
  });
  return { subs: rows };
}

async function subDecide(env, who, body, set) {
  const id = String(body.id || "");
  if (!UUID_RE.test(id)) return send({ error: "ID tidak valid" }, 400, set);
  const kind = body.action === "approve" ? "approve" : body.action === "reject" ? "reject" : "";
  if (!kind) return send({ error: "Aksi tidak dikenal" }, 400, set);
  const g = await sbJson(
    env,
    "/rest/v1/submissions?select=id,question,answer,status&id=eq." + id + "&limit=1",
  );
  const row = Array.isArray(g.data) ? g.data[0] : null;
  if (!g.ok || !row) return send({ error: "Kiriman tidak ditemukan" }, 404, set);
  if (row.status !== "pending") return send({ error: "Kiriman ini sudah diproses" }, 409, set);
  let inPc = false;
  if (kind === "approve") {
    const pc = await pcaUpsert(env, row.question, row.answer);
    if (!pc.ok) return send({ error: "Belum disetujui: " + pc.why }, 502, set);
    inPc = true;
  }
  const upd = {
    status: kind === "approve" ? "approved" : "rejected",
    reviewed_at: new Date().toISOString(),
    reviewed_by: who,
    note: String(body.note || "").slice(0, 200) || null,
    in_pinecone: inPc,
  };
  const r = await sbJson(env, "/rest/v1/submissions?id=eq." + id + "&status=eq.pending", {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(upd),
  });
  if (!r.ok) return send({ error: "Gagal menyimpan keputusan" + why(r) }, 502, set);
  if (!Array.isArray(r.data) || !r.data.length)
    return send({ error: "Kiriman ini sudah diproses" }, 409, set);
  await writeLog(env, who, kind === "approve" ? "member_approve" : "member_reject", { id });
  return send({ ok: true }, 200, set);
}

async function wdList(env, status) {
  let path = "/rest/v1/withdrawals?select=*&order=created_at.desc&limit=100";
  if (["pending", "paid", "rejected"].includes(status)) path += "&status=eq." + status;
  const r = await sbJson(env, path);
  if (!r.ok) return { error: "Gagal membaca penarikan" + why(r) };
  const rows = Array.isArray(r.data) ? r.data : [];
  const mm = await memberMap(
    env,
    rows.map((x) => x.user_id),
  );
  rows.forEach((x) => {
    const m = mm[x.user_id];
    x.phone = m ? m.phone : null;
  });
  return { wds: rows };
}

async function wdDecide(env, who, body, set) {
  const id = String(body.id || "");
  if (!UUID_RE.test(id)) return send({ error: "ID tidak valid" }, 400, set);
  const st = body.action === "paid" ? "paid" : body.action === "reject" ? "rejected" : "";
  if (!st) return send({ error: "Aksi tidak dikenal" }, 400, set);
  const r = await sbJson(env, "/rest/v1/withdrawals?id=eq." + id + "&status=eq.pending", {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      status: st,
      decided_at: new Date().toISOString(),
      decided_by: who,
      note: String(body.note || "").slice(0, 200) || null,
    }),
  });
  if (!r.ok) return send({ error: "Gagal menyimpan" + why(r) }, 502, set);
  if (!Array.isArray(r.data) || !r.data.length)
    return send({ error: "Penarikan ini sudah diproses" }, 409, set);
  await writeLog(env, who, st === "paid" ? "member_wd_paid" : "member_wd_reject", {
    id,
    amount: r.data[0].amount,
  });
  return send({ ok: true }, 200, set);
}

async function memList(env, q) {
  let path =
    "/rest/v1/members?select=user_id,full_name,phone,pay_method,pay_bank,pay_account,job,city,strikes,banned,suspended_until,created_at&order=created_at.desc&limit=100";
  const s = String(q || "")
    .replace(/[^a-zA-Z0-9 ._-]/g, "")
    .trim()
    .slice(0, 40);
  if (s) path += "&full_name=ilike." + encodeURIComponent("*" + s + "*");
  const r = await sbJson(env, path);
  if (!r.ok) return { error: "Gagal membaca anggota" + why(r) };
  return { members: Array.isArray(r.data) ? r.data : [] };
}

async function memAct(env, who, body, set) {
  const id = String(body.user_id || "");
  if (!UUID_RE.test(id)) return send({ error: "ID tidak valid" }, 400, set);
  let patch = null;
  if (body.action === "ban") patch = { banned: true };
  else if (body.action === "unban") patch = { banned: false, strikes: 0, suspended_until: null };
  else if (body.action === "unsuspend") patch = { strikes: 0, suspended_until: null };
  if (!patch) return send({ error: "Aksi tidak dikenal" }, 400, set);
  const r = await sbJson(env, "/rest/v1/members?user_id=eq." + id, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(patch),
  });
  if (!r.ok) return send({ error: "Gagal menyimpan" + why(r) }, 502, set);
  await writeLog(env, who, "member_" + body.action, { user_id: id });
  return send({ ok: true }, 200, set);
}

// ---------- rute ----------
async function api(request, env, url) {
  const p = url.pathname;
  const ip = request.headers.get("CF-Connecting-IP") || "x";

  if (request.method !== "GET") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
  }

  if (p === "/api/login" && request.method === "POST") {
    if (!hit("login:" + ip, 5, 60000))
      return send({ error: "Terlalu banyak percobaan. Tunggu satu menit." }, 429);
    return doLogin(request, env);
  }

  if (p === "/api/logout" && request.method === "POST") {
    return send({ ok: true }, 200, [cookie("adm_at", "", 0), cookie("adm_rt", "", 0)]);
  }

  if (!hit("api:" + ip, 120, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
  if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
  const a = await authenticate(request, env);
  if (!a) return send({ error: "Belum masuk" }, 401);
  const out = (d, s = 200) => send(d, s, a.set);

  if (p === "/api/me") return out({ email: a.email });
  if (p === "/api/summary") return out(await summary(env));
  if (p === "/api/orders") {
    const r = await orders(env, url.searchParams.get("status"), url.searchParams.get("q"));
    return out(r, r.error ? 502 : 200);
  }
  if (p === "/api/orders/approve" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return decide(env, a.email, b, "approve", a.set);
  }
  if (p === "/api/orders/reject" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return decide(env, a.email, b, "reject", a.set);
  }
  if (p === "/api/logs") {
    const r = await logs(env);
    return out(r, r.error ? 502 : 200);
  }
  if (p === "/api/stats") return out(await stats(env));
  if (p === "/api/users") {
    const r = await usersList(env, url.searchParams.get("q"));
    return out(r, r.error ? 502 : 200);
  }
  if (p === "/api/users/grant" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return grantPlan(env, a.email, b, a.set);
  }
  if (p === "/api/launch" && request.method === "GET") {
    const r = await launchGet(env);
    return out(r, r.error ? 502 : 200);
  }
  if (p === "/api/launch" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return launchSave(env, a.email, b, a.set);
  }
  if (p === "/api/users/revoke" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return revokePlan(env, a.email, b, a.set);
  }
  if (p === "/api/subs" && request.method === "GET") {
    const r = await subsList(env, url.searchParams.get("status"));
    return out(r, r.error ? 502 : 200);
  }
  if (p === "/api/subs/decide" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return subDecide(env, a.email, b, a.set);
  }
  if (p === "/api/wd" && request.method === "GET") {
    const r = await wdList(env, url.searchParams.get("status"));
    return out(r, r.error ? 502 : 200);
  }
  if (p === "/api/wd/decide" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return wdDecide(env, a.email, b, a.set);
  }
  if (p === "/api/members" && request.method === "GET") {
    const r = await memList(env, url.searchParams.get("q"));
    return out(r, r.error ? 502 : 200);
  }
  if (p === "/api/members/act" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    return memAct(env, a.email, b, a.set);
  }
  return send({ error: "Tidak ditemukan" }, 404);
}

function nonce() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode.apply(null, b)).replace(/[^a-zA-Z0-9]/g, "");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env, url);
      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
        const n = nonce();
        const c = cfg(env);
        const csp =
          "default-src 'none'; script-src 'nonce-" +
          n +
          "'; style-src 'unsafe-inline'; img-src 'self' data: blob: " +
          c.url +
          "; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
        const h = new Headers({
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy": csp,
          ...SEC,
        });
        return new Response(injectAddons(PAGE).split("__NONCE__").join(n), { headers: h });
      }
      return new Response("Tidak ditemukan", { status: 404, headers: SEC });
    } catch (e) {
      return send({ error: "Terjadi kesalahan di server" }, 500);
    }
  },
};

const PAGE = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#0a0f1e">
<title>Anderla Admin</title>
<style>
:root{--bg:#0a0f1e;--side:#0d1326;--fg:#eef2ff;--mut:#98a2c3;--line:rgba(255,255,255,.1);--card:#121a33;--card2:#18224194;--ac:#6ea2ff;--ac2:#8f7bff;--ok:#4cd08a;--warn:#f0b429;--bad:#ff7b7b}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;min-height:100%;background:var(--bg);color:var(--fg);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
button,input,select{font:inherit;color:inherit}
.hide{display:none!important}
.logo{width:36px;height:36px;flex:none}
#login{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.lc{width:min(100%,400px);padding:28px 22px;border-radius:24px;background:var(--card);border:1px solid var(--line)}
.lc .logo{width:60px;height:60px;display:block;margin:0 auto 12px}
.lc h1{margin:0 0 4px;text-align:center;font-size:24px}
.lc p{margin:0 0 20px;text-align:center;color:var(--mut);font-size:14px}
.fld{display:block;margin-bottom:12px}
.fld span{display:block;font-size:12.5px;color:var(--mut);margin:0 0 5px 4px}
.fld input,.fld select{width:100%;height:48px;padding:0 14px;border-radius:14px;border:1px solid var(--line);background:#0d1428;outline:none;font-size:16px}
.fld input:focus,.fld select:focus,.srch:focus{border-color:var(--ac);box-shadow:0 0 0 3px rgba(110,162,255,.18)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:46px;padding:0 18px;border-radius:14px;border:0;background:linear-gradient(135deg,var(--ac),var(--ac2));color:#06102b;font-weight:700;font-size:15px;cursor:pointer;transition:transform .12s,opacity .2s}
.btn:active{transform:scale(.97)}.btn:disabled{opacity:.55}
.btn.full{width:100%}
.btn.ghost{background:#1b2547;color:var(--fg);border:1px solid var(--line);font-weight:600}
.btn.ok{background:linear-gradient(135deg,#4cd08a,#2fb870)}
.btn.bad{background:rgba(255,123,123,.12);color:var(--bad);border:1px solid rgba(255,123,123,.45)}
.btn.sm{height:40px;padding:0 14px;font-size:14px;border-radius:12px}
.err{min-height:20px;margin:10px 0 0;text-align:center;color:var(--bad);font-size:13.5px}

#app{display:flex;min-height:100vh}
.side{display:none;width:232px;flex:none;position:sticky;top:0;height:100vh;padding:18px 12px;background:var(--side);border-right:1px solid var(--line);flex-direction:column;gap:4px}
.brand{display:flex;align-items:center;gap:10px;padding:4px 8px 16px}
.brand b{font-size:17px;display:block}.brand small{color:var(--mut);font-size:12px}
.nv{display:flex;align-items:center;gap:12px;height:44px;padding:0 12px;border-radius:12px;border:0;background:transparent;color:var(--mut);font-size:14.5px;cursor:pointer;text-align:left;width:100%;position:relative}
.nv svg,.tb svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}
.nv:hover{background:#141c38;color:var(--fg)}
.nv.on{background:#1a2447;color:var(--fg)}.nv.on svg{stroke:var(--ac)}
.bd{min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:var(--bad);color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center}
.nv .bd{margin-left:auto}
.side .sp{flex:1}
.who{padding:10px 12px;color:var(--mut);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mainc{flex:1;min-width:0}
.top{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 14px 10px;background:rgba(10,15,30,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.top h1{margin:0;font-size:18px}
.top small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
.top .sp{flex:1}
.ib{width:42px;height:42px;border-radius:12px;border:1px solid var(--line);background:var(--card);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ib.spin svg{animation:sp .8s linear infinite}
@keyframes sp{to{transform:rotate(360deg)}}
.wrap{max-width:1120px;margin:0 auto;padding:0 14px calc(env(safe-area-inset-bottom) + 96px)}
h2{margin:22px 2px 10px;font-size:15px;color:var(--mut);font-weight:600;letter-spacing:.3px}
.kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.st{padding:14px;border-radius:18px;background:var(--card);border:1px solid var(--line);animation:up .4s both}
.st small{display:block;color:var(--mut);font-size:12.5px}
.st b{display:block;font-size:21px;margin-top:6px}
.st em{display:block;font-style:normal;font-size:12px;color:var(--mut);margin-top:3px}
.st em.up{color:var(--ok)}.st em.dn{color:var(--bad)}
.st.hot{background:linear-gradient(135deg,rgba(110,162,255,.2),rgba(143,123,255,.18));border-color:rgba(110,162,255,.5);grid-column:1/-1;display:flex;align-items:center;gap:12px;cursor:pointer}
.st.hot .t{flex:1}
@keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.charts{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px}
.cc{padding:14px 14px 10px;border-radius:18px;background:var(--card);border:1px solid var(--line);animation:up .45s both;position:relative;min-width:0}
.cc h3{margin:0;font-size:14.5px}.cc .sub{color:var(--mut);font-size:12px;margin:2px 0 8px}
.cc svg.ch{display:block;width:100%;height:auto;touch-action:pan-y}
.tip{position:absolute;pointer-events:none;z-index:3;padding:6px 10px;border-radius:10px;background:#0a1030;border:1px solid var(--line);font-size:12px;white-space:nowrap;transform:translate(-50%,-100%);opacity:0;transition:opacity .12s}
.tip.on{opacity:1}
.dn2{display:flex;align-items:center;gap:14px}
.dn2 svg{width:118px;height:118px;flex:none}
.lgd{flex:1;min-width:0;font-size:13px}
.lgd div{display:flex;align-items:center;gap:8px;margin:5px 0}
.lgd i{width:10px;height:10px;border-radius:3px;flex:none}
.lgd span{flex:1;color:var(--mut)}
.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 0 4px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chip{flex:none;height:36px;padding:0 14px;border-radius:99px;border:1px solid var(--line);background:var(--card);font-size:13.5px;cursor:pointer}
.chip.on{background:linear-gradient(135deg,var(--ac),var(--ac2));color:#06102b;font-weight:700;border-color:transparent}
.srch{width:100%;height:44px;margin:10px 0 4px;padding:0 14px;border-radius:14px;border:1px solid var(--line);background:var(--card);outline:none;font-size:15px}
.lst{display:grid;grid-template-columns:1fr;gap:0 12px}
.oc{margin-top:12px;padding:14px;border-radius:18px;background:var(--card);border:1px solid var(--line);animation:up .35s both}
.oh{display:flex;align-items:center;gap:12px}
.av{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,var(--ac),var(--ac2));display:flex;align-items:center;justify-content:center;font-weight:800;color:#06102b;flex:none}
.oh .wh{min-width:0;flex:1}
.oh .wh b{display:block;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oh .wh small{color:var(--mut);font-size:12px}
.pill{font-size:11.5px;font-weight:700;border-radius:99px;padding:3px 10px;border:1px solid;flex:none}
.pill.pending,.pill.go{color:var(--warn);border-color:rgba(240,180,41,.5)}
.pill.paid{color:var(--ok);border-color:rgba(76,208,138,.5)}
.pill.rejected{color:var(--bad);border-color:rgba(255,123,123,.5)}
.pill.plus{color:#b9a7ff;border-color:rgba(143,123,255,.7)}
.pill.free{color:var(--mut);border-color:var(--line)}
.om{display:flex;align-items:baseline;gap:8px;margin:12px 2px 2px}
.om b{font-size:21px}.om span{color:var(--mut);font-size:13px}
.proof{display:block;width:100%;max-height:170px;object-fit:cover;object-position:top;border-radius:12px;margin:10px 0 0;border:1px solid var(--line);cursor:zoom-in}
.noproof{margin:10px 0 0;padding:12px;border-radius:12px;border:1px dashed var(--line);color:var(--mut);font-size:13px;text-align:center}
.acts{display:flex;gap:8px;margin-top:12px}.acts .btn{flex:1}
.note{margin:8px 2px 0;color:var(--mut);font-size:12.5px}
.empty{margin:40px 0;text-align:center;color:var(--mut);font-size:14px}
.lg{display:flex;gap:12px;padding:12px 2px;border-bottom:1px solid var(--line);animation:up .35s both}
.lg i{width:34px;height:34px;border-radius:50%;background:#1b2547;display:flex;align-items:center;justify-content:center;flex:none;font-style:normal;font-size:15px}
.lg b{display:block;font-size:14px}.lg small{color:var(--mut);font-size:12px}
.tabs{position:fixed;left:0;right:0;bottom:0;z-index:12;display:flex;justify-content:center;padding:8px 14px calc(env(safe-area-inset-bottom) + 8px);background:rgba(10,15,30,.95);border-top:1px solid var(--line)}
.tabs div{display:flex;gap:6px;width:min(100%,520px)}
.tb{position:relative;flex:1;height:56px;border:0;border-radius:14px;background:transparent;color:var(--mut);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11.5px;cursor:pointer}
.tb.on{color:var(--fg);background:#1a2447}.tb.on svg{stroke:var(--ac)}
.tb .bd{position:absolute;top:5px;left:calc(50% + 6px)}
.mo{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.6);opacity:0;transition:opacity .2s}
.mo.on{opacity:1}
.mo .cd{width:min(100%,380px);padding:20px 18px 16px;border-radius:22px;background:#0f1730;border:1px solid var(--line);transform:scale(.94);transition:transform .25s cubic-bezier(.34,1.5,.5,1)}
.mo.on .cd{transform:none}
.mo h3{margin:0 0 6px;font-size:18px}
.mo p{margin:0 0 14px;color:var(--mut);font-size:14px;line-height:1.55}
.mo .row{display:flex;gap:8px}.mo .row .btn{flex:1}
.mo textarea{width:100%;min-height:70px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:#0d1428;outline:none;font-size:15px;resize:none;margin-bottom:12px}
.vw{padding:0;background:rgba(0,0,0,.92)}
.vw img{max-width:100%;max-height:92vh;border-radius:10px}
#toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 90px);transform:translate(-50%,12px);z-index:40;max-width:88vw;padding:11px 16px;border-radius:12px;background:#1a2244;border:1px solid var(--line);font-size:14px;opacity:0;pointer-events:none;transition:.25s}
#toast.on{opacity:1;transform:translate(-50%,0)}
@media(min-width:900px){
.side{display:flex}.tabs{display:none}
.kpis{grid-template-columns:repeat(3,1fr)}
.charts{grid-template-columns:repeat(6,1fr)}
.cc.w6{grid-column:span 6}.cc.w3{grid-column:span 3}.cc.w2{grid-column:span 2}
.lst{grid-template-columns:1fr 1fr}
.wrap{padding:0 28px 40px}
.top .logo{display:none}
}

.lc2{margin-top:14px;padding:16px;border-radius:20px;background:var(--card);border:1px solid var(--line)}
.lc2 h3{margin:0 0 4px;font-size:15px}.lc2 .sub{color:var(--mut);font-size:12.5px;margin:0 0 12px}
.tg{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:#0d1428;border:1px solid var(--line);cursor:pointer;margin-bottom:12px}
.tg b{display:block;font-size:14.5px}.tg small{color:var(--mut);font-size:12px}
.sw{width:46px;height:26px;border-radius:99px;background:#2a3358;position:relative;flex:none;transition:background .2s}
.sw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s}
.tg.on .sw{background:linear-gradient(135deg,var(--ac),var(--ac2))}.tg.on .sw:after{transform:translateX(20px)}
.fld textarea{width:100%;min-height:120px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:#0d1428;outline:none;font-size:15px;line-height:1.5;resize:vertical}
.fld textarea:focus{border-color:var(--ac)}
.lpv{position:relative;overflow:hidden;border-radius:22px;border:1px solid var(--line);padding:26px 16px 20px;text-align:center;background:radial-gradient(120% 90% at 50% 0%,#12183a 0%,#070a1a 70%)}
.lpv:before{content:"";position:absolute;inset:0;background:rgba(255,255,255,.07)}
.lpv>*{position:relative}
.lpv .lg1{width:62px;height:62px;margin:0 auto 8px;display:block}
.lpv h4{margin:0;letter-spacing:5px;font-size:15px}
.lpv .k{margin:16px 0 10px;font-size:11.5px;letter-spacing:3px;color:#c9d2f5}
.cdn{display:flex;gap:8px;justify-content:center}
.cdn div{min-width:58px;padding:9px 4px;border-radius:12px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22)}
.cdn b{display:block;font-size:22px;font-variant-numeric:tabular-nums}.cdn small{font-size:10.5px;color:#c9d2f5}
.lpv .fo{margin-top:16px;font-size:11px;letter-spacing:3px;color:#c9d2f5}.lpv .fn{font-size:15px;font-weight:700;margin-top:2px}
.lpv .lg2{margin-top:12px;font-size:11px;color:#aab3d8;line-height:1.5}
.st2{display:inline-block;margin-top:10px;font-size:12px;font-weight:700;padding:4px 12px;border-radius:99px;border:1px solid}
.st2.a{color:var(--warn);border-color:rgba(240,180,41,.5)}.st2.b{color:var(--ok);border-color:rgba(76,208,138,.5)}.st2.c{color:var(--mut);border-color:var(--line)}
.row2{display:flex;gap:8px;flex-wrap:wrap}.row2 .btn{flex:1;min-width:130px}
@media(min-width:900px){.lgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}}
.fld textarea{font-family:inherit}
.qa{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#0d1428;border:1px solid var(--line);font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}
.qa small{display:block;color:var(--mut);font-size:11.5px;margin-bottom:3px}
.sub{display:flex;gap:8px;padding:12px 0 0}.sub button{flex:1;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-size:14px;cursor:pointer}.sub button.on{background:#1a2447;border-color:var(--ac)}
.kv{display:flex;justify-content:space-between;gap:10px;margin-top:6px;font-size:13.5px}.kv span{color:var(--mut)}.kv b{text-align:right;word-break:break-all}
.tabs div{gap:2px}.tb{min-width:0;padding:0 1px;font-size:10.5px}.tb svg{width:21px;height:21px}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ea2ff"/><stop offset="1" stop-color="#8f7bff"/></linearGradient></defs></svg>
<div id="login" class="hide"><form class="lc" id="lf" autocomplete="on"><svg class="logo" viewBox="0 0 64 64" fill="none" stroke="url(#lg1)" stroke-width="3.4" stroke-linecap="round"><ellipse cx="32" cy="32" rx="26" ry="10"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="4.8" fill="url(#lg1)" stroke="none"/></svg>
<h1>Anderla Admin</h1><p>Pusat pengelolaan Anderla AI</p>
<label class="fld"><span>Email admin</span><input id="em" type="email" autocomplete="username" inputmode="email" required></label>
<label class="fld"><span>Kata sandi</span><input id="pw" type="password" autocomplete="current-password" required></label>
<button class="btn full" id="lb" type="submit">Masuk</button><div class="err" id="le"></div></form></div>
<div id="app" class="hide">
<aside class="side"><div class="brand"><svg class="logo" viewBox="0 0 64 64" fill="none" stroke="url(#lg1)" stroke-width="3.4" stroke-linecap="round"><ellipse cx="32" cy="32" rx="26" ry="10"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="4.8" fill="url(#lg1)" stroke="none"/></svg><div><b>Anderla Admin</b><small>Pusat kendali</small></div></div><button class="nv on" data-t="sum"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>Ringkasan</button><button class="nv" data-t="ord"><svg viewBox="0 0 24 24"><path d="M6 2l-2 4v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6l-2-4z"/><path d="M4 6h16M16 10a4 4 0 0 1-8 0"/></svg>Pesanan<span class="bd hide" id="bd2">0</span></button><button class="nv" data-t="usr"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6"/></svg>Pengguna</button><button class="nv" data-t="mem"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7M17 11v8M13 15h8"/></svg>Member</button><button class="nv" data-t="lnc"><svg viewBox="0 0 24 24"><path d="M12 2c3 2 5 6 5 10l-2 3H9l-2-3c0-4 2-8 5-10z"/><circle cx="12" cy="9" r="1.6"/><path d="M9 15l-3 4 4-1M15 15l3 4-4-1"/></svg>Peluncuran</button><button class="nv" data-t="log"><svg viewBox="0 0 24 24"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/></svg>Catatan</button><div class="sp"></div><div class="who" id="who"></div>
<button class="nv" id="lo2"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>Keluar</button></aside>
<div class="mainc"><div class="top"><svg class="logo" viewBox="0 0 64 64" fill="none" stroke="url(#lg1)" stroke-width="3.4" stroke-linecap="round"><ellipse cx="32" cy="32" rx="26" ry="10"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="4.8" fill="url(#lg1)" stroke="none"/></svg><div><h1 id="ttl">Ringkasan</h1><small id="sub2"></small></div><div class="sp"></div>
<button class="ib" id="rf" aria-label="Segarkan"><svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg></button>
<button class="ib" id="lo" aria-label="Keluar"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></button></div>
<div class="wrap" id="main"></div></div>
<div class="tabs"><div><button class="tb on" data-t="sum"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>Ringkasan</button><button class="tb" data-t="ord"><svg viewBox="0 0 24 24"><path d="M6 2l-2 4v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6l-2-4z"/><path d="M4 6h16M16 10a4 4 0 0 1-8 0"/></svg>Pesanan<span class="bd hide" id="bd">0</span></button><button class="tb" data-t="usr"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6"/></svg>Pengguna</button><button class="tb" data-t="mem"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7M17 11v8M13 15h8"/></svg>Member</button><button class="tb" data-t="lnc"><svg viewBox="0 0 24 24"><path d="M12 2c3 2 5 6 5 10l-2 3H9l-2-3c0-4 2-8 5-10z"/><circle cx="12" cy="9" r="1.6"/><path d="M9 15l-3 4 4-1M15 15l3 4-4-1"/></svg>Peluncuran</button><button class="tb" data-t="log"><svg viewBox="0 0 24 24"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/></svg>Catatan</button></div></div></div>
<div id="toast"></div>

<script nonce="__NONCE__">
(function(){
var $=function(i){return document.getElementById(i)};
var tab="sum",flt="pending",qs="",uq="",busy=false,timer=null;
var TT={sum:"Ringkasan",ord:"Pesanan",usr:"Pengguna",lnc:"Peluncuran",mem:"Member",log:"Catatan"};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function rp(n){var s=String(Math.round(n||0)),o="";for(var i=0;i<s.length;i++){if(i>0&&(s.length-i)%3===0)o+=".";o+=s.charAt(i)}return "Rp "+o}
function rps(n){n=n||0;if(n>=1000000)return (Math.round(n/100000)/10)+" jt";if(n>=1000)return Math.round(n/1000)+" rb";return String(Math.round(n))}
function p2(n){return n<10?"0"+n:""+n}
function fdate(iso){var t=new Date(iso).getTime();if(isNaN(t))return "-";var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+" "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())+" WITA"}
function fday(iso){var t=new Date(iso).getTime();if(isNaN(t))return "-";var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+"/"+d.getUTCFullYear()}
function ago(iso){var s=(Date.now()-new Date(iso).getTime())/1000;if(isNaN(s))return "";if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" menit lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"}
var tt;function toast(m){var t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},3000)}

async function api(path,opt){
opt=opt||{};opt.headers=Object.assign({"X-Admin":"1"},opt.headers||{});
if(opt.body&&typeof opt.body!=="string"){opt.body=JSON.stringify(opt.body);opt.headers["Content-Type"]="application/json"}
opt.credentials="same-origin";
var r=await fetch(path,opt),d={};
try{d=await r.json()}catch(e){}
if(r.status===401&&path!=="/api/login"){showLogin();throw new Error("auth")}
if(!r.ok){throw new Error(d.error||"Gagal")}
return d}

function showLogin(){$("app").classList.add("hide");$("login").classList.remove("hide");clearInterval(timer);clearInterval(lcT)}
function showApp(email){$("login").classList.add("hide");$("app").classList.remove("hide");$("who").textContent=email;load();clearInterval(timer);timer=setInterval(function(){if(!document.hidden&&!document.querySelector(".mo")&&document.activeElement.tagName!=="INPUT")load(true)},45000)}

$("lf").onsubmit=async function(e){
e.preventDefault();
var b=$("lb"),er=$("le");er.textContent="";b.disabled=true;b.textContent="Memeriksa...";
try{var d=await api("/api/login",{method:"POST",body:{email:$("em").value,password:$("pw").value}});$("pw").value="";showApp(d.email)}
catch(x){if(x.message!=="auth")er.textContent=x.message}
b.disabled=false;b.textContent="Masuk"};

async function logout(){try{await api("/api/logout",{method:"POST"})}catch(e){}showLogin()}
$("lo").onclick=logout;$("lo2").onclick=logout;
$("rf").onclick=function(){load()};
function setTab(t){tab=t;Array.prototype.forEach.call(document.querySelectorAll(".tb,.nv[data-t]"),function(x){x.classList.toggle("on",x.getAttribute("data-t")===t)});$("ttl").textContent=TT[t];load()}
Array.prototype.forEach.call(document.querySelectorAll(".tb,.nv[data-t]"),function(b){b.onclick=function(){setTab(b.getAttribute("data-t"))}});

function setBadge(n){["bd","bd2"].forEach(function(i){var b=$(i);b.textContent=n>99?"99+":n;b.classList.toggle("hide",!n)})}

async function load(silent){
if(busy)return;busy=true;
var rf=$("rf");if(!silent)rf.classList.add("spin");
try{
if(tab==="sum")await viewSum();
else if(tab==="ord")await viewOrd();
else if(tab==="usr")await viewUsr();
else if(tab==="lnc")await viewLaunch();
else if(tab==="mem")await viewMem();
else await viewLog();
}catch(e){if(e.message!=="auth"&&!silent)toast(e.message)}
rf.classList.remove("spin");busy=false}

/* ---------- grafik SVG ---------- */
var CID=0;
function niceMax(m){if(m<=0)return 1;var p=Math.pow(10,Math.floor(Math.log(m)/Math.LN10)),f=m/p;var n=f<=1?1:f<=2?2:f<=5?5:10;return n*p}
function lblDay(k){var a=String(k).split("-");return a[2]+"/"+a[1]}
function chartBox(title,sub,cls,delay){return '<div class="cc '+cls+'" style="animation-delay:'+delay+'ms"><h3>'+title+'</h3><div class="sub">'+sub+'</div><div class="cv"></div><div class="tip"></div></div>'}
function axis(W,H,pl,pb,mx,fmt){
var s="";for(var i=0;i<=4;i++){var y=H-pb-(H-pb-10)*i/4;s+='<line x1="'+pl+'" x2="'+(W-6)+'" y1="'+y+'" y2="'+y+'" stroke="rgba(255,255,255,.07)"/><text x="'+(pl-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="14" fill="#98a2c3">'+fmt(mx*i/4)+'</text>'}
return s}
function xlabs(W,H,pl,labels,n,slot){
var s="",idx=[0,Math.floor((n-1)/3),Math.floor(2*(n-1)/3),n-1];
idx.forEach(function(i){s+='<text x="'+(pl+i*slot+slot/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="14" fill="#98a2c3">'+lblDay(labels[i])+'</text>'});return s}
function hookTip(box,svg,n,pos,html,W){
var tip=box.querySelector(".tip");
function mv(e){
var r=svg.getBoundingClientRect(),cx=(e.touches?e.touches[0].clientX:e.clientX),rx=(cx-r.left)/r.width*W;
var best=0,bd=1e9;for(var i=0;i<n;i++){var d=Math.abs(pos[i]-rx);if(d<bd){bd=d;best=i}}
var br=box.getBoundingClientRect();
tip.innerHTML=html(best);tip.style.left=Math.min(Math.max(r.left-br.left+pos[best]/W*r.width,70),br.width-70)+"px";tip.style.top=(r.top-br.top+8)+"px";tip.classList.add("on");
var hs=svg.querySelectorAll("[data-h]");Array.prototype.forEach.call(hs,function(h){h.style.opacity=(+h.getAttribute("data-h")===best)?1:0})}
function lv(){tip.classList.remove("on");Array.prototype.forEach.call(svg.querySelectorAll("[data-h]"),function(h){h.style.opacity=0})}
svg.addEventListener("pointermove",mv);svg.addEventListener("pointerdown",mv);svg.addEventListener("pointerleave",lv);svg.addEventListener("pointerup",function(e){if(e.pointerType==="touch")setTimeout(lv,1500)})}
function area(box,labels,vals,fmt,color,unit){
var W=640,H=230,pl=56,pb=24,n=vals.length,mx=niceMax(Math.max.apply(null,vals)),slot=(W-pl-6)/n,id="g"+(++CID);
var xs=[],ys=[],pts="";
vals.forEach(function(v,i){var x=pl+i*slot+slot/2,y=H-pb-(H-pb-10)*v/mx;xs.push(x);ys.push(y);pts+=(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)+" "});
var s='<svg class="ch" viewBox="0 0 '+W+' '+H+'"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+color+'" stop-opacity=".35"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs>';
s+=axis(W,H,pl,pb,mx,fmt)+xlabs(W,H,pl,labels,n,slot);
s+='<path d="'+pts+'L'+xs[n-1].toFixed(1)+' '+(H-pb)+' L'+xs[0].toFixed(1)+' '+(H-pb)+' Z" fill="url(#'+id+')"/><path d="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
vals.forEach(function(v,i){s+='<g data-h="'+i+'" style="opacity:0"><line x1="'+xs[i]+'" x2="'+xs[i]+'" y1="10" y2="'+(H-pb)+'" stroke="rgba(255,255,255,.25)"/><circle cx="'+xs[i]+'" cy="'+ys[i]+'" r="4.5" fill="'+color+'" stroke="#0a0f1e" stroke-width="2"/></g>'});
s+='</svg>';box.querySelector(".cv").innerHTML=s;
hookTip(box,box.querySelector("svg"),n,xs,function(i){return '<b>'+lblDay(labels[i])+'</b> - '+(unit==="rp"?rp(vals[i]):vals[i]+" "+unit)},W)}
function bars(box,labels,vals,color,unit){
var W=640,H=200,pl=44,pb=24,n=vals.length,mx=Math.max(4,niceMax(Math.max.apply(null,vals))),slot=(W-pl-6)/n,bw=Math.max(4,slot*.62),xs=[];
var s='<svg class="ch" viewBox="0 0 '+W+' '+H+'">'+axis(W,H,pl,pb,mx,function(v){return String(Math.round(v))})+xlabs(W,H,pl,labels,n,slot);
vals.forEach(function(v,i){var x=pl+i*slot+(slot-bw)/2,h=(H-pb-10)*v/mx;xs.push(x+bw/2);
s+='<rect x="'+x.toFixed(1)+'" y="'+(H-pb-h).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(h,v?2:0).toFixed(1)+'" rx="3" fill="'+color+'" opacity=".85"/><rect data-h="'+i+'" style="opacity:0" x="'+(x-2).toFixed(1)+'" y="10" width="'+(bw+4).toFixed(1)+'" height="'+(H-pb-10)+'" fill="rgba(255,255,255,.08)"/>'});
s+='</svg>';box.querySelector(".cv").innerHTML=s;
hookTip(box,box.querySelector("svg"),n,xs,function(i){return '<b>'+lblDay(labels[i])+'</b> - '+vals[i]+" "+unit},W)}
function donut(box,items,centerTxt,fmt){
var tot=0;items.forEach(function(it){tot+=it.v});
var R=44,C=2*Math.PI*R,off=0,s='<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="'+R+'" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="14"/>';
if(tot>0)items.forEach(function(it){var len=C*it.v/tot;if(len>0){s+='<circle cx="60" cy="60" r="'+R+'" fill="none" stroke="'+it.c+'" stroke-width="14" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 60 60)"/>';off+=len}});
s+='<text x="60" y="64" text-anchor="middle" font-size="15" font-weight="700" fill="#eef2ff">'+esc(centerTxt)+'</text></svg>';
var l='<div class="lgd">';items.forEach(function(it){l+='<div><i style="background:'+it.c+'"></i><span>'+esc(it.n)+'</span><b>'+(fmt?fmt(it.v):it.v)+'</b></div>'});l+='</div>';
box.querySelector(".cv").innerHTML='<div class="dn2">'+s+l+'</div>'}

function kpi(label,val,em,cls,d){return '<div class="st" style="animation-delay:'+d+'ms"><small>'+label+'</small><b>'+val+'</b><em class="'+(cls||"")+'">'+(em||"&nbsp;")+'</em></div>'}

async function viewSum(){
var rs=await Promise.all([api("/api/summary"),api("/api/stats")]),s=rs[0],t=rs[1];
setBadge(s.pending);$("sub2").textContent="Diperbarui "+fdate(new Date().toISOString());
var dl="",dc="";
if(t.revenuePrev30>0){var pc=Math.round((t.revenue30-t.revenuePrev30)/t.revenuePrev30*100);dl=(pc>=0?"naik ":"turun ")+Math.abs(pc)+"% dari 30 hari sebelumnya";dc=pc>=0?"up":"dn"}
else dl=t.revenue30>0?"belum ada pembanding":"belum ada pendapatan";
var h='<div class="kpis">';
h+='<div class="st hot" id="gopen"><div class="t"><small>Menunggu verifikasi</small><b>'+s.pending+' pesanan</b><em>'+(s.pending?"Tertua "+ago(s.oldestPending)+" - ketuk untuk membuka":"Semua sudah diproses")+'</em></div></div>';
h+=kpi("Pendapatan 30 hari",rp(t.revenue30),dl,dc,40);
h+=kpi("Pendapatan hari ini",rp(s.revenueToday),s.paidMonth+" pembayaran bulan ini","",80);
h+=kpi("Pengguna terdaftar",t.users==null?"-":t.users,"+"+t.newUsers7+" dalam 7 hari","up",120);
h+=kpi("Langganan aktif",(t.active.go+t.active.plus),"Go "+t.active.go+" - Plus "+t.active.plus,"",160);
h+=kpi("Pengguna berbayar",t.conversion==null?"-":t.conversion+"%","dari seluruh pengguna","",200);
h+=kpi("Segera berakhir",t.expiringSoon,"dalam 7 hari ke depan",t.expiringSoon?"dn":"",240);
h+='</div><div class="charts">';
h+=chartBox("Pendapatan harian","30 hari terakhir (WITA)","w6",60);
h+=chartBox("Pengguna baru per hari","Pendaftaran akun","w3",100);
h+=chartBox("Pesanan masuk per hari","Semua status","w3",140);
h+=chartBox("Paket aktif","Pengguna berlangganan","w2",180);
h+=chartBox("Pendapatan per paket","30 hari terakhir","w2",220);
h+=chartBox("Status pesanan","30 hari terakhir","w2",260);
h+='</div>';
$("main").innerHTML=h;
var B=document.querySelectorAll(".cc");
area(B[0],t.days,t.revenue,rps,"#6ea2ff","rp");
bars(B[1],t.days,t.signups,"#8f7bff","pengguna");
bars(B[2],t.days,t.orders,"#4cd08a","pesanan");
donut(B[3],[{n:"Go",v:t.active.go,c:"#f0b429"},{n:"Plus",v:t.active.plus,c:"#8f7bff"}],String(t.active.go+t.active.plus));
donut(B[4],[{n:"Go",v:t.revenueByPlan.go,c:"#f0b429"},{n:"Plus",v:t.revenueByPlan.plus,c:"#8f7bff"}],rps(t.revenue30),rp);
donut(B[5],[{n:"Disetujui",v:t.orderStatus30.paid,c:"#4cd08a"},{n:"Menunggu",v:t.orderStatus30.pending,c:"#f0b429"},{n:"Ditolak",v:t.orderStatus30.rejected,c:"#ff7b7b"}],String(t.orderStatus30.paid+t.orderStatus30.pending+t.orderStatus30.rejected));
$("gopen").onclick=function(){setTab("ord")};
if(!t.ok)toast("Sebagian data belum bisa dimuat")}

/* ---------- pesanan ---------- */
function chipsHtml(){
var L=[["pending","Menunggu"],["paid","Disetujui"],["rejected","Ditolak"],["all","Semua"]],h='<div class="chips">';
L.forEach(function(c){h+='<button class="chip'+(flt===c[0]?" on":"")+'" data-f="'+c[0]+'">'+c[1]+'</button>'});
return h+'</div><input class="srch" id="sq" type="search" placeholder="Cari email pembeli" value="'+esc(qs)+'">'}

async function viewOrd(){
var d=await api("/api/orders?status="+flt+"&q="+encodeURIComponent(qs));
var h=chipsHtml(),rows=d.orders||[];
if(!rows.length)h+='<div class="empty">Tidak ada pesanan di sini.</div>';
h+='<div class="lst">';
rows.forEach(function(o,i){
var nm=o.plan==="plus"?"Plus":(o.plan==="go"?"Go":esc(o.plan));
var lbl={pending:"Menunggu",paid:"Disetujui",rejected:"Ditolak"}[o.status]||esc(o.status);
h+='<div class="oc" style="animation-delay:'+Math.min(i,8)*40+'ms"><div class="oh"><div class="av">'+esc((o.email||"?").charAt(0).toUpperCase())+'</div><div class="wh"><b>'+esc(o.email||"(tanpa email)")+'</b><small>'+fdate(o.created_at)+' - '+ago(o.created_at)+'</small></div><span class="pill '+esc(o.status)+'">'+lbl+'</span></div>';
h+='<div class="om"><b>'+rp(o.amount)+'</b><span>Paket '+nm+' - 30 hari</span></div>';
if(o.proof_url)h+='<img class="proof" data-big="'+esc(o.proof_url)+'" src="'+esc(o.proof_url)+'" alt="Bukti transfer" loading="lazy">';
else h+='<div class="noproof">'+(o.proof_path?"Foto bukti tidak bisa dimuat":"Belum ada bukti transfer")+'</div>';
if(o.status==="pending"){h+='<div class="acts"><button class="btn ok sm" data-a="ok" data-i="'+i+'">Setujui</button><button class="btn bad sm" data-a="no" data-i="'+i+'">Tolak</button></div>'}
else{h+='<div class="note">'+(o.decided_at?fdate(o.decided_at)+" oleh "+esc(o.decided_by||"-"):"")+(o.note?" - "+esc(o.note):"")+'</div>'}
h+='</div>'});
h+='</div>';
$("main").innerHTML=h;
Array.prototype.forEach.call(document.querySelectorAll(".chip"),function(c){c.onclick=function(){flt=c.getAttribute("data-f");load()}});
var sq=$("sq"),st;sq.oninput=function(){clearTimeout(st);st=setTimeout(function(){qs=sq.value;load()},450)};
Array.prototype.forEach.call(document.querySelectorAll(".proof"),function(im){im.onclick=function(){viewer(im.getAttribute("data-big"))}});
Array.prototype.forEach.call(document.querySelectorAll(".acts .btn"),function(b){b.onclick=function(){act(rows[+b.getAttribute("data-i")],b.getAttribute("data-a"))}});
if(flt==="pending"&&!qs)setBadge(rows.length)}

function modal(html){
var m=document.createElement("div");m.className="mo";m.innerHTML=html;document.body.appendChild(m);
requestAnimationFrame(function(){m.classList.add("on")});
m.close=function(){m.classList.remove("on");setTimeout(function(){m.remove()},220)};
return m}
function viewer(src){
var m=modal('<div class="cd vw" style="background:none;border:0;padding:0;width:auto"><img alt="Bukti transfer"></div>');
m.className="mo vw";m.querySelector("img").src=src;m.onclick=function(){m.close()}}

function act(o,kind){
var nm=o.plan==="plus"?"Plus":"Go";
if(kind==="ok"){
var m=modal('<div class="cd"><h3>Setujui pembayaran?</h3><p>'+rp(o.amount)+' dari <b>'+esc(o.email)+'</b>. Paket '+nm+' langsung aktif 30 hari.</p><div class="row"><button class="btn ghost" data-x="c">Batal</button><button class="btn ok" data-x="y">Setujui</button></div></div>');
m.querySelector('[data-x="c"]').onclick=function(){m.close()};
m.querySelector('[data-x="y"]').onclick=async function(){
this.disabled=true;this.textContent="Memproses...";
try{await api("/api/orders/approve",{method:"POST",body:{id:o.id}});toast("Pesanan disetujui. Paket "+nm+" aktif.");m.close();load()}
catch(e){toast(e.message);m.close()}}}
else{
var r=modal('<div class="cd"><h3>Tolak pembayaran</h3><p>Tulis alasan singkat (boleh kosong). Pengguna akan melihatnya.</p><textarea maxlength="200" placeholder="Contoh: nominal tidak sesuai"></textarea><div class="row"><button class="btn ghost" data-x="c">Batal</button><button class="btn bad" data-x="y">Tolak</button></div></div>');
r.querySelector('[data-x="c"]').onclick=function(){r.close()};
r.querySelector('[data-x="y"]').onclick=async function(){
this.disabled=true;
try{await api("/api/orders/reject",{method:"POST",body:{id:o.id,note:r.querySelector("textarea").value}});toast("Pesanan ditolak.");r.close();load()}
catch(e){toast(e.message);r.close()}}}}

/* ---------- member ---------- */
var msub="subs",mflt="pending",mq="";
function memTop(){
var h='<div class="sub">';
[["subs","Kiriman"],["wd","Penarikan"],["mm","Anggota"]].forEach(function(x){h+='<button data-s="'+x[0]+'" class="'+(msub===x[0]?"on":"")+'">'+x[1]+'</button>'});
return h+'</div>'}
function memBind(){
Array.prototype.forEach.call(document.querySelectorAll(".sub button"),function(b){b.onclick=function(){msub=b.getAttribute("data-s");mflt=msub==="wd"?"pending":"pending";load()}});
Array.prototype.forEach.call(document.querySelectorAll(".chip"),function(c){c.onclick=function(){mflt=c.getAttribute("data-f");load()}})}
function mchips(L){var h='<div class="chips">';L.forEach(function(c){h+='<button class="chip'+(mflt===c[0]?" on":"")+'" data-f="'+c[0]+'">'+c[1]+'</button>'});return h+'</div>'}
async function viewMem(){
if(msub==="subs")return viewSubs();
if(msub==="wd")return viewWd();
return viewMm()}

async function viewSubs(){
var d=await api("/api/subs?status="+mflt),rows=d.subs||[];
var h=memTop()+mchips([["pending","Menunggu"],["approved","Disetujui"],["rejected","Ditolak"]]);
if(!rows.length)h+='<div class="empty">Tidak ada kiriman di sini.</div>';
h+='<div class="lst">';
rows.forEach(function(o,i){
var nm=o.member?o.member.name:"(anggota dihapus)";
var lbl={pending:"Menunggu",approved:"Disetujui",rejected:"Ditolak"}[o.status]||esc(o.status);
h+='<div class="oc"><div class="oh"><div class="av">'+esc(nm.charAt(0).toUpperCase())+'</div><div class="wh"><b>'+esc(nm)+'</b><small>'+fdate(o.created_at)+' - '+ago(o.created_at)+(o.member&&o.member.strikes?' - peringatan '+o.member.strikes+'/3':'')+'</small></div><span class="pill '+(o.status==="approved"?"paid":esc(o.status))+'">'+lbl+'</span></div>';
h+='<div class="qa"><small>Pertanyaan</small>'+esc(o.question)+'</div><div class="qa"><small>Jawaban</small>'+esc(o.answer)+'</div>';
if(o.source)h+='<div class="qa"><small>Sumber</small>'+esc(o.source)+'</div>';
if(o.status==="pending")h+='<div class="acts"><button class="btn ok sm" data-a="ok" data-i="'+i+'">Setujui</button><button class="btn bad sm" data-a="no" data-i="'+i+'">Tolak</button></div>';
else h+='<div class="note">'+(o.reviewed_at?fdate(o.reviewed_at)+" oleh "+esc(o.reviewed_by||"-"):"")+(o.note?" - "+esc(o.note):"")+(o.status==="approved"?(o.in_pinecone?" - sudah di Pinecone":" - belum di Pinecone"):"")+'</div>';
h+='</div>'});
h+='</div>';
$("main").innerHTML=h;memBind();
Array.prototype.forEach.call(document.querySelectorAll(".acts .btn"),function(b){b.onclick=function(){subAct(rows[+b.getAttribute("data-i")],b.getAttribute("data-a"),b)}});
if(mflt==="pending")setBadge(rows.length)}

async function subAct(o,kind,btn){
if(kind==="ok"){
btn.disabled=true;btn.textContent="Menyimpan...";
try{await api("/api/subs/decide",{method:"POST",body:{id:o.id,action:"approve"}});toast("Disetujui dan disimpan ke Pinecone");load()}
catch(e){toast(e.message);btn.disabled=false;btn.textContent="Setujui"}return}
var r=modal('<div class="cd"><h3>Tolak kiriman</h3><p>Alasan singkat (boleh kosong).</p><textarea maxlength="200" placeholder="Contoh: jawaban tidak akurat"></textarea><div class="row"><button class="btn ghost" data-x="c">Batal</button><button class="btn bad" data-x="y">Tolak</button></div></div>');
r.querySelector('[data-x="c"]').onclick=function(){r.close()};
r.querySelector('[data-x="y"]').onclick=async function(){
this.disabled=true;
try{await api("/api/subs/decide",{method:"POST",body:{id:o.id,action:"reject",note:r.querySelector("textarea").value}});toast("Kiriman ditolak");r.close();load()}
catch(e){toast(e.message);r.close()}}}

async function viewWd(){
var d=await api("/api/wd?status="+mflt),rows=d.wds||[];
var h=memTop()+mchips([["pending","Menunggu"],["paid","Dibayar"],["rejected","Ditolak"],["all","Semua"]]);
if(!rows.length)h+='<div class="empty">Tidak ada penarikan di sini.</div>';
h+='<div class="lst">';
rows.forEach(function(o,i){
var lbl={pending:"Menunggu",paid:"Dibayar",rejected:"Ditolak"}[o.status]||esc(o.status);
h+='<div class="oc"><div class="oh"><div class="av">'+esc((o.holder||"?").charAt(0).toUpperCase())+'</div><div class="wh"><b>'+esc(o.holder||"-")+'</b><small>'+fdate(o.created_at)+' - '+ago(o.created_at)+'</small></div><span class="pill '+esc(o.status)+'">'+lbl+'</span></div>';
h+='<div class="om"><b>'+rp(o.amount)+'</b><span>'+esc(o.method)+(o.bank?" "+esc(o.bank):"")+'</span></div>';
h+='<div class="kv"><span>Nomor tujuan</span><b>'+esc(o.account)+'</b></div><div class="kv"><span>Telepon</span><b>'+esc(o.phone||"-")+'</b></div>';
if(o.status==="pending")h+='<div class="acts"><button class="btn ok sm" data-a="paid" data-i="'+i+'">Sudah dibayar</button><button class="btn bad sm" data-a="no" data-i="'+i+'">Tolak</button></div>';
else h+='<div class="note">'+(o.decided_at?fdate(o.decided_at)+" oleh "+esc(o.decided_by||"-"):"")+(o.note?" - "+esc(o.note):"")+'</div>';
h+='</div>'});
h+='</div>';
$("main").innerHTML=h;memBind();
Array.prototype.forEach.call(document.querySelectorAll(".acts .btn"),function(b){b.onclick=function(){wdAct(rows[+b.getAttribute("data-i")],b.getAttribute("data-a"))}})}

function wdAct(o,kind){
if(kind==="paid"){
var m=modal('<div class="cd"><h3>Tandai sudah dibayar?</h3><p>Pastikan kamu sudah mentransfer <b>'+rp(o.amount)+'</b> ke <b>'+esc(o.method)+(o.bank?" "+esc(o.bank):"")+' '+esc(o.account)+'</b> a.n. '+esc(o.holder||"-")+'. Ini tidak bisa dibatalkan.</p><div class="row"><button class="btn ghost" data-x="c">Batal</button><button class="btn ok" data-x="y">Sudah dibayar</button></div></div>');
m.querySelector('[data-x="c"]').onclick=function(){m.close()};
m.querySelector('[data-x="y"]').onclick=async function(){
this.disabled=true;
try{await api("/api/wd/decide",{method:"POST",body:{id:o.id,action:"paid"}});toast("Ditandai sudah dibayar");m.close();load()}
catch(e){toast(e.message);m.close()}};return}
var r=modal('<div class="cd"><h3>Tolak penarikan</h3><p>Saldo akan kembali ke anggota. Tulis alasan (boleh kosong).</p><textarea maxlength="200"></textarea><div class="row"><button class="btn ghost" data-x="c">Batal</button><button class="btn bad" data-x="y">Tolak</button></div></div>');
r.querySelector('[data-x="c"]').onclick=function(){r.close()};
r.querySelector('[data-x="y"]').onclick=async function(){
this.disabled=true;
try{await api("/api/wd/decide",{method:"POST",body:{id:o.id,action:"reject",note:r.querySelector("textarea").value}});toast("Penarikan ditolak");r.close();load()}
catch(e){toast(e.message);r.close()}}}

async function viewMm(){
var d=await api("/api/members?q="+encodeURIComponent(mq)),rows=d.members||[];
var h=memTop()+'<input class="srch" id="mq" type="search" placeholder="Cari nama anggota" value="'+esc(mq)+'"><h2>'+rows.length+' anggota</h2>';
if(!rows.length)h+='<div class="empty">Belum ada anggota.</div>';
h+='<div class="lst">';
rows.forEach(function(o,i){
var susp=o.suspended_until&&new Date(o.suspended_until).getTime()>Date.now();
h+='<div class="oc"><div class="oh"><div class="av">'+esc((o.full_name||"?").charAt(0).toUpperCase())+'</div><div class="wh"><b>'+esc(o.full_name)+'</b><small>Daftar '+fday(o.created_at)+'</small></div><span class="pill '+(o.banned?"rejected":susp?"pending":"paid")+'">'+(o.banned?"Diblokir":susp?"Ditangguhkan":"Aktif")+'</span></div>';
h+='<div class="kv"><span>Telepon</span><b>'+esc(o.phone)+'</b></div><div class="kv"><span>'+esc(o.pay_method)+(o.pay_bank?" "+esc(o.pay_bank):"")+'</span><b>'+esc(o.pay_account)+'</b></div><div class="kv"><span>Peringatan</span><b>'+o.strikes+'/3</b></div>';
if(o.job||o.city)h+='<div class="kv"><span>Pekerjaan / kota</span><b>'+esc((o.job||"-")+" / "+(o.city||"-"))+'</b></div>';
h+='<div class="acts">';
if(o.banned)h+='<button class="btn ok sm" data-a="unban" data-i="'+i+'">Buka blokir</button>';
else{if(susp||o.strikes)h+='<button class="btn ghost sm" data-a="unsuspend" data-i="'+i+'">Pulihkan</button>';h+='<button class="btn bad sm" data-a="ban" data-i="'+i+'">Blokir</button>'}
h+='</div></div>'});
h+='</div>';
$("main").innerHTML=h;memBind();
var q=$("mq"),st;q.oninput=function(){clearTimeout(st);st=setTimeout(function(){mq=q.value;load()},450)};
Array.prototype.forEach.call(document.querySelectorAll(".acts .btn"),function(b){b.onclick=async function(){
var o=rows[+b.getAttribute("data-i")],a=b.getAttribute("data-a");
if(a==="ban"&&!confirm("Blokir "+o.full_name+"? Dia tidak bisa mengirim data atau menarik saldo."))return;
try{await api("/api/members/act",{method:"POST",body:{user_id:o.user_id,action:a}});toast("Tersimpan");load()}catch(e){toast(e.message)}}})}

/* ---------- pengguna ---------- */
async function viewUsr(){
var d=await api("/api/users?q="+encodeURIComponent(uq)),rows=d.users||[];
var h='<input class="srch" id="uq" type="search" placeholder="Cari email pengguna" value="'+esc(uq)+'"><h2>'+d.total+' pengguna'+(d.total>rows.length?" (menampilkan "+rows.length+" terbaru)":"")+'</h2>';
if(!rows.length)h+='<div class="empty">Tidak ada pengguna ditemukan.</div>';
h+='<div class="lst">';
rows.forEach(function(u,i){
var pn=u.plan==="plus"?"Plus":(u.plan==="go"?"Go":"Gratis");
h+='<div class="oc" style="animation-delay:'+Math.min(i,8)*30+'ms"><div class="oh"><div class="av">'+esc((u.email||"?").charAt(0).toUpperCase())+'</div><div class="wh"><b>'+esc(u.email||"(tanpa email)")+'</b><small>Daftar '+fday(u.created_at)+(u.last_sign_in_at?" - aktif "+ago(u.last_sign_in_at):"")+'</small></div><span class="pill '+esc(u.plan)+'">'+pn+'</span></div>';
h+='<div class="note">'+(u.expires_at?"Paket berakhir "+fday(u.expires_at):"Tidak ada paket berbayar")+'</div>';
h+='<div class="acts"><button class="btn ghost sm" data-i="'+i+'">Atur paket</button></div></div>'});
h+='</div>';
$("main").innerHTML=h;
var q=$("uq"),st;q.oninput=function(){clearTimeout(st);st=setTimeout(function(){uq=q.value;load()},450)};
Array.prototype.forEach.call(document.querySelectorAll(".acts .btn"),function(b){b.onclick=function(){planModal(rows[+b.getAttribute("data-i")])}})}

function planModal(u){
var m=modal('<div class="cd"><h3>Atur paket</h3><p><b>'+esc(u.email)+'</b><br>Sekarang: '+(u.plan==="free"?"Gratis":(u.plan==="plus"?"Plus":"Go")+" sampai "+fday(u.expires_at))+'</p><label class="fld"><span>Paket</span><select id="mp"><option value="go">Go</option><option value="plus">Plus</option></select></label><label class="fld"><span>Lama (hari)</span><input id="md" type="number" min="1" max="365" value="30" inputmode="numeric"></label><div class="row"><button class="btn ghost" data-x="c">Batal</button><button class="btn ok" data-x="y">Beri paket</button></div>'+(u.plan!=="free"?'<button class="btn bad full" style="margin-top:8px" data-x="r">Cabut paket sekarang</button>':'')+'</div>');
m.querySelector('[data-x="c"]').onclick=function(){m.close()};
m.querySelector('[data-x="y"]').onclick=async function(){
var days=parseInt($("md").value,10);if(!(days>=1&&days<=365)){toast("Lama harus 1 sampai 365 hari");return}
this.disabled=true;
try{await api("/api/users/grant",{method:"POST",body:{user_id:u.id,email:u.email,plan:$("mp").value,days:days}});toast("Paket diberikan.");m.close();load()}
catch(e){toast(e.message);m.close()}};
var rv=m.querySelector('[data-x="r"]');
if(rv)rv.onclick=async function(){
this.disabled=true;
try{await api("/api/users/revoke",{method:"POST",body:{user_id:u.id,email:u.email}});toast("Paket dicabut.");m.close();load()}
catch(e){toast(e.message);m.close()}}}


/* ---------- peluncuran ---------- */
var lcT=null;
function wita(iso){var t=new Date(iso).getTime();if(isNaN(t))return "";var d=new Date(t+8*3600000);return d.getUTCFullYear()+"-"+p2(d.getUTCMonth()+1)+"-"+p2(d.getUTCDate())+"T"+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}
function parts(ms){if(ms<0)ms=0;var s=Math.floor(ms/1000);return {d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60}}
async function viewLaunch(){
clearInterval(lcT);
var d=await api("/api/launch"),off=new Date(d.now).getTime()-Date.now();
var h='<div class="lgrid"><div class="lc2"><h3>Pratinjau halaman peluncuran</h3><div class="sub">Begini tampilan hitung mundur di web utama.</div>';
h+='<div class="lpv"><svg class="lg1" viewBox="0 0 64 64" fill="none" stroke="url(#lg1)" stroke-width="3.4" stroke-linecap="round"><ellipse cx="32" cy="32" rx="26" ry="10"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="4.8" fill="url(#lg1)" stroke="none"/></svg><h4>ANDERLA AI</h4><div class="k">DILUNCURKAN KE GOOGLE DALAM</div><div class="cdn" id="pcd"></div><div class="fo">FOUNDER</div><div class="fn" id="pfn"></div><div class="lg2" id="plg"></div></div><div id="pst"></div></div>';
h+='<div class="lc2"><h3>Pengaturan</h3><div class="sub">Waktu memakai zona WITA.</div>';
h+='<div class="tg'+(d.enabled?" on":"")+'" id="ten"><div class="sw"></div><div><b>Kunci web sebelum peluncuran</b><small>Saat aktif, web hanya menampilkan hitung mundur sampai waktunya tiba.</small></div></div>';
h+='<label class="fld"><span>Waktu peluncuran (WITA)</span><input id="lat" type="datetime-local" value="'+esc(d.launch_at?wita(d.launch_at):"")+'"></label>';
h+='<label class="fld"><span>Nama founder</span><input id="lfo" maxlength="60" value="'+esc(d.founder)+'"></label>';
h+='<label class="fld"><span>Informasi hukum peluncuran</span><textarea id="llg" maxlength="1500">'+esc(d.legal)+'</textarea></label>';
h+='<div class="row2"><button class="btn" id="lsv">Simpan</button><button class="btn ghost" id="ltt">Uji coba 30 detik</button></div>';
h+='<div class="note" style="margin-top:10px">Uji coba mengunci web lalu meluncurkannya 30 detik dari sekarang, jadi kamu bisa melihat hitung mundur dan animasinya langsung. Setelah itu web kembali terbuka.</div>';
h+='<div class="row2" style="margin-top:10px"><button class="btn bad" id="lof">Buka kunci sekarang</button></div></div></div>';
$("main").innerHTML=h;
var on=d.enabled;
$("ten").onclick=function(){on=!on;this.classList.toggle("on",on)};
function draw(){
var at=$("lat").value?Date.parse($("lat").value+":00+08:00"):NaN;
$("pfn").textContent=$("lfo").value||"Andi Erlangga";$("plg").textContent=$("llg").value;
var now=Date.now()+off,box=$("pcd");
if(isNaN(at)){box.innerHTML='<div style="min-width:0;padding:9px 16px"><b style="font-size:15px">Belum diatur</b></div>';$("pst").innerHTML="";return}
var p=parts(at-now);
box.innerHTML=[["Hari",p.d],["Jam",p.h],["Menit",p.m],["Detik",p.s]].map(function(x){return '<div><b>'+p2(x[1])+'</b><small>'+x[0]+'</small></div>'}).join("");
var st=!on?'<span class="st2 c">Web terbuka (kunci mati)</span>':(at>now?'<span class="st2 a">Terkunci - menunggu peluncuran</span>':'<span class="st2 b">Sudah diluncurkan</span>');
$("pst").innerHTML=st}
draw();lcT=setInterval(function(){if(!$("pcd")){clearInterval(lcT);return}draw()},1000);
["lat","lfo","llg"].forEach(function(i){$(i).oninput=draw});
async function save(body,msg){
var bt=document.querySelectorAll("#lsv,#ltt,#lof");Array.prototype.forEach.call(bt,function(x){x.disabled=true});
try{await api("/api/launch",{method:"POST",body:body});toast(msg);viewLaunch()}
catch(e){toast(e.message);Array.prototype.forEach.call(bt,function(x){x.disabled=false})}}
function cur(){var v=$("lat").value;return {enabled:on,launch_at:v?new Date(Date.parse(v+":00+08:00")).toISOString():null,founder:$("lfo").value,legal:$("llg").value}}
$("lsv").onclick=function(){var c=cur();if(c.launch_at&&isNaN(Date.parse(c.launch_at))){toast("Waktu tidak valid");return}save(c,"Pengaturan peluncuran disimpan.")};
$("ltt").onclick=function(){var c=cur();c.enabled=true;c.test_seconds=30;save(c,"Uji coba dimulai. Buka web utama sekarang.")};
$("lof").onclick=function(){var c=cur();c.enabled=false;save(c,"Kunci dibuka. Web bisa diakses semua orang.")}}

/* ---------- catatan ---------- */
var LB={login:["🔑","Masuk ke admin"],login_gagal:["⚠️","Percobaan masuk gagal"],approve_order:["✅","Menyetujui pesanan"],reject_order:["⛔","Menolak pesanan"],update_launch:["🚀","Mengubah pengaturan peluncuran"],grant_plan:["🎁","Memberi paket manual"],revoke_plan:["🚫","Mencabut paket"]};
async function viewLog(){
var d=await api("/api/logs"),rows=d.logs||[],h='<h2>Catatan kegiatan</h2>';
if(!rows.length)h+='<div class="empty">Belum ada catatan.</div>';
rows.forEach(function(l,i){
var b=LB[l.action]||["•",esc(l.action)],dt=l.detail||{},ex="";
if(dt.email)ex+=" - "+esc(dt.email);
if(dt.plan)ex+=" - "+esc(dt.plan);
if(dt.days)ex+=" - "+esc(dt.days)+" hari";
if(dt.amount)ex+=" - "+rp(dt.amount);
if(dt.note)ex+=" - "+esc(dt.note);
h+='<div class="lg" style="animation-delay:'+Math.min(i,10)*30+'ms"><i>'+b[0]+'</i><div><b>'+b[1]+'</b><small>'+esc(l.actor)+ex+'<br>'+fdate(l.created_at)+'</small></div></div>'});
$("main").innerHTML=h}

(async function(){
try{var d=await api("/api/me");showApp(d.email)}catch(e){if(e.message!=="auth")showLogin()}})();
})();
</script>
</body>
</html>
`;
