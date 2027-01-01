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

// Aktivitas, error, lupa sandi dengan OTP
// Kode OTP dibuat dan dikirim oleh Supabase ke email pemilik akun. Admin tidak pernah melihat kodenya.

// Penyambung untuk admin versi lama (tanpa API_HOOKS / ADMIN_ADDON)
const API_HOOKS = [];
const ADMIN_ADDON = [];
function injectAddons(html) {
  if (!ADMIN_ADDON.length) return html;
  const tags = ADMIN_ADDON.map((c) => '<script nonce="__NONCE__">\n' + c + "\n</script>").join("\n");
  return html.replace("</body>", () => tags + "</body>");
}

const ADM63_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if ((p === "/api/lupa" || p === "/api/reset") && request.method === "POST") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    return p === "/api/lupa" ? adm63Lupa(request, env) : adm63Reset(request, env);
  }
  if (p === "/api/aktif" || p === "/api/galat" || p === "/api/otp") {
    if (request.method !== "GET") {
      if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("api:" + (request.headers.get("CF-Connecting-IP") || "x"), 120, 60000))
      return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    for (const hk of API_HOOKS) {
      const hr = await hk(request, env, url, a, out);
      if (hr) return hr;
    }
  }
  return ADM63_API0(request, env, url);
};

async function adm63Lupa(request, env) {
  const c = cfg(env);
  const ip = request.headers.get("CF-Connecting-IP") || "x";
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return send({ error: "Permintaan tidak valid" }, 400);
  }
  const email = String(b.email || "")
    .trim()
    .toLowerCase()
    .slice(0, 120);
  if (!hit("lupa:" + ip, 3, 600000) || !hit("lupae:" + email, 3, 600000))
    return send({ error: "Terlalu banyak permintaan. Coba lagi 10 menit lagi." }, 429);
  const generic = send({ ok: true });
  if (!email || !c.admins.includes(email)) return generic;
  try {
    await fetch(c.url + "/auth/v1/recover", {
      method: "POST",
      headers: { apikey: c.anon, "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    await writeLog(env, email, "minta_kode_reset", null);
  } catch (e) {}
  return generic;
}

async function adm63Reset(request, env) {
  const c = cfg(env);
  const ip = request.headers.get("CF-Connecting-IP") || "x";
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return send({ error: "Permintaan tidak valid" }, 400);
  }
  const email = String(b.email || "")
    .trim()
    .toLowerCase()
    .slice(0, 120);
  const kode = String(b.kode || "").replace(/\s+/g, "");
  const sandi = String(b.sandi || "");
  if (!hit("reset:" + ip, 6, 600000) || !hit("resete:" + email, 6, 600000))
    return send({ error: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." }, 429);
  const bad = send({ error: "Kode salah atau sudah kedaluwarsa" }, 400);
  if (!email || !c.admins.includes(email) || !/^[0-9]{6,10}$/.test(kode)) return bad;
  if (sandi.length < 10 || sandi.length > 100)
    return send({ error: "Kata sandi baru minimal 10 karakter" }, 400);
  try {
    const v = await fetch(c.url + "/auth/v1/verify", {
      method: "POST",
      headers: { apikey: c.anon, "Content-Type": "application/json" },
      body: JSON.stringify({ type: "recovery", email, token: kode }),
    });
    if (!v.ok) {
      await writeLog(env, email, "reset_gagal", null);
      return bad;
    }
    const d = await v.json();
    if (!d || !d.access_token) return bad;
    const u = await fetch(c.url + "/auth/v1/user", {
      method: "PUT",
      headers: {
        apikey: c.anon,
        Authorization: "Bearer " + d.access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: sandi }),
    });
    if (!u.ok) {
      let m = "";
      try {
        const j = await u.json();
        m = j.msg || j.message || "";
      } catch (e) {}
      return send(
        {
          error: /different/i.test(m)
            ? "Kata sandi baru harus berbeda dari yang lama"
            : "Kata sandi baru ditolak. Coba yang lebih kuat.",
        },
        400,
      );
    }
    await writeLog(env, email, "reset_sandi", null);
    return send({ ok: true });
  } catch (e) {
    return send({ error: "Tidak bisa terhubung ke server. Coba lagi." }, 502);
  }
}

function adm63Wita() {
  return Math.floor((Date.now() + 8 * 3600000) / 86400000) * 86400 - 8 * 3600;
}
async function adm63Q(env, sql, ...args) {
  if (!env.DB || typeof env.DB.prepare !== "function") return null;
  try {
    const st = env.DB.prepare(sql);
    const r = await (args.length ? st.bind(...args) : st).all();
    return (r && r.results) || [];
  } catch (e) {
    return [];
  }
}

API_HOOKS.push(async (request, env, url, a, out) => {
  const p = url.pathname;
  if (p === "/api/aktif" && request.method === "GET") {
    if (!env.DB) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    const now = Math.floor(Date.now() / 1000);
    const day = adm63Wita();
    const cnt = async (since) => {
      const r = await adm63Q(env, "SELECT COUNT(*) AS c FROM aktif WHERE last_at >= ?1", since);
      return r && r[0] ? r[0].c : 0;
    };
    const recent =
      (await adm63Q(env, "SELECT email, first_at, last_at FROM aktif ORDER BY last_at DESC LIMIT 40")) || [];
    const total = await adm63Q(env, "SELECT COUNT(*) AS c FROM aktif");
    const login = [];
    const r = await sbJson(env, "/auth/v1/admin/users?page=1&per_page=60");
    const list = r.ok && r.data && Array.isArray(r.data.users) ? r.data.users : [];
    list.forEach((u) =>
      login.push({
        email: u.email || "-",
        last_sign_in_at: u.last_sign_in_at || null,
        created_at: u.created_at || null,
        provider: (u.app_metadata && u.app_metadata.provider) || "email",
      }),
    );
    login.sort((x, y) => String(y.last_sign_in_at || "").localeCompare(String(x.last_sign_in_at || "")));
    return out({
      sekarang: now,
      online: await cnt(now - 600),
      hari_ini: await cnt(day),
      tujuh_hari: await cnt(now - 7 * 86400),
      total: total && total[0] ? total[0].c : 0,
      terbaru: recent,
      login: login.slice(0, 40),
      jumlah_akun: list.length,
    });
  }
  if (p === "/api/galat" && request.method === "GET") {
    if (!env.DB) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    const since = new Date(Date.now() + 8 * 3600000 - 6 * 86400000).toISOString().slice(0, 10);
    const errs =
      (await adm63Q(
        env,
        "SELECT kind, msg, page, n, last_at FROM err_log WHERE day >= ?1 ORDER BY last_at DESC LIMIT 50",
        since,
      )) || [];
    const ai =
      (await adm63Q(
        env,
        "SELECT day, provider, ok, fail FROM ai_stat WHERE day >= ?1 ORDER BY day DESC, ok DESC LIMIT 60",
        since,
      )) || [];
    const kr =
      (await adm63Q(env, "SELECT k, v FROM kv WHERE k LIKE 'krisis:%' ORDER BY k DESC LIMIT 7")) || [];
    let sb = 0;
    try {
      const h = await fetch(cfg(env).url + "/auth/v1/health", { headers: { apikey: cfg(env).anon } });
      sb = h.status;
    } catch (e) {}
    return out({
      errs,
      ai,
      krisis: kr.map((x) => ({ hari: String(x.k).slice(7), n: parseInt(x.v, 10) || 0 })),
      supabase: sb,
    });
  }
  if (p === "/api/otp" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    const email = String(b.email || "")
      .trim()
      .toLowerCase()
      .slice(0, 120);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out({ error: "Email tidak valid" }, 400);
    if (!hit("otp:" + a.email, 10, 600000))
      return out({ error: "Terlalu banyak permintaan. Tunggu sebentar." }, 429);
    let rr;
    try {
      rr = await fetch(cfg(env).url + "/auth/v1/recover", {
        method: "POST",
        headers: { apikey: cfg(env).anon, "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch (e) {
      return out({ error: "Tidak bisa terhubung ke Supabase" }, 502);
    }
    if (!rr.ok) return out({ error: "Gagal mengirim kode (" + rr.status + ")" }, 502);
    await writeLog(env, a.email, "kirim_kode_reset", { email });
    return out({ ok: true });
  }
  return null;
});

ADMIN_ADDON.push(`
(function(){
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function p2(n){return n<10?"0"+n:""+n}
function fdate(iso){var t=new Date(iso).getTime();if(isNaN(t))return "-";var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+" "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())+" WITA"}
function ago(iso){var s=(Date.now()-new Date(iso).getTime())/1000;if(isNaN(s))return "";if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" menit lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"}
var tt;function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},3000)}
async function api(path,opt){
opt=opt||{};opt.headers=Object.assign({"X-Admin":"1"},opt.headers||{});
if(opt.body&&typeof opt.body!=="string"){opt.body=JSON.stringify(opt.body);opt.headers["Content-Type"]="application/json"}
opt.credentials="same-origin";
var r=await fetch(path,opt),d={};
try{d=await r.json()}catch(e){}
if(r.status===401){location.reload();throw new Error("auth")}
if(!r.ok)throw new Error(d.error||"Gagal");
return d}
function modal(html){var o=document.createElement("div");o.className="r63";o.innerHTML='<div class="bx">'+html+'</div>';document.body.appendChild(o);o.close=function(){o.remove()};return o}
var st=document.createElement("style");
st.textContent=".pw63{position:relative;display:block}.pw63 input{width:100%;padding-right:46px}"
+".eye63{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:none;color:#9aa6d4;cursor:pointer;display:flex;align-items:center;justify-content:center}"
+".eye63 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".lupa63{display:block;margin:12px auto 0;background:none;border:0;color:#9db4ff;font-size:13.5px;cursor:pointer;text-decoration:underline}"
+".r63{position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(3,5,14,.82)}"
+".r63 .bx{width:min(94vw,380px);padding:22px;border-radius:20px;border:1px solid rgba(140,160,255,.25);background:#0e1226;color:#e8ecff}"
+".r63 h3{margin-bottom:6px}.r63 p{font-size:13px;color:#9aa6d4;margin-bottom:12px}.r63 .er{min-height:18px;margin-top:10px;font-size:13px;color:#ff8a8a}.r63 .okm{color:#6be3a6}"
+".a63g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 16px}.a63g div{padding:14px;border-radius:16px;border:1px solid rgba(140,160,255,.2);background:rgba(255,255,255,.03)}"
+".a63g b{display:block;font-size:24px}.a63g small{color:#9aa6d4;font-size:12px}"
+".r63row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:6px;border-radius:12px;border:1px solid rgba(140,160,255,.15);background:rgba(255,255,255,.03);font-size:13.5px}"
+".r63row small{display:block;color:#9aa6d4;font-size:12px}.r63row span{word-break:break-all}.dot63{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:#4cd08a}"
+".sec63{margin:16px 0 8px;font-size:15px;font-weight:700}.tabs .tb{font-size:10.5px;letter-spacing:-.2px;padding-left:4px;padding-right:4px}";
document.head.appendChild(st);

var OPEN='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var SHUT='<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.8 9.8 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function eye(inp){
if(!inp||inp.getAttribute("data-eye"))return;
inp.setAttribute("data-eye","1");
var w=document.createElement("span");w.className="pw63";
inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
var b=document.createElement("button");b.type="button";b.className="eye63";b.setAttribute("aria-label","Tampilkan sandi");b.innerHTML=OPEN;
b.onclick=function(){var show=inp.type==="password";inp.type=show?"text":"password";b.innerHTML=show?SHUT:OPEN;b.setAttribute("aria-label",show?"Sembunyikan sandi":"Tampilkan sandi")};
w.appendChild(b)}
function post(path,body){
return fetch(path,{method:"POST",headers:{"Content-Type":"application/json","X-Admin":"1"},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw new Error(j.error||"Gagal");return j})})}

function lupa(){
var o=document.createElement("div");o.className="r63";
o.innerHTML='<div class="bx"><h3>Lupa kata sandi</h3><p id="r63p">Masukkan email admin. Sistem mengirim kode acak ke email itu.</p>'
+'<label class="fld" id="r63e"><span>Email admin</span><input id="r63em" type="email" inputmode="email" autocomplete="username"></label>'
+'<div id="r63k" style="display:none"><label class="fld"><span>Kode dari email</span><input id="r63kd" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label>'
+'<label class="fld"><span>Kata sandi baru (min. 10 karakter)</span><input id="r63n" type="password" autocomplete="new-password"></label>'
+'<label class="fld"><span>Ulangi kata sandi baru</span><input id="r63u" type="password" autocomplete="new-password"></label></div>'
+'<button class="btn full" id="r63go" type="button">Kirim kode</button><button class="lupa63" id="r63x" type="button">Batal</button><div class="er" id="r63er"></div></div>';
document.body.appendChild(o);
eye($("r63n"));eye($("r63u"));
var step=1,go=$("r63go"),er=$("r63er");
function msg(t,ok){er.textContent=t||"";er.className="er"+(ok?" okm":"")}
$("r63x").onclick=function(){o.remove()};
go.onclick=async function(){
msg("");go.disabled=true;
try{
if(step===1){
await post("/api/lupa",{email:$("r63em").value});
step=2;$("r63k").style.display="block";$("r63e").style.display="none";
$("r63p").textContent="Jika email itu terdaftar sebagai admin, kode sudah dikirim. Kode berlaku sebentar.";
go.textContent="Simpan sandi baru";msg("Cek kotak masuk (dan folder spam).",true)}
else{
var n=$("r63n").value;
if(n!==$("r63u").value){msg("Kata sandi baru tidak sama");return}
await post("/api/reset",{email:$("r63em").value,kode:$("r63kd").value,sandi:n});
msg("Berhasil. Silakan masuk dengan sandi baru.",true);go.style.display="none";
$("r63x").textContent="Tutup";var em=$("em");if(em)em.value=$("r63em").value}
}catch(e){msg(e.message)}finally{go.disabled=false}}}

function enhanceLogin(){
var pw=$("pw"),lb=$("lb");
if(pw)eye(pw);
if(lb&&!$("lupa63")){var a=document.createElement("button");a.type="button";a.id="lupa63";a.className="lupa63";a.textContent="Lupa kata sandi?";a.onclick=lupa;lb.parentNode.insertBefore(a,lb.nextSibling)}}
enhanceLogin();

function box(n,l){return '<div><b>'+n+'</b><small>'+l+'</small></div>'}
function sdt(s){return fdate(new Date(s*1000).toISOString())+" - "+ago(new Date(s*1000).toISOString())}
async function viewAkt(){
var d=await api("/api/aktif");
var h='<h2>Aktivitas pengguna</h2><div class="a63g">'+box(d.online,"Online sekarang (10 menit)")+box(d.hari_ini,"Aktif hari ini")+box(d.tujuh_hari,"Aktif 7 hari")+box(d.jumlah_akun,"Akun terdaftar")+'</div>';
h+='<div class="sec63">Terakhir aktif</div>';
if(!d.terbaru.length)h+='<div class="empty">Belum ada data. Data muncul setelah pengguna memakai web.</div>';
d.terbaru.forEach(function(u){
var on=d.sekarang-u.last_at<600;
h+='<div class="r63row"><span>'+(on?'<i class="dot63"></i>':'')+esc(u.email||"(tanpa email)")+'<small>'+sdt(u.last_at)+'</small></span></div>'});
h+='<div class="sec63">Login terakhir</div>';
d.login.forEach(function(u,i){
h+='<div class="r63row"><span>'+esc(u.email)+'<small>'+(u.last_sign_in_at?fdate(u.last_sign_in_at)+" - "+ago(u.last_sign_in_at):"belum pernah login")+' - '+esc(u.provider)+'</small></span>'
+(u.provider==="email"?'<button class="btn ghost sm" data-i="'+i+'">Kirim kode reset</button>':'')+'</div>'});
h+='<div class="note">Kode reset dikirim langsung oleh sistem ke email pengguna. Admin tidak bisa melihat kodenya.</div>';
put(h);
Array.prototype.forEach.call(document.querySelectorAll(".r63row .btn"),function(b){b.onclick=function(){
var u=d.login[+b.getAttribute("data-i")];
var r=modal('<h3>Kirim kode reset sandi</h3><p>Sistem mengirim kode acak ke '+esc(u.email)+'. Admin tidak melihat kodenya.</p><button class="btn full" data-x="y" type="button">Kirim</button><button class="lupa63" data-x="c" type="button">Batal</button>');
r.querySelector('[data-x="c"]').onclick=function(){r.close()};
r.querySelector('[data-x="y"]').onclick=async function(){this.disabled=true;
try{await api("/api/otp",{method:"POST",body:{email:u.email}});toast("Kode dikirim ke email pengguna");r.close()}catch(e){toast(e.message);r.close()}}}})}

async function viewGalat(){
var d=await api("/api/galat");
var h='<h2>Error dan kesehatan</h2><div class="a63g">'+box(d.supabase===200?"Hidup":"Bermasalah ("+d.supabase+")","Supabase")+box(d.errs.length,"Jenis error 7 hari")+'</div>';
h+='<div class="sec63">Pemakaian model AI</div>';
if(!d.ai.length)h+='<div class="empty">Belum ada data.</div>';
d.ai.forEach(function(x){h+='<div class="r63row"><span>'+esc(x.provider)+'<small>'+esc(x.day)+'</small></span><span>berhasil '+x.ok+' - gagal '+x.fail+'</span></div>'});
h+='<div class="sec63">Pesan krisis terdeteksi (hanya jumlah)</div>';
if(!d.krisis.length)h+='<div class="empty">Belum ada.</div>';
d.krisis.forEach(function(x){h+='<div class="r63row"><span>'+esc(x.hari)+'</span><span>'+x.n+' kali</span></div>'});
h+='<div class="sec63">Error terbaru</div>';
if(!d.errs.length)h+='<div class="empty">Tidak ada error tercatat.</div>';
d.errs.forEach(function(x){h+='<div class="r63row"><span>'+esc(x.msg)+'<small>'+esc(x.kind)+' - '+esc(x.page||"-")+' - '+sdt(x.last_at)+'</small></span><span>'+x.n+'x</span></div>'});
put(h)}

var mine={akt:["Aktivitas",'<svg viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',viewAkt],gal:["Error",'<svg viewBox="0 0 24 24"><path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5M12 18h.01"/></svg>',viewGalat]};
var cur=null;
function cont(){var c=$("main63");if(!c){c=document.createElement("div");c.id="main63";c.className="wrap";c.style.display="none";$("main").parentNode.insertBefore(c,$("main").nextSibling)}return c}
function put(h){cont().innerHTML=h}
function leave(){cur=null;var c=$("main63");if(c)c.style.display="none";var m=$("main");if(m)m.style.display=""}
async function show(k){
cur=k;
Array.prototype.forEach.call(document.querySelectorAll(".tb,.nv[data-t]"),function(x){x.classList.toggle("on",x.getAttribute("data-t")===k)});
var ttl=$("ttl");if(ttl)ttl.textContent=mine[k][0];
$("main").style.display="none";var c=cont();c.style.display="block";c.innerHTML='<div class="empty">Memuat...</div>';
try{await mine[k][2]()}catch(e){if(e.message!=="auth")c.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}
function addTabs(){
var tbs=document.querySelectorAll(".tabs .tb"),nvs=document.querySelectorAll(".nv[data-t]");
var lt=tbs[tbs.length-1],ln=nvs[nvs.length-1];
Object.keys(mine).forEach(function(k){
if(lt){var b=lt.cloneNode(false);b.className="tb";b.setAttribute("data-t",k);b.innerHTML=mine[k][1]+mine[k][0];b.onclick=function(){show(k)};lt.parentNode.appendChild(b)}
if(ln){var n=ln.cloneNode(false);n.className="nv";n.setAttribute("data-t",k);n.innerHTML=mine[k][1]+mine[k][0];n.onclick=function(){show(k)};ln.parentNode.insertBefore(n,ln.nextSibling);ln=n}})}
addTabs();
document.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target.closest(".tb,.nv[data-t]"):null;
if(t&&!mine[t.getAttribute("data-t")])leave();
else if(e.target&&e.target.closest&&e.target.closest("#rf")&&cur)show(cur)},true);
})();
`);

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

// Pusat Keamanan (tampilan)
ADMIN_ADDON.push(`
(function(){
if(window.__sek81)return;window.__sek81=1;
var $=function(i){return document.getElementById(i)};
var GRUP="https://chat.whatsapp.com/LINK_GRUP";
var HOME=[-5.14,119.41];
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function p2(n){return n<10?"0"+n:""+n}
function wita(sec){return new Date(sec*1000+8*3600000)}
function fjam(sec){var d=wita(sec);return p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())+":"+p2(d.getUTCSeconds())}
function ftgl(sec){var d=wita(sec);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+" "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())+" WITA"}
function ago(sec){var s=Math.floor(Date.now()/1000)-sec;if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" menit lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"}
var RG=null;try{RG=new Intl.DisplayNames(["id"],{type:"region"})}catch(e){}
function negara(c){if(!c)return "";try{return RG?(RG.of(c)||c):c}catch(e){return c}}
function lokasi(x){var a=[];if(x.city)a.push(x.city);if(x.country)a.push(negara(x.country));return a.join(", ")||"lokasi tidak diketahui"}
function maskIp(ip){ip=String(ip||"");if(ip.indexOf(".")>0){var p=ip.split(".");p[3]="xxx";return p.join(".")}if(ip.indexOf(":")>0){var q=ip.split(":");return q.slice(0,3).join(":")+":xxxx"}return ip}
var SV=["","RENDAH","SEDANG","TINGGI","KRITIS"],SC=["","#35c8ff","#ffb020","#ff7a45","#ff2638"];
var IC={
sek:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'};
var css=document.createElement("style");
css.textContent=""
+".tabs{padding:6px 10px calc(env(safe-area-inset-bottom) + 6px)}"
+".tabs div{gap:2px}"
+".tabs .tb{min-width:0;height:56px;padding:0 2px;font-size:11px;letter-spacing:0;white-space:nowrap;gap:4px;border-radius:14px}"
+".tabs .tb svg{width:22px;height:22px;stroke-width:1.8}"
+".tabs .tb.hid81{display:none}"
+".tabs .tb.on{background:linear-gradient(180deg,rgba(110,162,255,.22),rgba(110,162,255,.06));box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}"
+".tb .dt81,.nv .dt81{position:absolute;top:7px;left:calc(50% + 8px);width:9px;height:9px;border-radius:50%;background:#ff2638;box-shadow:0 0 0 2px #0a0f1e;display:none}"
+".nv .dt81{position:static;margin-left:auto;display:none}"
+"body.al81 .dt81{display:block;animation:bl81 .9s ease-in-out infinite}"
+".sh81{position:fixed;left:0;right:0;top:0;bottom:0;z-index:25;background:rgba(3,5,14,.6);display:flex;align-items:flex-end;justify-content:center}"
+".sh81 .bx{width:min(100%,520px);padding:16px 14px calc(env(safe-area-inset-bottom) + 84px);border-radius:24px 24px 0 0;background:#0e1530;border:1px solid var(--line);animation:up81 .25s both}"
+"@keyframes up81{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}"
+".sh81 h4{margin:0 0 12px;font-size:13px;letter-spacing:.14em;color:var(--mut);text-transform:uppercase}"
+".sh81 .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}"
+".sh81 .gr button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 6px;border-radius:16px;border:1px solid var(--line);background:#121a38;color:var(--fg);font-size:12.5px;cursor:pointer}"
+".sh81 .gr button.on{border-color:var(--ac);background:#1a2447}"
+".sh81 .gr svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+"#fr81{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9998;pointer-events:none;display:none;border:5px solid #ff2638;box-shadow:inset 0 0 70px rgba(255,38,56,.6)}"
+"body.al81 #fr81{display:block;animation:bl81 .9s ease-in-out infinite}"
+"@keyframes bl81{0%,100%{opacity:1}50%{opacity:.12}}"
+"#bn81{position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top) + 10px);z-index:9999;display:none;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#7a0a16,#c2152a);color:#fff;border:1px solid rgba(255,255,255,.35);box-shadow:0 10px 40px rgba(255,38,56,.45)}"
+"body.al81 #bn81{display:block}body.sek81 #bn81{display:none}"
+"#bn81 b{display:block;font-size:15px;letter-spacing:.04em}#bn81 span{display:block;font-size:13px;opacity:.92;margin:2px 0 10px}"
+"#bn81 .r{display:flex;gap:8px;flex-wrap:wrap}#bn81 button{height:36px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.45);background:rgba(0,0,0,.25);color:#fff;font-size:13px;font-weight:600;cursor:pointer}"
+".s81{--g:#35e0a1;--r:#ff2638;--a:#ffb020;--c:#35c8ff;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}"
+".s81 .hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;padding:18px 16px;margin:6px 0 12px;border-radius:20px;border:1px solid rgba(53,224,161,.35);background:radial-gradient(120% 140% at 0% 0%,rgba(53,224,161,.16),rgba(10,15,30,.2) 60%),#0b1226}"
+".s81 .hero.waspada{border-color:rgba(255,176,32,.45);background:radial-gradient(120% 140% at 0% 0%,rgba(255,176,32,.16),rgba(10,15,30,.2) 60%),#0b1226}"
+".s81 .hero.bahaya{border-color:rgba(255,38,56,.65);background:radial-gradient(120% 140% at 0% 0%,rgba(255,38,56,.28),rgba(10,15,30,.2) 60%),#0b1226}"
+".s81 .ring{flex:none;width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--g);border:2px solid currentColor;box-shadow:0 0 0 0 currentColor;animation:pl81 2s infinite}"
+".s81 .hero.waspada .ring{color:var(--a)}.s81 .hero.bahaya .ring{color:var(--r);animation-duration:.9s}"
+"@keyframes pl81{0%{box-shadow:0 0 0 0 rgba(53,224,161,.45)}100%{box-shadow:0 0 0 16px rgba(53,224,161,0)}}"
+".s81 .ring svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+".s81 .hero small{display:block;font-size:10.5px;letter-spacing:.2em;color:var(--mut)}"
+".s81 .hero h2{margin:4px 0 2px;font-size:22px;letter-spacing:.06em;color:var(--g)}.s81 .hero.waspada h2{color:var(--a)}.s81 .hero.bahaya h2{color:var(--r)}"
+".s81 .hero p{margin:0;font-size:12px;color:var(--mut);font-family:system-ui,sans-serif}"
+".s81 .kp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}"
+".s81 .kp div{padding:13px 14px;border-radius:16px;border:1px solid rgba(53,200,255,.18);background:#0c1430}"
+".s81 .kp b{display:block;font-size:26px;font-variant-numeric:tabular-nums}.s81 .kp small{display:block;margin-top:2px;font-size:10.5px;letter-spacing:.12em;color:var(--mut);text-transform:uppercase}"
+".s81 .kp .rd b{color:var(--r)}.s81 .kp .am b{color:var(--a)}.s81 .kp .gn b{color:var(--g)}"
+".s81 .cd{padding:14px;margin-bottom:12px;border-radius:18px;border:1px solid rgba(53,200,255,.18);background:#0b1228}"
+".s81 .cd h3{margin:0 0 10px;font-size:11.5px;letter-spacing:.18em;color:var(--c);text-transform:uppercase;display:flex;align-items:center;gap:8px}"
+".s81 .cd h3:before{content:'';width:7px;height:7px;border-radius:50%;background:var(--g);box-shadow:0 0 8px var(--g)}"
+".s81 canvas{display:block;width:100%;border-radius:12px;background:#070c1c;border:1px solid rgba(53,200,255,.12)}"
+".s81 .lg{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:11px;color:var(--mut)}.s81 .lg i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}"
+".s81 .loc{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px dashed rgba(255,255,255,.08);font-size:12px}"
+".s81 .loc span:last-child{color:var(--mut);white-space:nowrap}"
+".s81 .sc{margin:14px 2px 8px;font-size:11.5px;letter-spacing:.18em;color:var(--mut);text-transform:uppercase}"
+".s81 .inc{position:relative;padding:13px 14px;margin-bottom:10px;border-radius:16px;border:1px solid rgba(255,255,255,.1);border-left:4px solid var(--sc);background:#0c1430}"
+".s81 .inc.selesai{opacity:.55}"
+".s81 .inc.alarm{animation:bd81 1s ease-in-out infinite}"
+"@keyframes bd81{0%,100%{box-shadow:0 0 0 0 rgba(255,38,56,0)}50%{box-shadow:0 0 18px 2px rgba(255,38,56,.55)}}"
+".s81 .inc .hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}"
+".s81 .tg{padding:2px 8px;border-radius:6px;font-size:10px;font-weight:700;letter-spacing:.1em;color:#05070f;background:var(--sc)}"
+".s81 .inc b{font-size:13.5px;font-family:system-ui,sans-serif}.s81 .inc small{display:block;color:var(--mut);font-size:11px;margin-top:2px}"
+".s81 .inc .mt{margin:8px 0;font-size:12px;color:#c9d2f5;word-break:break-all}"
+".s81 .inc .ac{display:flex;gap:6px;flex-wrap:wrap}"
+".s81 .bt{height:34px;padding:0 12px;border-radius:10px;border:1px solid rgba(53,200,255,.35);background:rgba(53,200,255,.08);color:#d8e6ff;font:inherit;font-size:12px;cursor:pointer}"
+".s81 .bt.rd{border-color:rgba(255,38,56,.55);background:rgba(255,38,56,.12);color:#ffb3ba}.s81 .bt.gn{border-color:rgba(53,224,161,.5);background:rgba(53,224,161,.1);color:#aef0d4}"
+".s81 select.bt{padding:0 8px}"
+".s81 .term{max-height:230px;overflow:auto;font-size:11.5px;line-height:1.7;color:#8ff0c8;background:#050913;border-radius:12px;padding:10px;border:1px solid rgba(53,224,161,.15)}"
+".s81 .term .b{color:#ff8a94}.s81 .term .o{color:#8ff0c8}.s81 .term .t{color:#6f7da8}"
+".s81 .none{padding:18px;text-align:center;color:var(--mut);font-size:12.5px;font-family:system-ui,sans-serif}"
+".s81 .row2{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 16px}"
+".m81{position:fixed;left:0;top:0;right:0;bottom:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,5,14,.82)}"
+".m81 .bx{width:min(100%,420px);max-height:90vh;overflow:auto;padding:18px;border-radius:20px;background:#0e1530;border:1px solid rgba(53,200,255,.3);color:#e8ecff}"
+".m81 h3{margin:0 0 8px;font-size:16px}.m81 p{margin:0 0 10px;font-size:12.5px;color:#9aa6d4;line-height:1.5}"
+".m81 textarea{width:100%;box-sizing:border-box;min-height:230px;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:#070c1c;color:#d8e6ff;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;resize:vertical}"
+".m81 .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.m81 .r button{flex:1;min-width:120px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#18224a;color:#fff;font-size:13px;font-weight:600;cursor:pointer}"
+".m81 .r .wa{background:#1f9d55;border-color:transparent}";
document.head.appendChild(css);
var fr=document.createElement("div");fr.id="fr81";document.body.appendChild(fr);
var bn=document.createElement("div");bn.id="bn81";bn.innerHTML='<b id="bt81">BAHAYA</b><span id="bs81"></span><div class="r"><button type="button" id="bl81">Lihat</button><button type="button" id="bd81">Diamkan</button><button type="button" id="bm81">Bisukan</button></div>';
document.body.appendChild(bn);

/* ---------- suara alarm ---------- */
var AC=null,muted=false,alT=0,tlT=0,ST=null,cur=false,lastJ="",titleOrig=document.title;
try{muted=localStorage.getItem("adm81mute")==="1"}catch(e){}
function audio(){
if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
if(AC&&AC.state==="suspended"){try{AC.resume()}catch(e){}}
return AC}
["click","touchstart","keydown"].forEach(function(ev){document.addEventListener(ev,audio,{passive:true})});
function tik(){
var c=AC;if(!c||c.state!=="running")return false;
for(var i=0;i<4;i++){
var t=c.currentTime+i*0.16,o=c.createOscillator(),g=c.createGain();
o.type="square";o.frequency.value=1900;
g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.22,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+0.07);
o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+0.09)}
return true}
function getar(){try{if(navigator.vibrate)navigator.vibrate([120,80,120,80,120])}catch(e){}}
function alarmOn(on){
document.body.classList.toggle("al81",!!on);
clearInterval(alT);clearInterval(tlT);
if(on){
var k=function(){if(!muted){tik();getar()}};
k();alT=setInterval(k,1500);
var f=false;tlT=setInterval(function(){f=!f;document.title=f?"(!) BAHAYA - Anderla Admin":titleOrig},900)}
else document.title=titleOrig}
function setMute(m){muted=m;try{localStorage.setItem("adm81mute",m?"1":"0")}catch(e){}$("bm81").textContent=m?"Bunyikan":"Bisukan";var x=$("bz81");if(x)x.textContent=m?"Bunyi alarm: MATI":"Bunyi alarm: AKTIF"}
$("bm81").textContent=muted?"Bunyikan":"Bisukan";

/* ---------- komunikasi ---------- */
async function api(path,opt){
opt=opt||{};opt.headers=Object.assign({"X-Admin":"1"},opt.headers||{});
if(opt.body&&typeof opt.body!=="string"){opt.body=JSON.stringify(opt.body);opt.headers["Content-Type"]="application/json"}
opt.credentials="same-origin";
var r=await fetch(path,opt),d={};try{d=await r.json()}catch(e){}
if(!r.ok)throw new Error(d.error||"Gagal ("+r.status+")");
return d}
function aksi(b){return api("/api/sec/aksi",{method:"POST",body:b})}
var toastT;function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove("on")},3000)}

/* ---------- peta ---------- */
var POLY=[
[-168,66,-156,71,-125,70,-95,72,-85,70,-82,66,-94,60,-93,57,-85,55,-80,52,-78,62,-68,59,-62,57,-56,52,-60,48,-66,45,-70,43,-74,40,-76,36,-81,31,-80,26,-84,30,-90,29,-94,29,-97,26,-97,22,-95,19,-91,19,-87,21,-88,16,-84,15,-83,11,-80,9,-78,9,-80,7,-83,8,-86,12,-92,14,-96,16,-101,18,-105,20,-110,27,-113,31,-115,30,-112,25,-117,32,-121,35,-124,40,-124,47,-128,51,-133,56,-140,60,-148,61,-153,58,-160,56,-164,60,-166,62],
[-55,60,-44,60,-40,65,-22,70,-20,76,-30,83,-60,82,-72,78,-60,70,-52,65],
[-118,70,-105,73,-100,70,-110,68],[-80,73,-65,68,-62,66,-75,64,-90,70],
[-77,8,-72,12,-63,10,-55,6,-50,0,-44,-2,-35,-5,-35,-9,-39,-15,-41,-22,-48,-26,-53,-34,-58,-38,-62,-41,-65,-45,-68,-50,-69,-54,-74,-52,-74,-45,-73,-37,-71,-30,-70,-18,-76,-14,-81,-6,-80,-2,-78,2],
[-17,21,-13,28,-6,35,10,37,11,33,20,31,32,31,34,28,38,20,43,12,51,12,48,5,40,-3,40,-11,35,-20,33,-26,28,-33,20,-35,18,-32,14,-23,12,-14,13,-6,9,-1,9,4,4,6,-4,5,-8,4,-13,8,-17,14],
[-9,37,-9,43,-2,44,-4,48,2,51,5,53,8,55,10,58,5,59,5,62,14,68,25,71,31,70,40,67,44,68,60,69,70,73,80,73,100,77,112,74,130,72,150,71,170,70,180,68,180,65,170,60,163,58,156,51,150,59,143,59,137,54,140,48,135,43,130,42,129,35,126,35,126,38,122,40,118,39,122,37,120,32,122,30,120,26,116,22,110,21,108,17,108,13,106,9,104,9,101,13,100,8,103,1,101,3,98,9,98,16,94,17,92,22,88,22,85,20,80,15,78,8,73,17,72,21,67,24,62,25,57,26,56,27,50,30,48,30,50,26,56,26,56,24,59,22,52,16,43,13,39,21,35,28,34,31,36,36,30,36,27,37,26,40,24,38,22,36,20,39,19,42,16,41,18,40,16,38,12,42,9,44,6,43,3,43,0,39,-1,37,-5,36],
[-5,50,1,51,2,53,-2,56,-3,58.5,-6,58,-5,55,-3,54,-5,52],[-10,52,-6,52,-6,55,-9,54],[-24,64,-14,64,-14,66,-22,66],
[130,33,135,34,140,35,141,39,142,41,140,40,139,38,136,36,132,35],[140,42,145,43,145,45,142,45],[120,22,122,25,121,25],
[95,5.5,98,4,104,-1,106,-5.5,104,-5.8,100,-2,96,2],[105.5,-6.5,108,-6.5,111,-6.5,114.5,-7.5,114,-8.7,110,-8,106,-7],
[109,1.5,110,-1,111,-3,114,-4,116,-3.5,117,1,119,5,116,7,113,3.5],[119,-5,120,-3,119,0,121,1,125,1.5,123,0,122,-1,123,-4,121,-4.5],
[131,-1,135,-3,138,-8,141,-9,150,-10,147,-6,145,-4,141,-2.5,135,-1],[115,-8.5,119,-8.5,123,-9,127,-8.5,124,-10,119,-9.5],
[120,18,122,18,122,14,124,13,121,13],[122,8,126,9,126,6,124,6],
[114,-22,122,-18,130,-12,136,-12,137,-16,142,-11,146,-19,153,-25,153,-30,150,-37,145,-39,140,-38,135,-34,131,-31,124,-33,115,-34,115,-30],
[145,-41,148,-41,147,-43],[172,-34,178,-38,175,-41,173,-41],[172,-41,174,-42,171,-46,167,-46],[44,-25,47,-25,50,-15,49,-12,44,-17]];
var LAND=null;
function inPoly(x,y,p){var c=false;for(var i=0,j=p.length-2;i<p.length;j=i,i+=2){var xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c}
function land(){
if(LAND)return LAND;LAND=[];
for(var la=82;la>=-58;la-=3.2)for(var lo=-178;lo<=178;lo+=3.2){
for(var k=0;k<POLY.length;k++){if(inPoly(lo,la,POLY[k])){LAND.push([lo,la]);break}}}
return LAND}
var MAPREQ=0;
function drawMap(cv,geo){
if(!cv)return;
var W=cv.clientWidth||320,H=Math.round(W*0.5),dpr=Math.min(2,window.devicePixelRatio||1);
cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+"px";
var g=cv.getContext("2d");g.scale(dpr,dpr);
var px=function(lo){return (lo+180)/360*W},py=function(la){return (82-la)/140*H};
var dots=land(),pts=geo.filter(function(x){return x.lat!=null&&x.lon!=null});
var id=++MAPREQ,t0=Date.now();
function frame(){
if(id!==MAPREQ||!document.body.contains(cv))return;
var t=(Date.now()-t0)/1000;
g.clearRect(0,0,W,H);
g.fillStyle="rgba(53,200,255,.28)";
for(var i=0;i<dots.length;i++){g.beginPath();g.arc(px(dots[i][0]),py(dots[i][1]),1.15,0,6.283);g.fill()}
var hx=px(HOME[1]),hy=py(HOME[0]);
pts.forEach(function(p,i){
var x=px(p.lon),y=py(p.lat),bad=p.bad>0,col=bad?"255,38,56":"53,224,161";
if(bad){
var cx=(x+hx)/2,cy=Math.min(y,hy)-Math.abs(x-hx)*0.28-8;
g.strokeStyle="rgba(255,38,56,.35)";g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,hx,hy);g.stroke();
var u=((t*0.35+i*0.13)%1),a=1-u,bx=a*a*x+2*a*u*cx+u*u*hx,by=a*a*y+2*a*u*cy+u*u*hy;
g.fillStyle="rgba(255,120,130,.95)";g.beginPath();g.arc(bx,by,2.2,0,6.283);g.fill()}
var r=3+Math.min(5,Math.log(1+p.n)*1.1),pu=(t*0.9+i*0.2)%1;
g.strokeStyle="rgba("+col+","+(0.7*(1-pu))+")";g.lineWidth=1.4;g.beginPath();g.arc(x,y,r+pu*13,0,6.283);g.stroke();
g.fillStyle="rgba("+col+",.95)";g.beginPath();g.arc(x,y,r,0,6.283);g.fill()});
var hp=(t*0.7)%1;
g.strokeStyle="rgba(53,200,255,"+(0.8*(1-hp))+")";g.lineWidth=1.4;g.beginPath();g.arc(hx,hy,4+hp*14,0,6.283);g.stroke();
g.fillStyle="#35c8ff";g.beginPath();g.arc(hx,hy,3.6,0,6.283);g.fill();
g.fillStyle="rgba(200,225,255,.9)";g.font="10px ui-monospace,monospace";g.fillText("ANDERLA",Math.min(W-52,hx+7),hy-6);
requestAnimationFrame(frame)}
frame()}

/* ---------- laporan ---------- */
var SARAN={
"Brute force login admin":["Blokir IP penyerang (tombol Blokir IP).","Pastikan kata sandi admin panjang dan unik; ganti lewat Lupa kata sandi bila ragu.","Cek Catatan kegiatan: apakah ada login berhasil dari IP yang sama.","Aktifkan batas percobaan login di Supabase (Authentication > Rate Limits)."],
"Menebak banyak akun admin":["Blokir IP penyerang.","Pastikan ADMIN_EMAILS hanya berisi email yang memang perlu.","Pertimbangkan membatasi akses admin lewat Cloudflare Access atau daftar IP."],
"Login admin berhasil setelah banyak kegagalan":["Anggap kata sandi bocor: ganti kata sandi admin SEKARANG.","Cabut semua sesi admin (Supabase > Authentication > Users).","Periksa Catatan kegiatan: apa saja yang dilakukan setelah login itu.","Blokir IP terkait."],
"Login admin dari negara baru":["Pastikan itu benar kamu (VPN atau jaringan baru).","Jika bukan: ganti kata sandi, cabut sesi, dan blokir IP."],
"Probing API admin tanpa izin":["Blokir IP.","Pertimbangkan aturan Cloudflare WAF untuk jalur /api/."],
"Pemindaian celah situs":["Blokir IP.","Aktifkan Bot Fight Mode dan Managed Rules di Cloudflare.","Pastikan tidak ada berkas atau rute sensitif yang terbuka."],
"Menebak kode peluncuran":["Ganti Secret LAUNCH_BYPASS sekarang.","Blokir IP."],
"Banjir permintaan (DoS)":["Nyalakan Under Attack Mode di Cloudflare bila berlanjut.","Blokir IP atau ASN penyerang.","Turunkan sementara jatah akun baru."],
"Pendaftaran akun massal":["Aktifkan CAPTCHA/Turnstile di Supabase Authentication.","Batasi pendaftaran per IP.","Tinjau dan hapus akun palsu di Supabase."]};
function saran(k){
if(k.indexOf("SIMULASI")===0)return ["Ini hanya simulasi untuk uji alarm. Tidak ada tindakan."];
for(var s in SARAN){if(k.indexOf(s)===0)return SARAN[s]}
return ["Periksa kejadian di Catatan kegiatan.","Blokir IP bila terbukti berbahaya."]}
function laporan(i){
var L=["LAPORAN INSIDEN KEAMANAN - ANDERLA AI","",
"No. Insiden : SEC-"+String(10000+i.id).slice(1),
"Waktu       : "+ftgl(i.at),
"Jenis       : "+i.kind,
"Tingkat     : "+SV[i.sev],
"Sumber      : "+(i.ip&&i.ip!=="-"?maskIp(i.ip)+" ("+lokasi(i)+")":"banyak sumber / tidak ada IP"),
"Jumlah      : "+i.n+" kejadian",
"Status      : "+i.status.toUpperCase(),
"Tindakan otomatis: alarm admin menyala dan kejadian dicatat"];
if(i.note)L.push("Catatan admin: "+i.note);
L.push("","Saran penanganan untuk Tim IT:");
saran(i.kind).forEach(function(s,k){L.push((k+1)+". "+s)});
L.push("","(Dibuat otomatis oleh Pusat Keamanan Anderla AI)");
return L.join(String.fromCharCode(10))}
function modal(html){var o=document.createElement("div");o.className="m81";o.innerHTML='<div class="bx">'+html+'</div>';document.body.appendChild(o);o.close=function(){o.remove()};return o}
function lapor(i){
var tx=laporan(i);
var o=modal('<h3>Laporan siap kirim</h3><p>Ketuk Kirim ke WhatsApp lalu pilih grup Tim IT. Alamat IP sengaja disamarkan di laporan.</p><textarea id="tx81" readonly></textarea><div class="r"><button class="wa" type="button" id="kw81">Kirim ke WhatsApp</button><button type="button" id="ks81">Salin</button><button type="button" id="kg81">Buka grup Tim IT</button><button type="button" id="kx81">Tutup</button></div>');
$("tx81").value=tx;
$("kw81").onclick=function(){window.open("https://wa.me/?text="+encodeURIComponent(tx),"_blank")};
$("ks81").onclick=function(){try{navigator.clipboard.writeText(tx);toast("Laporan disalin")}catch(e){$("tx81").select();toast("Tekan lama untuk menyalin")}};
$("kg81").onclick=function(){window.open(GRUP,"_blank")};
$("kx81").onclick=function(){o.close()}}
function catatan(i){
var o=modal('<h3>Catatan penanganan</h3><p>Tulis hasil riset atau perbaikan Tim IT.</p><textarea id="cn81" maxlength="500" style="min-height:120px"></textarea><div class="r"><button type="button" id="cs81">Simpan</button><button type="button" id="cx81">Batal</button></div>');
$("cn81").value=i.note||"";
$("cx81").onclick=function(){o.close()};
$("cs81").onclick=async function(){try{await aksi({aksi:"catatan",id:i.id,note:$("cn81").value});o.close();toast("Catatan disimpan");poll(true)}catch(e){toast(e.message)}}}
function blokir(i){
var o=modal('<h3>Blokir IP '+esc(i.ip)+'</h3><p>Alamat ini tidak bisa lagi masuk ke web admin. Pilih lama blokir.</p><div class="r"><button type="button" data-j="1">1 jam</button><button type="button" data-j="24">24 jam</button><button type="button" data-j="168">7 hari</button><button type="button" id="bx81">Batal</button></div>');
$("bx81").onclick=function(){o.close()};
Array.prototype.forEach.call(o.querySelectorAll("[data-j]"),function(b){b.onclick=async function(){
try{await aksi({aksi:"blokir",ip:i.ip,jam:+b.getAttribute("data-j"),alasan:i.kind});o.close();toast("IP diblokir");poll(true)}catch(e){toast(e.message);o.close()}}})}

/* ---------- halaman ---------- */
function bars(b){
var mx=1;b.forEach(function(x){if(x.n>mx)mx=x.n});
var s='<svg viewBox="0 0 240 70" width="100%" height="70" preserveAspectRatio="none">';
b.forEach(function(x,i){
var h=Math.max(2,x.n/mx*60),hb=x.n?x.bad/x.n*h:0;
s+='<rect x="'+(i*10+1)+'" y="'+(66-h)+'" width="8" height="'+h+'" rx="2" fill="#35e0a1" opacity=".55"/>';
if(hb>0)s+='<rect x="'+(i*10+1)+'" y="'+(66-hb)+'" width="8" height="'+hb+'" rx="2" fill="#ff2638"/>'});
return s+'</svg><div class="lg"><span><i style="background:#35e0a1"></i>Normal</span><span><i style="background:#ff2638"></i>Mencurigakan</span><span>24 jam terakhir &rarr; sekarang</span></div>'}
function incHtml(i){
var al=i.status==="baru"&&!i.ack&&i.sev>=3;
var h='<div class="inc '+i.status+(al?" alarm":"")+'" style="--sc:'+SC[i.sev]+'"><div class="hd"><span class="tg">'+SV[i.sev]+'</span><b>'+esc(i.kind)+'</b></div>'
+'<small>SEC-'+String(10000+i.id).slice(1)+' &middot; '+ago(i.last_at)+' &middot; mulai '+ftgl(i.at)+'</small>'
+'<div class="mt">'+(i.ip&&i.ip!=="-"?esc(i.ip)+' &middot; '+esc(lokasi(i))+' &middot; ':'')+esc(i.n)+' kejadian'+(i.note?'<br>Catatan: '+esc(i.note):'')+'</div>'
+'<div class="ac"><select class="bt" data-id="'+i.id+'" data-a="st"><option value="baru"'+(i.status==="baru"?" selected":"")+'>Baru</option><option value="ditangani"'+(i.status==="ditangani"?" selected":"")+'>Ditangani</option><option value="selesai"'+(i.status==="selesai"?" selected":"")+'>Selesai</option></select>'
+'<button class="bt gn" data-id="'+i.id+'" data-a="lp" type="button">Laporan WA</button>'
+'<button class="bt" data-id="'+i.id+'" data-a="cn" type="button">Catatan</button>'
+(i.ip&&i.ip!=="-"&&i.sim!==1?'<button class="bt rd" data-id="'+i.id+'" data-a="bl" type="button">Blokir IP</button>':'')
+(al?'<button class="bt" data-id="'+i.id+'" data-a="ak" type="button">Diamkan alarm</button>':'')+'</div></div>';
return h}
var KL={login_ok:["o","login admin berhasil"],login_gagal:["b","login admin GAGAL"],login_banjir:["b","login admin dibatasi (terlalu sering)"],api_ditolak:["b","akses API ditolak"],pindai:["b","pemindaian rute situs"],bypass_salah:["b","tebak kode peluncuran"],banjir:["b","banjir permintaan"]};
function render(){
var d=ST;if(!d)return;
var c=$("main81");if(!c||c.style.display==="none")return;
var L=d.level,T={aman:["SISTEM AMAN","Tidak ada ancaman aktif. Pemantauan berjalan."],waspada:["WASPADA","Ada kejadian mencurigakan, belum mendesak."],bahaya:["BAHAYA","Ada ancaman yang perlu ditangani segera."]}[L];
var h='<div class="s81"><div class="hero '+L+'"><div class="ring">'+IC.sek+'</div><div><small>PUSAT KEAMANAN &middot; PANTAU 24 JAM</small><h2>'+T[0]+'</h2><p>'+T[1]+' <span id="ts81">Diperbarui '+fjam(d.now)+'</span></p></div></div>'
+'<div class="kp"><div class="'+(d.open?"rd":"gn")+'"><b>'+d.open+'</b><small>Insiden terbuka</small></div><div class="'+(d.gagal?"am":"gn")+'"><b>'+d.gagal+'</b><small>Login gagal 24 jam</small></div><div><b>'+d.ip_unik+'</b><small>IP unik 24 jam</small></div><div><b>'+d.blokir.length+'</b><small>IP diblokir</small></div></div>';
h+='<div class="cd"><h3>Peta ancaman</h3><canvas id="mp81"></canvas><div class="lg"><span><i style="background:#ff2638"></i>Mencurigakan</span><span><i style="background:#35e0a1"></i>Normal</span><span><i style="background:#35c8ff"></i>Server Anderla</span></div>';
var gg=d.geo.slice().sort(function(a,b){return b.bad-a.bad||b.n-a.n}).slice(0,6);
if(!gg.length)h+='<div class="none">Belum ada kejadian yang tercatat dengan lokasi.</div>';
gg.forEach(function(x){h+='<div class="loc"><span>'+esc(lokasi(x))+'</span><span>'+x.n+' aktivitas &middot; '+x.bad+' curiga</span></div>'});
h+='</div>';
h+='<div class="cd"><h3>Aktivitas 24 jam</h3>'+bars(d.bars)+'</div>';
h+='<div class="sc">Insiden ('+d.incidents.length+')</div>';
if(!d.incidents.length)h+='<div class="cd"><div class="none">Belum ada insiden. Sistem akan membuatnya otomatis bila ada serangan.</div></div>';
d.incidents.forEach(function(i){h+=incHtml(i)});
h+='<div class="sc">Log langsung</div><div class="cd"><div class="term">';
if(!d.feed.length)h+='<span class="t">menunggu kejadian...</span>';
d.feed.forEach(function(f){var k=KL[f.kind]||["o",f.kind];h+='<div><span class="t">'+fjam(f.at)+'</span> <span class="'+k[0]+'">'+esc(k[1])+'</span> '+esc(f.ip)+' '+esc(f.country||"")+(f.actor?' <span class="t">'+esc(f.actor)+'</span>':'')+'</div>'});
h+='</div></div>';
if(d.blokir.length){h+='<div class="sc">IP diblokir</div><div class="cd">';d.blokir.forEach(function(b){h+='<div class="loc"><span>'+esc(b.ip)+'</span><span>sampai '+ftgl(b.until)+' <button class="bt" data-ip="'+esc(b.ip)+'" data-a="ub" type="button">Buka</button></span></div>'});h+='</div>'}
var sn={};d.sensors.forEach(function(s){sn[s.kind]=s.n});
h+='<div class="sc">Sensor</div><div class="cd"><div class="loc"><span>Login web admin</span><span style="color:#35e0a1">AKTIF</span></div><div class="loc"><span>Pendaftaran akun massal</span><span style="color:#35e0a1">AKTIF</span></div><div class="loc"><span>Pemindaian / tebak kode / banjir di web utama</span><span style="color:'+((sn.pindai||sn.bypass_salah||sn.banjir)?"#35e0a1":"#ffb020")+'">'+((sn.pindai||sn.bypass_salah||sn.banjir)?"AKTIF":"belum terpasang (langkah 82)")+'</span></div></div>';
h+='<div class="row2"><button class="bt" id="bz81" type="button">'+(muted?"Bunyi alarm: MATI":"Bunyi alarm: AKTIF")+'</button><button class="bt rd" id="bs81x" type="button">Uji alarm (simulasi)</button><button class="bt" id="bh81" type="button">Hapus simulasi</button><button class="bt gn" id="bg81" type="button">Buka grup Tim IT</button></div></div>';
c.innerHTML=h;
drawMap($("mp81"),d.geo);
$("bz81").onclick=function(){setMute(!muted);audio()};
$("bs81x").onclick=async function(){audio();try{await aksi({aksi:"tes"});poll(true)}catch(e){toast(e.message)}};
$("bh81").onclick=async function(){try{await aksi({aksi:"hapus_simulasi"});poll(true)}catch(e){toast(e.message)}};
$("bg81").onclick=function(){window.open(GRUP,"_blank")};
Array.prototype.forEach.call(c.querySelectorAll("[data-a]"),function(b){
var a=b.getAttribute("data-a"),id=+b.getAttribute("data-id"),i=d.incidents.filter(function(x){return x.id===id})[0];
if(a==="st")b.onchange=async function(){try{await aksi({aksi:"status",id:id,status:b.value});poll(true)}catch(e){toast(e.message)}};
else b.onclick=async function(){
try{
if(a==="lp"&&i)lapor(i);
else if(a==="cn"&&i)catatan(i);
else if(a==="bl"&&i)blokir(i);
else if(a==="ak"){await aksi({aksi:"ack",id:id});poll(true)}
else if(a==="ub"){await aksi({aksi:"buka_blokir",ip:b.getAttribute("data-ip")});poll(true)}
}catch(e){toast(e.message)}}})}

/* ---------- pemantauan 24 jam ---------- */
function bannerUi(d){
var on=!!(d&&d.alarm);
var was=document.body.classList.contains("al81");
if(on!==was)alarmOn(on);
if(on){
var x=d.alarm_items[0],mo=d.alarm_items.length>1?" (+"+(d.alarm_items.length-1)+" lainnya)":"";
$("bt81").textContent="BAHAYA: "+(SV[x.sev]||"")+" - "+x.kind;
$("bs81").textContent=(x.ip&&x.ip!=="-"?x.ip+" - "+negara(x.country):"banyak sumber")+" - "+x.n+" kejadian"+mo+(AC&&AC.state==="running"||muted?"":" - ketuk layar untuk mengaktifkan bunyi")}}
async function poll(force){
var app=$("app");if(!app||app.classList.contains("hide"))return;
try{
var d=await api("/api/sec/status");
ST=d;bannerUi(d);
var j=JSON.stringify([d.level,d.incidents,d.blokir,d.bars,d.geo,d.feed,d.gagal,d.ip_unik,d.open]);
if(cur&&(force||j!==lastJ)){
var ae=document.activeElement,c=$("main81");
if(force||!(ae&&c&&c.contains(ae)&&/INPUT|TEXTAREA/.test(ae.tagName))){lastJ=j;render()}}
else if(cur){var t=$("ts81");if(t)t.textContent="Diperbarui "+fjam(d.now)}
}catch(e){if(cur){var c2=$("main81");if(c2&&!ST)c2.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}}
setInterval(function(){poll(false)},10000);
setTimeout(function(){poll(true)},1500);
$("bl81").onclick=function(){bukaSek()};
$("bd81").onclick=async function(){try{await aksi({aksi:"ack_semua"});poll(true)}catch(e){toast(e.message)}};
$("bm81").onclick=function(){setMute(!muted);audio()};

/* ---------- tab Keamanan + navigasi ---------- */
function cont(){var c=$("main81");if(!c){c=document.createElement("div");c.id="main81";c.className="wrap";c.style.display="none";$("main").parentNode.insertBefore(c,$("main").nextSibling)}return c}
function allTabs(){return Array.prototype.slice.call(document.querySelectorAll(".tabs .tb,.nv[data-t]"))}
function bukaSek(){
cur=true;lastJ="";document.body.classList.add("sek81");
allTabs().forEach(function(x){x.classList.toggle("on",x.getAttribute("data-t")==="sek")});
var tt=$("ttl");if(tt)tt.textContent="Keamanan";
var m63=$("main63");if(m63)m63.style.display="none";
$("main").style.display="none";var c=cont();c.style.display="block";
if(ST)render();else c.innerHTML='<div class="empty">Memuat...</div>';
poll(true);syncMore();window.scrollTo(0,0)}
function tutupSek(){cur=false;document.body.classList.remove("sek81");var c=$("main81");if(c)c.style.display="none"}
var PRIM=["sum","ord","usr","sek"];
function buatTab(){
var tb=document.querySelector('.tabs .tb[data-t="usr"]'),nv=document.querySelector('.nv[data-t="usr"]');
if(tb&&!document.querySelector('.tabs .tb[data-t="sek"]')){
var b=tb.cloneNode(false);b.className="tb";b.setAttribute("data-t","sek");b.innerHTML=IC.sek+'Keamanan<i class="dt81"></i>';b.onclick=bukaSek;
tb.parentNode.insertBefore(b,tb.nextSibling)}
if(nv&&!document.querySelector('.nv[data-t="sek"]')){
var n=nv.cloneNode(false);n.className="nv";n.setAttribute("data-t","sek");n.innerHTML=IC.sek+'Keamanan<i class="dt81"></i>';n.onclick=bukaSek;
nv.parentNode.insertBefore(n,nv.nextSibling)}}
function rapikan(){
var bar=document.querySelector(".tabs div");if(!bar||bar.querySelector(".more81"))return;
Array.prototype.forEach.call(bar.querySelectorAll(".tb"),function(t){if(PRIM.indexOf(t.getAttribute("data-t"))<0)t.classList.add("hid81")});
var m=document.createElement("button");m.type="button";m.className="tb more81";m.innerHTML=IC.more+"Lainnya";
m.onclick=function(){sheet()};bar.appendChild(m);
new MutationObserver(syncMore).observe(bar,{subtree:true,attributes:true,attributeFilter:["class"]})}
function syncMore(){
var m=document.querySelector(".more81");if(!m)return;
var on=false;Array.prototype.forEach.call(document.querySelectorAll(".tabs .tb.hid81"),function(t){if(t.classList.contains("on"))on=true});
m.classList.toggle("on",on)}
function sheet(){
if(document.querySelector(".sh81"))return;
var o=document.createElement("div");o.className="sh81";
var h='<div class="bx"><h4>Menu lainnya</h4><div class="gr">';
var hid=Array.prototype.slice.call(document.querySelectorAll(".tabs .tb.hid81"));
hid.forEach(function(t,i){h+='<button type="button" data-i="'+i+'" class="'+(t.classList.contains("on")?"on":"")+'">'+t.innerHTML.replace(/<span[^>]*class="bd[^>]*>.*?<[/]span>/g,"")+"</button>"});
h+='</div></div>';o.innerHTML=h;document.body.appendChild(o);
o.onclick=function(e){if(e.target===o)o.remove()};
Array.prototype.forEach.call(o.querySelectorAll("[data-i]"),function(b){b.onclick=function(){o.remove();hid[+b.getAttribute("data-i")].click()}})}
document.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target.closest(".tb,.nv[data-t]"):null;
if(t&&!t.classList.contains("more81")&&t.getAttribute("data-t")!=="sek"&&cur)tutupSek();
else if(e.target&&e.target.closest&&e.target.closest("#rf")&&cur)bukaSek()},true);
buatTab();rapikan();
setTimeout(function(){buatTab();rapikan()},1200);
})();
`);

// Tombol blokir di log
(function () {
  var P = [
    [
      "css",
      `.s81 .term .t{color:#6f7da8}"`,
      `.s81 .term .t{color:#6f7da8}"
+".s81 .lb81{margin-left:8px;padding:3px 12px;border-radius:9px;border:1px solid rgba(255,90,110,.6);background:rgba(255,38,56,.14);color:#ff9aa5;font:inherit;font-size:12px}.s81 .lb81:active{background:rgba(255,38,56,.3)}.s81 .term .bl{color:#ff8a94}"`,
    ],
    [
      "baris",
      `d.feed.forEach(function(f){var k=KL[f.kind]||["o",f.kind];`,
      `var BL81={};d.blokir.forEach(function(x){BL81[x.ip]=1});d.feed.forEach(function(f){var k=KL[f.kind]||["o",f.kind];`,
    ],
    [
      "tombol",
      `esc(f.ip)+' '+esc(f.country||"")+(f.actor`,
      `esc(f.ip)+' '+esc(f.country||"")+(f.ip&&f.ip!=="-"&&f.ip!=="x"?(BL81[f.ip]?' <span class="bl">[diblokir]</span>':' <button class="lb81" type="button" data-ip="'+esc(f.ip)+'" data-k="'+esc(f.kind)+'">Blokir</button>'):"")+(f.actor`,
    ],
    [
      "klik",
      `function blokir(i){`,
      `document.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest(".lb81"):null;if(b){e.preventDefault();blokir({ip:b.getAttribute("data-ip"),kind:b.getAttribute("data-k")||"log"})}});
function blokir(i){`,
    ],
    [
      "teks",
      `Alamat ini tidak bisa lagi masuk ke web admin. Pilih lama blokir.`,
      `Alamat ini tidak bisa lagi membuka web admin maupun web utama Anderla AI. Pilih lama blokir.`,
    ],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("lb81") >= 0) continue;
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    ADMIN_ADDON[i] = t;
    ok++;
  }
  if (!ok) ADMIN_ADDON.push("console.warn('langkah87d gagal: " + bad.join(",") + "')");
})();

// Arsip keamanan dan blokir bot
// 1) Insiden berstatus Ditangani/Selesai pindah ke halaman Arsip keamanan (menu Lainnya), lengkap dengan lognya.
// 2) Halaman Keamanan hanya menampilkan insiden baru.
// 3) IP yang memindai celah situs, menebak kode peluncuran, memprobing API admin, atau membanjiri permintaan diblokir otomatis 24 jam
//    (kecuali IP yang pernah berhasil login admin). Bisa dibuka lagi dari daftar IP diblokir.
const SEC88_AUTO = [
  "Pemindaian celah situs",
  "Menebak kode peluncuran",
  "Probing API admin tanpa izin",
  "Banjir permintaan (DoS)",
];
const SEC88_UP0 = secUpsert;
// @ts-ignore
secUpsert = async function (env, x) {
  await SEC88_UP0(env, x);
  try {
    const db = secDb(env);
    if (!db || !x || !x.ip || x.ip === "-" || !secIpOk(x.ip) || SEC88_AUTO.indexOf(x.kind) < 0) return;
    const now = secNow();
    const ok = await db
      .prepare("SELECT 1 AS y FROM sec_events WHERE ip = ?1 AND kind = 'login_ok' LIMIT 1")
      .bind(x.ip)
      .first();
    if (ok) return;
    const had = await db.prepare("SELECT until FROM sec_block WHERE ip = ?1").bind(x.ip).first();
    if (had && had.until > now) return;
    await db
      .prepare(
        "INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET until = ?2, reason = ?3, at = ?4",
      )
      .bind(x.ip, now + 86400, ("Blokir otomatis: " + x.kind).slice(0, 120), now)
      .run();
    SEC_BLK.delete(x.ip);
    await db
      .prepare(
        "INSERT INTO sec_events (at, kind, ip, country, city, lat, lon, actor, detail) VALUES (?1,'blokir_otomatis',?2,?3,?4,?5,?6,'',?7)",
      )
      .bind(
        now,
        x.ip,
        x.country || "",
        x.city || "",
        x.lat == null ? null : x.lat,
        x.lon == null ? null : x.lon,
        String(x.kind).slice(0, 100),
      )
      .run();
  } catch (e) {}
};
const SEC88_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if (p === "/api/sec/arsip" || p === "/api/sec/jejak") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    const ip = request.headers.get("CF-Connecting-IP") || "x";
    if (!hit("sec:" + ip, 200, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    const db = secDb(env);
    if (!db) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    try {
      await secInit(db);
      if (p === "/api/sec/arsip") {
        const r = await db
          .prepare(
            "SELECT id, at, last_at, kind, sev, ip, country, city, lat, lon, n, status, ack, note, sim FROM sec_incidents WHERE status IN ('ditangani','selesai') ORDER BY last_at DESC LIMIT 200",
          )
          .all();
        return out({ arsip: (r && r.results) || [] });
      }
      const q = url.searchParams,
        tip = String(q.get("ip") || "");
      const n = (v) => {
        const x = parseInt(v, 10);
        return isFinite(x) ? x : 0;
      };
      if (!secIpOk(tip)) return out({ events: [] });
      const r = await db
        .prepare(
          "SELECT at, kind, country, actor, detail FROM sec_events WHERE ip = ?1 AND at BETWEEN ?2 AND ?3 ORDER BY at DESC LIMIT 80",
        )
        .bind(tip, n(q.get("a")), n(q.get("b")))
        .all();
      return out({ events: (r && r.results) || [] });
    } catch (e) {
      return out({ error: "Gagal memuat arsip" }, 500);
    }
  }
  return SEC88_API0(request, env, url);
};
(function () {
  var P = [
    [
      "inc1",
      `var L=d.level,T=`,
      `var INC=d.incidents.filter(function(i){return i.status==="baru"}),OPN=INC.length,L=d.alarm?"bahaya":(INC.some(function(i){return i.sev>=2})?"waspada":"aman"),T=`,
    ],
    ["kpi", `(d.open?"rd":"gn")+'"><b>'+d.open+'</b>`, `(OPN?"rd":"gn")+'"><b>'+OPN+'</b>`],
    [
      "inc2",
      `h+='<div class="sc">Insiden ('+d.incidents.length+')</div>';`,
      `h+='<div class="sc">Insiden baru ('+INC.length+')</div>';`,
    ],
    [
      "inc3",
      `if(!d.incidents.length)h+='<div class="cd"><div class="none">Belum ada insiden. Sistem akan membuatnya otomatis bila ada serangan.</div></div>';`,
      `if(!INC.length)h+='<div class="cd"><div class="none">Tidak ada insiden baru. Yang sudah ditangani ada di Arsip keamanan (menu Lainnya).</div></div>';`,
    ],
    ["inc4", `d.incidents.forEach(function(i){h+=incHtml(i)});`, `INC.forEach(function(i){h+=incHtml(i)});`],
    [
      "fd1",
      `h+='<div class="sc">Log langsung</div>`,
      `var AI88={},OI88={};d.incidents.forEach(function(i){if(i.status==="baru")OI88[i.ip]=1;else AI88[i.ip]=Math.max(AI88[i.ip]||0,i.last_at)});var FD=d.feed.filter(function(f){return !(AI88[f.ip]&&!OI88[f.ip]&&f.at<=AI88[f.ip]+60)});h+='<div class="sc">Log langsung</div>`,
    ],
    [
      "fd2",
      `if(!d.feed.length)h+='<span class="t">menunggu kejadian...</span>';`,
      `if(!FD.length)h+='<span class="t">tidak ada kejadian baru...</span>';`,
    ],
    ["fd3", `d.feed.forEach(function(f){`, `FD.forEach(function(f){`],
    [
      "kl",
      `banjir:["b","banjir permintaan"]}`,
      `banjir:["b","banjir permintaan"],blokir_otomatis:["o","IP diblokir otomatis"]}`,
    ],
    [
      "rnd",
      `var c=$("main81");if(!c||c.style.display==="none")return;`,
      `var c=$("main81");if(!c||c.style.display==="none")return;if(VW88==="arsip"){renderArs();return}`,
    ],
    ["buka", `function bukaSek(){`, `function bukaSek(keep){if(keep!==true)VW88="";`],
    [
      "judul",
      `if(tt)tt.textContent="Keamanan";`,
      `if(tt)tt.textContent=VW88==="arsip"?"Arsip keamanan":"Keamanan";`,
    ],
    ["rf", `closest("#rf")&&cur)bukaSek()`, `closest("#rf")&&cur)bukaSek(VW88==="arsip")`],
    ["tutup", `function tutupSek(){cur=false;`, `function tutupSek(){VW88="";cur=false;`],
    [
      "sheet",
      `h+='</div></div>';o.innerHTML=h;document.body.appendChild(o);`,
      `h+='<button type="button" data-ar="1">'+ARCI88+'Arsip keamanan</button></div></div>';o.innerHTML=h;document.body.appendChild(o);var ab=o.querySelector("[data-ar]");if(ab)ab.onclick=function(){o.remove();bukaArs()};`,
    ],
    [
      "toast",
      `status:b.value});poll(true)}`,
      `status:b.value});if(b.value!=="baru")toast("Dipindah ke Arsip keamanan (menu Lainnya)");poll(true)}`,
    ],
    [
      "kode",
      `var PRIM=["sum","ord","usr","sek"];`,
      `var VW88="",ARD88=null,ARJ88="",ARF88="all",ARX88={};
var ARCI88='<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg>';
function bukaArs(){VW88="arsip";ARD88=null;ARJ88="";ARX88={};bukaSek(true);var tt=$("ttl");if(tt)tt.textContent="Arsip keamanan"}
async function loadArs(){
try{var r=await api("/api/sec/arsip");var j=JSON.stringify(r.arsip);if(j!==ARJ88){ARJ88=j;ARD88=r.arsip;drawArs()}}
catch(e){if(!ARD88&&VW88==="arsip"){var c=$("main81");if(c)c.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}}
function renderArs(){
if(!ARD88){var c=$("main81");if(c)c.innerHTML='<div class="empty">Memuat arsip...</div>'}else drawArs();
loadArs()}
function chip88(k,t){return '<button type="button" class="ch88'+(ARF88===k?' on':'')+'" data-f="'+k+'">'+t+'</button>'}
function logHtml88(i){
var e=ARX88[i.id],h='<div class="term lg88">';
if(e==="x")h+='<span class="t">memuat...</span>';
else if(!e.length)h+='<span class="t">tidak ada log tersimpan untuk insiden ini (log dihapus otomatis setelah 90 hari).</span>';
else e.forEach(function(f){var k=KL[f.kind]||["o",f.kind];h+='<div><span class="t">'+ftgl(f.at)+'</span> <span class="'+k[0]+'">'+esc(k[1])+'</span>'+(f.detail?' <span class="t">'+esc(f.detail)+'</span>':'')+'</div>'});
return h+'</div>'}
function arsHtml(i){
var h='<div class="inc '+i.status+'" style="--sc:'+SC[i.sev]+'"><div class="hd"><span class="tg">'+SV[i.sev]+'</span><b>'+esc(i.kind)+'</b></div>'
+'<small>SEC-'+String(10000+i.id).slice(1)+' &middot; '+(i.status==="selesai"?"Selesai":"Ditangani")+' &middot; terakhir '+ftgl(i.last_at)+'</small>'
+'<div class="mt">'+(i.ip&&i.ip!=="-"?esc(i.ip)+' &middot; '+esc(lokasi(i))+' &middot; ':'')+esc(i.n)+' kejadian'+(i.note?'<br>Catatan: '+esc(i.note):'')+'</div>'
+'<div class="ac"><button class="bt" data-a="lg" data-id="'+i.id+'" type="button">'+(ARX88[i.id]?'Tutup log':'Lihat log')+'</button>'
+'<button class="bt" data-a="bk" data-id="'+i.id+'" type="button">Buka kembali</button>'
+(i.ip&&i.ip!=="-"&&i.sim!==1?'<button class="bt rd" data-a="bl" data-id="'+i.id+'" type="button">Blokir IP</button>':'')+'</div>';
if(ARX88[i.id])h+=logHtml88(i);
return h+'</div>'}
function drawArs(){
var c=$("main81");if(!c||c.style.display==="none"||VW88!=="arsip")return;
var L=ARD88||[],sh=L.filter(function(i){return ARF88==="all"||i.status===ARF88});
var nd=L.filter(function(i){return i.status==="ditangani"}).length,ns=L.length-nd;
var h='<div class="s81"><div class="hero aman"><div class="ring">'+ARCI88+'</div><div><small>ARSIP KEAMANAN</small><h2>'+L.length+' INSIDEN</h2><p>Insiden yang sudah ditangani atau selesai disimpan di sini, lengkap dengan lognya.</p></div></div>';
h+='<div class="fl88">'+chip88("all","Semua ("+L.length+")")+chip88("ditangani","Ditangani ("+nd+")")+chip88("selesai","Selesai ("+ns+")")+'</div>';
if(!sh.length)h+='<div class="cd"><div class="none">Belum ada insiden di arsip.</div></div>';
sh.forEach(function(i){h+=arsHtml(i)});
h+='</div>';c.innerHTML=h;bindArs(c)}
function bindArs(c){
Array.prototype.forEach.call(c.querySelectorAll(".ch88"),function(b){b.onclick=function(){ARF88=b.getAttribute("data-f");drawArs()}});
Array.prototype.forEach.call(c.querySelectorAll(".bt[data-a]"),function(b){b.onclick=async function(){
var a=b.getAttribute("data-a"),id=+b.getAttribute("data-id"),i=(ARD88||[]).filter(function(x){return x.id===id})[0];if(!i)return;
try{
if(a==="lg"){if(ARX88[id]){delete ARX88[id];drawArs();return}ARX88[id]="x";drawArs();var r=await api("/api/sec/jejak?ip="+encodeURIComponent(i.ip)+"&a="+(i.at-600)+"&b="+(i.last_at+600));ARX88[id]=r.events||[];drawArs()}
else if(a==="bk"){await aksi({aksi:"status",id:id,status:"baru"});toast("Insiden dibuka kembali");ARJ88="";poll(true);loadArs()}
else if(a==="bl")blokir(i)
}catch(e){delete ARX88[id];toast(e.message)}}})}
var PRIM=["sum","ord","usr","sek"];`,
    ],
    [
      "css",
      `.s81 .term .t{color:#6f7da8}"`,
      `.s81 .term .t{color:#6f7da8}"
+".s81 .fl88{display:flex;gap:8px;overflow-x:auto;margin:6px 0 4px}.s81 .ch88{flex:none;padding:8px 14px;border-radius:99px;border:1px solid var(--line);background:#121a38;color:var(--fg);font:inherit;font-size:12.5px}.s81 .ch88.on{border-color:var(--ac);background:#1a2447}.s81 .lg88{margin-top:10px;max-height:240px;overflow:auto;font-size:12px;line-height:1.6}.sh81 .gr button svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"`,
    ],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("bukaArs") >= 0) continue;
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    ADMIN_ADDON[i] = t;
    ok++;
  }
  if (!ok) ADMIN_ADDON.push("console.warn('langkah88 gagal: " + bad.join(",") + "')");
})();

// Tata letak halaman keamanan
ADMIN_ADDON.push(`(function(){if(window.__sek89)return;window.__sek89=1;
var C="";
C+=".s81{padding-bottom:calc(env(safe-area-inset-bottom) + 120px)}";
C+=".s81 .sc{margin:22px 4px 10px}";
C+=".s81 .cd{padding:14px 14px;margin-bottom:16px}";
C+=".s81 .kp{gap:12px;margin-bottom:16px}";
C+=".s81 .hero{margin:8px 0 16px}";
C+=".s81 .inc{padding:14px 14px 12px;margin-bottom:14px}";
C+=".s81 .inc .hd{gap:8px;margin-bottom:4px}";
C+=".s81 .inc .mt{margin:10px 0 12px;line-height:1.5}";
C+=".s81 .inc .ac{display:grid;grid-template-columns:1fr 1fr;gap:8px}";
C+=".s81 .inc .ac .bt,.s81 .inc .ac select{width:100%;min-width:0;height:38px;box-sizing:border-box}";
C+=".s81 .inc .ac>:last-child:nth-child(odd){grid-column:1/-1}";
C+=".s81 .loc{align-items:flex-start;gap:12px;padding:10px 0;line-height:1.45}";
C+=".s81 .loc:last-child{border-bottom:0}";
C+=".s81 .loc span:first-child{flex:1 1 auto;min-width:0}";
C+=".s81 .loc span:last-child{flex:none;white-space:nowrap;font-weight:700;text-align:right}";
C+=".s81 .term{max-height:300px;padding:6px 10px;line-height:1.5}";
C+=".s81 .term>div{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:9px 0;border-bottom:1px dashed rgba(255,255,255,.08)}";
C+=".s81 .term>div:last-child{border-bottom:0}";
C+=".s81 .lb81{margin-left:auto}.s81 .term .bl{margin-left:auto;font-size:11px}";
C+=".s81 .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 24px}";
C+=".s81 .row2 .bt{width:100%;height:44px;padding:0 8px;font-size:12.5px}";
C+="#tt81,.toast81,.tst81{bottom:calc(env(safe-area-inset-bottom) + 96px)}";
var st=document.createElement("style");st.id="css89";st.textContent=C;document.head.appendChild(st);
})();`);

// Peta ancaman dan panel Cloudflare
let SEC93_CF = { t: 0, d: null };
async function sec93Gql(env, query, vars) {
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.CF_API_TOKEN,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables: vars }),
  });
  let j = null;
  try {
    j = await r.json();
  } catch (e) {}
  if (!r.ok && !j) throw new Error("HTTP " + r.status);
  if (j && j.errors && j.errors.length) throw new Error(String(j.errors[0].message || "error").slice(0, 160));
  const z = j && j.data && j.data.viewer && j.data.viewer.zones && j.data.viewer.zones[0];
  if (!z) throw new Error("Zone tidak ditemukan. Periksa CF_ZONE_ID dan izin token.");
  return z;
}
async function sec93Cf(env, db) {
  const now = Date.now();
  if (SEC93_CF.d && now - SEC93_CF.t < 55000) return SEC93_CF.d;
  const end = new Date(now).toISOString().replace(/\.\d+Z$/, "Z");
  const start = new Date(now - 86400000).toISOString().replace(/\.\d+Z$/, "Z");
  const vars = { z: String(env.CF_ZONE_ID), a: start, b: end };
  const out = { ok: true, total: 0, fw: { n: 0, actions: {}, ips: [] }, top: [], e1: "", e2: "" };
  try {
    const z = await sec93Gql(
      env,
      "query($z:string,$a:Time,$b:Time){viewer{zones(filter:{zoneTag:$z}){fw:firewallEventsAdaptive(filter:{datetime_geq:$a,datetime_leq:$b},limit:300,orderBy:[datetime_DESC]){action clientIP clientCountryName clientRequestPath datetime source}}}}",
      vars,
    );
    const ev = z.fw || [];
    out.fw.n = ev.length;
    const m = {};
    const hourAgo = now - 3600000;
    ev.forEach((e) => {
      out.fw.actions[e.action] = (out.fw.actions[e.action] || 0) + 1;
      const k = e.clientIP;
      if (!m[k])
        m[k] = {
          ip: k,
          country: e.clientCountryName || "",
          n: 0,
          h: 0,
          action: e.action,
          path: e.clientRequestPath || "",
        };
      m[k].n++;
      if (Date.parse(e.datetime) >= hourAgo) m[k].h++;
    });
    out.fw.ips = Object.keys(m)
      .map((k) => m[k])
      .sort((x, y) => y.n - x.n)
      .slice(0, 8);
    if (db) {
      let any = false;
      for (const x of out.fw.ips) {
        if (x.h < 15 || !secIpOk(x.ip)) continue;
        const had = await db
          .prepare("SELECT 1 AS y FROM sec_events WHERE ip = ?1 AND kind = 'banjir' AND at >= ?2 LIMIT 1")
          .bind(x.ip, secNow() - 1800)
          .first();
        if (had) continue;
        await db
          .prepare(
            "INSERT INTO sec_events (at, kind, ip, country, city, lat, lon, actor, detail) VALUES (?1,'banjir',?2,?3,'',NULL,NULL,'cloudflare',?4)",
          )
          .bind(
            secNow(),
            x.ip,
            String(x.country || "").slice(0, 2),
            ("Cloudflare menindak " + x.h + " permintaan/jam (" + x.action + ")").slice(0, 150),
          )
          .run();
        any = true;
      }
      if (any) {
        try {
          await secScan(env, true);
        } catch (e) {}
      }
    }
  } catch (e) {
    out.e1 = String(e && e.message ? e.message : e).slice(0, 160);
  }
  try {
    const z2 = await sec93Gql(
      env,
      "query($z:string,$a:Time,$b:Time){viewer{zones(filter:{zoneTag:$z}){tot:httpRequestsAdaptiveGroups(filter:{datetime_geq:$a,datetime_leq:$b},limit:1){count} top:httpRequestsAdaptiveGroups(filter:{datetime_geq:$a,datetime_leq:$b},limit:8,orderBy:[count_DESC]){count dimensions{clientIP clientCountryName}}}}}",
      vars,
    );
    out.total = (z2.tot && z2.tot[0] && z2.tot[0].count) || 0;
    out.top = (z2.top || []).map((t) => ({
      ip: t.dimensions.clientIP,
      country: t.dimensions.clientCountryName || "",
      n: t.count,
    }));
  } catch (e) {
    out.e2 = String(e && e.message ? e.message : e).slice(0, 160);
  }
  SEC93_CF = { t: now, d: out };
  return out;
}
const SEC93_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if (p === "/api/sec/cf") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    const ip = request.headers.get("CF-Connecting-IP") || "x";
    if (!hit("sec:" + ip, 200, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    if (!env.CF_API_TOKEN || !env.CF_ZONE_ID) return out({ setup: true });
    try {
      return out(await sec93Cf(env, secDb(env)));
    } catch (e) {
      return out({ ok: false, e1: "Gagal memuat Cloudflare" });
    }
  }
  const res = await SEC93_API0(request, env, url);
  if (p === "/api/sec/status" && res.status === 200) {
    try {
      const db = secDb(env);
      const d = await res.clone().json();
      if (db && d && Array.isArray(d.geo)) {
        const now = secNow(),
          since = now - 86400;
        const r = await db
          .prepare(
            "SELECT ROUND(lat, 1) AS lat, ROUND(lon, 1) AS lon, MAX(country) AS country, MAX(city) AS city, COUNT(*) AS n, SUM(CASE WHEN kind = 'login_ok' THEN 0 ELSE 1 END) AS bad FROM sec_events WHERE at >= ?1 AND lat IS NOT NULL AND (kind = 'login_ok' OR (ip NOT IN (SELECT ip FROM sec_block WHERE until > ?2) AND ip NOT IN (SELECT ip FROM sec_incidents WHERE status IN ('ditangani','selesai') AND sim = 0))) GROUP BY ROUND(lat, 1), ROUND(lon, 1) ORDER BY n DESC LIMIT 60",
          )
          .bind(since, now)
          .all();
        d.geo = ((r && r.results) || []).concat(d.geo.filter((g) => g.sim));
        const h = new Headers(res.headers);
        h.delete("content-length");
        return new Response(JSON.stringify(d), { status: res.status, headers: h });
      }
    } catch (e) {}
  }
  return res;
};
(function () {
  var X = `var CF93=null,CF93T=0,CF93B=false;
function cf93fmt(n){n=+n||0;return n>=1000000?(n/1000000).toFixed(1)+"jt":n>=1000?(n/1000).toFixed(1)+"rb":""+n}
function cf93row(x,lab){return '<div class="loc"><span>'+esc(x.ip)+' '+esc(x.country||"")+'<br><small style="opacity:.7">'+esc(lab)+'</small></span>'+((window.__bl93||{})[x.ip]?'<span class="bl">[diblokir]</span>':'<button class="lb81" type="button" data-ip="'+esc(x.ip)+'" data-k="cloudflare">Blokir</button>')+'</div>'}
function cf93html(c){
if(c.setup)return '<div class="none">Belum disambungkan ke Cloudflare. Buat token "Read analytics and logs", lalu simpan Secret CF_API_TOKEN dan CF_ZONE_ID di worker admin (lihat langkah 93).</div>';
if(c.ok===false)return '<div class="none">'+esc(c.e1||"Gagal memuat")+'</div>';
var h='<div class="cfk"><div class="gn"><b>'+cf93fmt(c.total)+'</b><small>Permintaan 24 jam</small></div><div class="'+(c.fw.n?"rd":"gn")+'"><b>'+cf93fmt(c.fw.n)+'</b><small>Ditindak Cloudflare</small></div></div>';
if(c.e1||c.e2)h+='<div class="none">Cloudflare menjawab: '+esc(c.e1||c.e2)+'</div>';
var ac=Object.keys(c.fw.actions||{}).map(function(k){return k+" "+c.fw.actions[k]}).join(" - ");
if(c.fw.ips.length){h+='<div class="sc" style="margin:10px 0 4px">Diblokir / ditantang Cloudflare'+(ac?' ('+esc(ac)+')':'')+'</div>';c.fw.ips.forEach(function(x){h+=cf93row(x,x.n+"x - "+x.action+(x.path?" - "+x.path.slice(0,28):""))})}
else if(!c.e1)h+='<div class="none">Cloudflare tidak menindak apa pun dalam 24 jam.</div>';
if(c.top.length){h+='<div class="sc" style="margin:12px 0 4px">IP terbanyak</div>';c.top.slice(0,5).forEach(function(x){h+=cf93row(x,cf93fmt(x.n)+" permintaan")})}
return h}
function cf93(){var e=$("cf93");if(!e)return;if(!document.getElementById("css93")){var st=document.createElement("style");st.id="css93";st.textContent=".cfk{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px}.cfk div{padding:12px 8px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center}.cfk b{display:block;font-size:21px}.cfk small{opacity:.7;font-size:11.5px}.cfk .rd b{color:#ff6b78}.cfk .gn b{color:#35e0a1}";document.head.appendChild(st)}
if(CF93)e.innerHTML=cf93html(CF93);
if(CF93B||Date.now()-CF93T<55000)return;CF93B=true;
api("/api/sec/cf").then(function(r){CF93=r;CF93T=Date.now();var e2=$("cf93");if(e2)e2.innerHTML=cf93html(r)}).catch(function(){var e2=$("cf93");if(e2&&!CF93)e2.innerHTML='<div class="none">Gagal memuat data Cloudflare.</div>'}).then(function(){CF93B=false})}
setInterval(cf93,60000);
`;
  var P = [
    [
      "kartu",
      `h+='<div class="sc">Sensor</div>`,
      `h+='<div class="sc">Cloudflare (24 jam)</div><div class="cd" id="cf93"><div class="none">Memuat...</div></div>';h+='<div class="sc">Sensor</div>`,
    ],
    [
      "panggil",
      `drawMap($("mp81"),d.geo);`,
      `window.__bl93={};d.blokir.forEach(function(b){window.__bl93[b.ip]=1});drawMap($("mp81"),d.geo);cf93();`,
    ],
    ["fungsi", `function drawMap(cv,geo){`, X + `function drawMap(cv,geo){`],
    [
      "peta",
      `if(!gg.length)h+='<div class="none">Belum ada kejadian yang tercatat dengan lokasi.</div>';`,
      `if(!gg.length)h+='<div class="none">Tidak ada ancaman aktif. IP yang sudah diblokir atau diarsipkan tidak ditampilkan di sini.</div>';`,
    ],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("cf93") >= 0) continue;
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    ADMIN_ADDON[i] = t;
    ok++;
  }
  if (!ok) ADMIN_ADDON.push("console.warn('langkah93 gagal: " + bad.join(",") + "')");
})();

// Moderasi laporan chat
// Tindakan: abaikan, selesai, hapus pesan yang dilaporkan, sembunyikan akun dari Global, batasi chat 7 hari, cabut batas.
const LAP96_ACT = ["abaikan", "selesai", "hapus_pesan", "sembunyikan", "batasi", "cabut"];
function lap96Ids(list) {
  return Array.from(new Set(list.filter((x) => /^[0-9a-f-]{36}$/i.test(String(x)))));
}
async function lap96Api(request, env, url, a, out) {
  const p = url.pathname;
  if (p === "/api/lap" && request.method === "GET") {
    const all = url.searchParams.get("s") === "semua";
    const r = await sbJson(
      env,
      "/rest/v1/chat_reports?select=id,reporter,reported,msg_id,reason,status,created_at,handled_at,handled_note&order=id.desc&limit=40" +
        (all ? "" : "&status=eq.baru"),
    );
    if (!r.ok || !Array.isArray(r.data))
      return out({ error: "Tabel laporan belum siap. Jalankan SQL langkah 96a." + why(r) }, 502);
    const rows = r.data;
    const uids = lap96Ids(rows.reduce((l, x) => l.concat([x.reporter, x.reported]), []));
    const mids = Array.from(new Set(rows.map((x) => x.msg_id).filter((x) => Number.isInteger(x))));
    let prof = {},
      msgs = {};
    if (uids.length) {
      const pr = await sbJson(
        env,
        "/rest/v1/chat_profiles?select=user_id,name,username,visible,suspended_until&user_id=in.(" +
          uids.join(",") +
          ")",
      );
      (pr.ok && Array.isArray(pr.data) ? pr.data : []).forEach((x) => {
        prof[x.user_id] = x;
      });
    }
    if (mids.length) {
      const mr = await sbJson(
        env,
        "/rest/v1/chat_messages?select=id,body,deleted_at&id=in.(" + mids.join(",") + ")",
      );
      (mr.ok && Array.isArray(mr.data) ? mr.data : []).forEach((x) => {
        msgs[x.id] = x;
      });
    }
    const who = (id) => {
      const x = prof[id] || {};
      return {
        id,
        name: x.name || "Akun",
        username: x.username || "",
        hidden: x.visible === false,
        until: x.suspended_until || null,
      };
    };
    const cnt = await sbJson(env, "/rest/v1/chat_reports?select=id&status=eq.baru&limit=100");
    return out({
      baru: cnt.ok && Array.isArray(cnt.data) ? cnt.data.length : 0,
      items: rows.map((x) => {
        const m = x.msg_id != null ? msgs[x.msg_id] : null;
        return {
          id: x.id,
          status: x.status,
          reason: x.reason || "",
          at: x.created_at,
          done: x.handled_at,
          note: x.handled_note || "",
          reporter: who(x.reporter),
          reported: who(x.reported),
          msg: m
            ? {
                id: m.id,
                body: m.deleted_at ? "" : String(m.body || "").slice(0, 300),
                deleted: !!m.deleted_at,
              }
            : null,
        };
      }),
    });
  }
  if (p === "/api/lap/act" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    const id = Number(b && b.id),
      act = String((b && b.act) || "");
    if (!Number.isInteger(id) || id < 1 || LAP96_ACT.indexOf(act) < 0)
      return out({ error: "Permintaan tidak valid" }, 400);
    const rr = await sbJson(env, "/rest/v1/chat_reports?select=id,reported,msg_id&id=eq." + id);
    const rep = rr.ok && Array.isArray(rr.data) ? rr.data[0] : null;
    if (!rep) return out({ error: "Laporan tidak ditemukan" }, 404);
    const patch = (path, body) =>
      sbFetch(env, path, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(body),
      });
    let res = null,
      note = act;
    if (act === "hapus_pesan") {
      if (!Number.isInteger(rep.msg_id)) return out({ error: "Laporan ini tidak menyertakan pesan." }, 400);
      res = await patch("/rest/v1/chat_messages?id=eq." + rep.msg_id, {
        deleted_at: new Date().toISOString(),
      });
    } else if (act === "sembunyikan") {
      res = await patch("/rest/v1/chat_profiles?user_id=eq." + rep.reported, { visible: false });
    } else if (act === "batasi") {
      res = await patch("/rest/v1/chat_profiles?user_id=eq." + rep.reported, {
        suspended_until: new Date(Date.now() + 7 * 86400000).toISOString(),
        suspend_reason: "Laporan #" + id,
      });
      note = "batasi 7 hari";
    } else if (act === "cabut") {
      res = await patch("/rest/v1/chat_profiles?user_id=eq." + rep.reported, {
        suspended_until: null,
        suspend_reason: null,
      });
      note = "cabut batas";
    }
    if (res && !res.ok)
      return out(
        { error: "Gagal menjalankan tindakan (" + res.status + "). Sudah menjalankan SQL 96a?" },
        502,
      );
    const st = act === "abaikan" ? "diabaikan" : "ditangani";
    const up = await patch("/rest/v1/chat_reports?id=eq." + id, {
      status: st,
      handled_at: new Date().toISOString(),
      handled_note: (note + " oleh " + (a.email || "admin")).slice(0, 120),
    });
    if (!up.ok) return out({ error: "Gagal memperbarui laporan. Sudah menjalankan SQL 96a?" }, 502);
    try {
      if (typeof writeLog === "function") await writeLog(env, a.email || "admin", "lap_" + act, { id });
    } catch (e) {}
    return out({ ok: true });
  }
  return null;
}
const LAP96_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if (p === "/api/lap" || p === "/api/lap/act") {
    if (request.method !== "GET") {
      if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("lap:" + (request.headers.get("CF-Connecting-IP") || "x"), 120, 60000))
      return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    const r = await lap96Api(request, env, url, a, out);
    if (r) return r;
  }
  return LAP96_API0(request, env, url);
};
(function () {
  var X = `var LP96=null,LP96T=0,LP96B=false,LP96ALL=false;
function lp96ago(iso){var s=Math.floor((Date.now()-new Date(iso).getTime())/1000);if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" menit lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"}
function lp96who(x){var h=esc(x.name)+(x.username?' <small style="opacity:.7">@'+esc(x.username)+'</small>':'');if(x.until&&new Date(x.until)>new Date())h+=' <span class="bl">[dibatasi]</span>';if(x.hidden)h+=' <span class="bl">[disembunyikan]</span>';return h}
function lp96html(d){
if(d.error)return '<div class="none">'+esc(d.error)+'</div>';
var h='<div style="display:flex;gap:8px;margin-bottom:8px"><button class="lb81" type="button" data-lp="mode">'+(LP96ALL?"Hanya yang baru":"Lihat semua (termasuk selesai)")+'</button></div>';
if(!d.items.length)return h+'<div class="none">'+(LP96ALL?"Belum ada laporan.":"Tidak ada laporan baru.")+'</div>';
d.items.forEach(function(x){
var open=x.status==="baru";
h+='<div class="lp96c"><div class="lp96h"><b>#'+x.id+'</b> <small>'+lp96ago(x.at)+'</small><span class="lp96s '+(open?"nw":"dn")+'">'+esc(x.status)+'</span></div>';
h+='<div>Dilaporkan: '+lp96who(x.reported)+'</div><div><small>Pelapor: '+esc(x.reporter.name)+'</small></div>';
if(x.reason)h+='<div class="lp96r">Alasan: '+esc(x.reason)+'</div>';
if(x.msg)h+='<div class="lp96m">'+(x.msg.deleted?"[pesan sudah dihapus]":esc(x.msg.body||"[kosong]"))+'</div>';
if(open){h+='<div class="lp96b">';
h+='<button type="button" class="lb81" data-lp="abaikan" data-id="'+x.id+'">Abaikan</button>';
if(x.msg&&!x.msg.deleted)h+='<button type="button" class="lb81" data-lp="hapus_pesan" data-id="'+x.id+'">Hapus pesan</button>';
h+='<button type="button" class="lb81" data-lp="sembunyikan" data-id="'+x.id+'">Sembunyikan akun</button>';
if(x.reported.until&&new Date(x.reported.until)>new Date())h+='<button type="button" class="lb81" data-lp="cabut" data-id="'+x.id+'">Cabut batas</button>';
else h+='<button type="button" class="lb81" data-lp="batasi" data-id="'+x.id+'">Batasi chat 7 hari</button>';
h+='<button type="button" class="lb81" data-lp="selesai" data-id="'+x.id+'">Tandai selesai</button></div>'}
else if(x.note)h+='<div><small style="opacity:.7">'+esc(x.note)+'</small></div>';
h+='</div>'});
return h}
function lp96draw(){var e=$("lp96");if(!e)return;e.innerHTML=lp96html(LP96||{items:[]});
e.onclick=function(ev){var b=ev.target.closest?ev.target.closest("[data-lp]"):null;if(!b)return;var k=b.getAttribute("data-lp");
if(k==="mode"){LP96ALL=!LP96ALL;LP96T=0;lp96();return}
var id=+b.getAttribute("data-id");
var msg={hapus_pesan:"Hapus pesan yang dilaporkan?",sembunyikan:"Sembunyikan akun ini dari daftar Global?",batasi:"Batasi akun ini 7 hari (tidak bisa kirim pesan, telepon, story, atau minta kontak)?"}[k];
if(msg&&!confirm(msg))return;
b.disabled=true;
api("/api/lap/act",{method:"POST",body:{id:id,act:k}}).then(function(){toast("Laporan diproses.");LP96T=0;lp96()}).catch(function(er){b.disabled=false;toast(er&&er.message?er.message:"Gagal")})}}
function lp96(){var e=$("lp96");if(!e)return;
if(!document.getElementById("css96")){var st=document.createElement("style");st.id="css96";st.textContent=".lp96c{padding:12px;margin:0 0 10px;border-radius:14px;background:rgba(255,255,255,.05);line-height:1.5;font-size:14px}.lp96h{display:flex;align-items:center;gap:8px;margin-bottom:4px}.lp96s{margin-left:auto;font-size:11px;padding:2px 9px;border-radius:99px}.lp96s.nw{background:rgba(255,122,69,.2);color:#ff9a6a}.lp96s.dn{background:rgba(120,200,140,.18);color:#8fd3a0}.lp96r{opacity:.85}.lp96m{margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.28);font-size:13px;word-break:break-word}.lp96b{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}";document.head.appendChild(st)}
if(LP96)lp96draw();
if(LP96B||Date.now()-LP96T<40000)return;LP96B=true;
api("/api/lap?s="+(LP96ALL?"semua":"baru")).then(function(r){LP96=r;LP96T=Date.now();lp96draw()}).catch(function(er){if(!LP96){var e2=$("lp96");if(e2)e2.innerHTML='<div class="none">'+esc(er&&er.message?er.message:"Gagal memuat laporan")+'</div>'}}).then(function(){LP96B=false})}
setInterval(lp96,45000);
`;
  var P = [
    [
      "kartu",
      `h+='<div class="sc">Sensor</div>`,
      `h+='<div class="sc">Laporan pengguna</div><div class="cd" id="lp96"><div class="none">Memuat...</div></div>';h+='<div class="sc">Sensor</div>`,
    ],
    ["panggil", `drawMap($("mp81"),d.geo);`, `drawMap($("mp81"),d.geo);lp96();`],
    ["fungsi", `function drawMap(cv,geo){`, X + `function drawMap(cv,geo){`],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("lp96") >= 0) continue;
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    ADMIN_ADDON[i] = t;
    ok++;
  }
  if (!ok) ADMIN_ADDON.push("console.warn('langkah96 gagal: " + bad.join(",") + "')");
})();

// Ikon masukan
if (typeof ADMIN_ADDON !== "undefined") {
  ADMIN_ADDON.push(`<style>
#mk111{position:fixed;right:12px;bottom:92px;z-index:99998;width:52px;height:52px;border-radius:50%;border:0;background:#25d366;color:#04210f;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer;text-decoration:none;display:flex;align-items:center;justify-content:center}
#mk111 small{position:absolute;bottom:-14px;font-size:10px;color:#9aa3b8;white-space:nowrap}
</style><script>
(function(){
if(window.__mk111)return;window.__mk111=1;
function add(){if(document.getElementById("mk111")||!document.body)return;
var a=document.createElement("a");a.id="mk111";a.href="https://support.anderla-help.my.id/kelola";a.target="_blank";a.rel="noopener";a.title="Masukan pengguna";a.setAttribute("aria-label","Masukan pengguna");
a.textContent=String.fromCharCode(9993);document.body.appendChild(a)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();
setTimeout(add,1500);
})();
</script>`);
}

// Ikon masukan
if (typeof ADMIN_ADDON !== "undefined") {
  ADMIN_ADDON.push(`<style>
#mk111{position:fixed;right:12px;bottom:92px;z-index:99998;width:52px;height:52px;border-radius:50%;border:0;background:#25d366;color:#04210f;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer;text-decoration:none;display:flex;align-items:center;justify-content:center}
#mk111 small{position:absolute;bottom:-14px;font-size:10px;color:#9aa3b8;white-space:nowrap}
</style><script>
(function(){
if(window.__mk111)return;window.__mk111=1;
function add(){if(document.getElementById("mk111")||!document.body)return;
var a=document.createElement("a");a.id="mk111";a.href="https://support.anderla-help.my.id/admin";a.target="_blank";a.rel="noopener";a.title="Masukan pengguna";a.setAttribute("aria-label","Masukan pengguna");
a.textContent=String.fromCharCode(9993);document.body.appendChild(a)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();
setTimeout(add,1500);
})();
</script>`);
}

// Ikon masukan dan tampilan login
if (typeof ADMIN_ADDON !== "undefined") {
  ADMIN_ADDON.push(`<style>
body{background:radial-gradient(900px 500px at 85% -10%,#2a1b6e 0%,transparent 60%),radial-gradient(800px 500px at -10% 40%,#12306b 0%,transparent 55%),#070a18 !important}
form,.login,.card,[class*=login],[class*=card]{border-radius:24px}
input{border-radius:14px !important;border:1px solid rgba(139,123,255,.35) !important;background:rgba(5,6,20,.75) !important;color:#eceaff !important;transition:box-shadow .2s,border-color .2s}
input:focus{outline:none !important;border-color:#8b7bff !important;box-shadow:0 0 0 3px rgba(139,123,255,.28) !important}
button[type=submit],form button{background:linear-gradient(90deg,#6ea0ff,#8b7bff) !important;box-shadow:0 8px 24px rgba(110,160,255,.35) !important;font-weight:700 !important}
h1{letter-spacing:.02em}
#mk111{position:fixed;right:12px;bottom:92px;z-index:99998;width:52px;height:52px;border-radius:50%;background:#25d366;color:#04210f;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.45);text-decoration:none;display:flex;align-items:center;justify-content:center}
</style><script>
(function(){
if(window.__mk111)return;window.__mk111=1;
function add(){if(document.getElementById("mk111")||!document.body)return;
var a=document.createElement("a");a.id="mk111";a.href="https://support.anderla-help.my.id/admin";a.target="_blank";a.rel="noopener";a.title="Masukan pengguna";a.setAttribute("aria-label","Masukan pengguna");
a.textContent=String.fromCharCode(9993);document.body.appendChild(a)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();
setTimeout(add,1500);
})();
</script>`);
}

// Menu uji coba
// Mengatur masa uji coba akses penuh (hari) yang dibaca worker utama lewat tabel kv di D1 "anderla-db".
async function tr113Read(env) {
  const v = { days: 0, start: 0, end: 0, active: false, left: 0 };
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
  ).run();
  const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'trial'").first();
  if (r && r.v) {
    try {
      const o = JSON.parse(r.v);
      v.days = parseInt(o.days, 10) || 0;
      v.start = Number(o.start) || 0;
      v.end = v.start + v.days * 86400000;
      const now = Date.now();
      if (v.days > 0 && v.start > 0 && v.end > now) {
        v.active = true;
        v.left = Math.ceil((v.end - now) / 86400000);
      }
    } catch (e) {}
  }
  return v;
}
const TR113_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  if (url.pathname === "/api/trial") {
    if (request.method !== "GET" && request.method !== "POST")
      return send({ error: "Metode tidak didukung" }, 405);
    if (request.method !== "GET") {
      if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("tr113:" + (request.headers.get("CF-Connecting-IP") || "x"), 60, 60000))
      return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    if (!env.DB) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    try {
      if (request.method === "POST") {
        let b;
        try {
          b = await request.json();
        } catch (e) {
          return out({ error: "Permintaan tidak valid" }, 400);
        }
        const days = parseInt(b && b.days, 10);
        if (!(days >= 0 && days <= 365)) return out({ error: "Jumlah hari harus 0 sampai 365" }, 400);
        await env.DB.prepare(
          "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
        ).run();
        if (days === 0) await env.DB.prepare("DELETE FROM kv WHERE k = 'trial'").run();
        else
          await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('trial', ?1, NULL)")
            .bind(JSON.stringify({ days, start: Date.now() }))
            .run();
        await writeLog(env, a.email, "update_trial", { days });
      }
      return out(await tr113Read(env));
    } catch (e) {
      return out({ error: "Gagal memproses: " + String(e && e.message ? e.message : e).slice(0, 120) }, 500);
    }
  }
  return TR113_API0(request, env, url);
};

ADMIN_ADDON.push(`(function(){if(window.__tr113)return;window.__tr113=1;
var IC='<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M8 15h8"/></svg>';
var C="";
C+="#ov113{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:none;align-items:flex-end;justify-content:center}";
C+="#ov113.on{display:flex}";
C+="#ov113 .bx{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#12151c;color:#e8ecf4;border-radius:18px 18px 0 0;padding:18px 18px calc(env(safe-area-inset-bottom) + 24px);box-sizing:border-box;font-family:inherit}";
C+="@media(min-width:700px){#ov113{align-items:center}#ov113 .bx{border-radius:18px}}";
C+="#ov113 h3{margin:0 0 4px;font-size:18px}";
C+="#ov113 p{margin:6px 0 12px;font-size:13px;line-height:1.5;opacity:.8}";
C+="#ov113 .st{padding:12px;border-radius:12px;background:rgba(255,255,255,.06);font-size:14px;line-height:1.5;margin-bottom:14px}";
C+="#ov113 .st.on{background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.5)}";
C+="#ov113 label{display:block;font-size:13px;margin:8px 0 6px}";
C+="#ov113 input{width:100%;height:44px;box-sizing:border-box;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:#0b0d12;color:#fff;padding:0 12px;font-size:16px}";
C+="#ov113 .rw{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}";
C+="#ov113 .rw button,#ov113 .cl{height:44px;border-radius:10px;border:0;font-size:14px;font-weight:700;cursor:pointer}";
C+="#ov113 .go{background:#22c55e;color:#06210f}#ov113 .of{background:#ef4444;color:#fff}";
C+="#ov113 .cl{width:100%;margin-top:12px;background:rgba(255,255,255,.1);color:#e8ecf4}";
C+="#ov113 .ms{margin-top:10px;font-size:13px;min-height:18px}";
var st=document.createElement("style");st.id="css113";st.textContent=C;document.head.appendChild(st);
var ov=null;
function $(i){return document.getElementById(i)}
function fmt(ms){try{return new Date(ms).toLocaleString("id-ID",{timeZone:"Asia/Makassar",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+" WITA"}catch(e){return new Date(ms).toISOString()}}
function msg(t,bad){var m=$("ms113");if(m){m.textContent=t;m.style.color=bad?"#fca5a5":"#86efac"}}
function show(d){
var s=$("st113");if(!s)return;
if(d.error){s.className="st";s.textContent=d.error;return}
if(d.active){s.className="st on";s.textContent="AKTIF: akses penuh untuk semua pengguna. Sisa "+d.left+" hari (dari total "+d.days+" hari). Berakhir "+fmt(d.end)+"."}
else{s.className="st";s.textContent="Tidak aktif. Paket dan kuota berjalan normal."+(d.days>0?" (Masa terakhir sudah berakhir.)":"")}
var i=$("in113");if(i&&d.active&&document.activeElement!==i)i.value=d.days}
function load(){fetch("/api/trial",{credentials:"same-origin"}).then(function(r){return r.json()}).then(show).catch(function(){show({error:"Gagal memuat. Coba lagi."})})}
function save(days){
msg("Menyimpan...",false);
fetch("/api/trial",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-Admin":"1"},body:JSON.stringify({days:days})}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(x){
if(!x.ok||x.j.error){msg(x.j.error||"Gagal menyimpan",true);return}
msg(days===0?"Uji coba dimatikan.":"Tersimpan. Uji coba aktif "+days+" hari mulai sekarang.",false);show(x.j)}).catch(function(){msg("Gagal menyimpan. Coba lagi.",true)})}
function buka(){
if(!ov){
ov=document.createElement("div");ov.id="ov113";
ov.innerHTML='<div class="bx"><h3>Uji Coba (akses penuh)</h3><p>Selama aktif, semua fitur Go dan Plus terbuka untuk semua pengguna, dengan tulisan Uji Coba. Cocok untuk masa pengujian inovasi daerah dan lomba.</p><div class="st" id="st113">Memuat...</div><label for="in113">Lama uji coba (hari)</label><input id="in113" type="number" inputmode="numeric" min="1" max="365" value="30"><div class="rw"><button type="button" class="go" id="go113">Aktifkan</button><button type="button" class="of" id="of113">Matikan</button></div><div class="ms" id="ms113"></div><p>Menekan Aktifkan lagi akan memulai ulang hitungan hari dari sekarang. Kuota harian selama uji coba mengikuti kuota Plus.</p><button type="button" class="cl" id="cl113">Tutup</button></div>';
document.body.appendChild(ov);
ov.onclick=function(e){if(e.target===ov)tutup()};
$("cl113").onclick=tutup;
$("go113").onclick=function(){var n=parseInt($("in113").value,10);if(!(n>=1&&n<=365)){msg("Isi 1 sampai 365 hari",true);return}save(n)};
$("of113").onclick=function(){save(0)}}
ov.classList.add("on");msg("",false);load()}
function tutup(){if(ov)ov.classList.remove("on")}
function pasang(){
var lnc=document.querySelector('.tabs .tb[data-t="lnc"]');
if(lnc&&!document.querySelector('.tabs .tb[data-t="uji"]')){
var b=lnc.cloneNode(false);b.className="tb hid81";b.setAttribute("data-t","uji");b.innerHTML=IC+"Uji Coba";b.onclick=function(e){e.stopPropagation();buka()};
lnc.parentNode.insertBefore(b,lnc.nextSibling)}
var nv=document.querySelector('.nv[data-t="lnc"]');
if(nv&&!document.querySelector('.nv[data-t="uji"]')){
var n=nv.cloneNode(false);n.className="nv";n.setAttribute("data-t","uji");n.innerHTML=IC+"Uji Coba";n.onclick=function(e){e.stopPropagation();buka()};
nv.parentNode.insertBefore(n,nv.nextSibling)}}
pasang();setTimeout(pasang,800);setTimeout(pasang,2000);setTimeout(pasang,4000);
})();`);

ADMIN_ADDON.push(`(function(){if(window.__mk113)return;window.__mk113=1;
var C="";
C+="#mk111,#mk113{position:fixed;right:12px;bottom:92px;z-index:99998;width:52px;height:52px;border-radius:50%;background:#25d366;color:#04210f;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.45);text-decoration:none;display:flex;align-items:center;justify-content:center}";
C+="body{background:radial-gradient(900px 500px at 85% -10%,#2a1b6e 0%,transparent 60%),radial-gradient(800px 500px at -10% 40%,#12306b 0%,transparent 55%),#070a18}";
C+="input{border-radius:14px!important}";
var st=document.createElement("style");st.id="css113b";st.textContent=C;document.head.appendChild(st);
function add(){if(document.getElementById("mk113")||!document.body)return;
var a=document.createElement("a");a.id="mk113";a.href="https://support.anderla-help.my.id/admin";a.target="_blank";a.rel="noopener";a.title="Masukan pengguna";a.setAttribute("aria-label","Masukan pengguna");
a.textContent=String.fromCharCode(9993);document.body.appendChild(a)}
add();setTimeout(add,1000);setTimeout(add,3000);
})();`);

// Menu belajar
// Mengatur Anderla Belajar lewat tabel kv di D1 anderla-db (dibaca worker utama).
const BL114_DAY = 86400000;
async function bl114Read(env) {
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
  ).run();
  const out = { minAvg: 85, minQuiz: 3, examMin: 90, force: null, stats: null };
  const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'bl_cfg'").first();
  if (r && r.v) {
    try {
      const o = JSON.parse(r.v);
      out.minAvg = o.minAvg ?? 85;
      out.minQuiz = o.minQuiz ?? 3;
      out.examMin = o.examMin ?? 90;
      out.force = o.force || null;
    } catch (e) {}
  }
  try {
    const wk = out.force ? out.force.wk : null;
    const q = wk
      ? await env.DB.prepare("SELECT status, COUNT(*) AS n FROM bl_ex WHERE wk = ?1 GROUP BY status")
          .bind(wk)
          .all()
      : await env.DB.prepare("SELECT status, COUNT(*) AS n FROM bl_ex GROUP BY status").all();
    const st = { started: 0, done: 0, blocked: 0 };
    (q.results || []).forEach((x) => {
      st[x.status] = x.n;
    });
    const z = await env.DB.prepare("SELECT COUNT(*) AS n FROM bl_quiz").first();
    st.quiz = (z && z.n) || 0;
    out.stats = st;
  } catch (e) {}
  out.now = Date.now();
  return out;
}
function bl114Monday(ms) {
  const d = new Date(ms + 8 * 3600000);
  const dow = (d.getUTCDay() + 6) % 7;
  return new Date(ms + 8 * 3600000 - dow * BL114_DAY).toISOString().slice(0, 10);
}
const BL114_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  if (url.pathname === "/api/belajar") {
    if (request.method !== "GET" && request.method !== "POST")
      return send({ error: "Metode tidak didukung" }, 405);
    if (request.method !== "GET") {
      if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("bl114:" + (request.headers.get("CF-Connecting-IP") || "x"), 60, 60000))
      return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    if (!env.DB) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    try {
      if (request.method === "POST") {
        let b;
        try {
          b = await request.json();
        } catch (e) {
          return out({ error: "Permintaan tidak valid" }, 400);
        }
        const cur = await bl114Read(env);
        const next = { minAvg: cur.minAvg, minQuiz: cur.minQuiz, examMin: cur.examMin, force: cur.force };
        const act = String(b.action || "save");
        const now = Date.now();
        if (act === "save") {
          const ma = Number(b.minAvg),
            mq = parseInt(b.minQuiz, 10),
            em = parseInt(b.examMin, 10);
          if (!(ma >= 0 && ma <= 100) || !(mq >= 0 && mq <= 30) || !(em >= 5 && em <= 300))
            return out({ error: "Nilai di luar batas (nilai 0-100, kuis 0-30, waktu 5-300 menit)" }, 400);
          next.minAvg = ma;
          next.minQuiz = mq;
          next.examMin = em;
        } else if (act === "open") {
          next.force = {
            wk: bl114Monday(now),
            start: now,
            end: now + 2 * 3600000,
            announce: now + 2 * 3600000 + 60000,
          };
        } else if (act === "announce") {
          if (!next.force) return out({ error: "Nyalakan mode uji dulu (Buka ujian sekarang)" }, 400);
          next.force = {
            wk: next.force.wk,
            start: Math.min(next.force.start, now - 2000),
            end: now - 1000,
            announce: now,
          };
        } else if (act === "off") {
          next.force = null;
        } else return out({ error: "Aksi tidak dikenal" }, 400);
        await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('bl_cfg', ?1, NULL)")
          .bind(JSON.stringify(next))
          .run();
        await writeLog(env, a.email, "update_belajar", { act });
      }
      return out(await bl114Read(env));
    } catch (e) {
      return out({ error: "Gagal memproses: " + String(e && e.message ? e.message : e).slice(0, 120) }, 500);
    }
  }
  return BL114_API0(request, env, url);
};

ADMIN_ADDON.push(`(function(){if(window.__bl114a)return;window.__bl114a=1;
var IC='<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/></svg>';
var C="";
C+="#ov114a{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:none;align-items:flex-end;justify-content:center}#ov114a.on{display:flex}";
C+="#ov114a .bx{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#12151c;color:#e8ecf4;border-radius:18px 18px 0 0;padding:18px 18px calc(env(safe-area-inset-bottom) + 24px);box-sizing:border-box}";
C+="@media(min-width:700px){#ov114a{align-items:center}#ov114a .bx{border-radius:18px}}";
C+="#ov114a h3{margin:0 0 4px;font-size:18px}#ov114a p{margin:6px 0 12px;font-size:13px;line-height:1.5;opacity:.8}";
C+="#ov114a .st{padding:12px;border-radius:12px;background:rgba(255,255,255,.06);font-size:14px;line-height:1.5;margin-bottom:12px}#ov114a .st.on{background:rgba(250,204,21,.14);border:1px solid rgba(250,204,21,.5)}";
C+="#ov114a label{display:block;font-size:13px;margin:8px 0 6px}#ov114a input{width:100%;height:44px;box-sizing:border-box;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:#0b0d12;color:#fff;padding:0 12px;font-size:16px}";
C+="#ov114a button{height:44px;border-radius:10px;border:0;font-size:14px;font-weight:700;cursor:pointer;width:100%;margin-top:10px}#ov114a .go{background:#22c55e;color:#06210f}#ov114a .am{background:#f59e0b;color:#241500}#ov114a .of{background:#ef4444;color:#fff}#ov114a .cl{background:rgba(255,255,255,.1);color:#e8ecf4}";
C+="#ov114a .ms{margin-top:10px;font-size:13px;min-height:18px}";
var st=document.createElement("style");st.textContent=C;document.head.appendChild(st);
var ov=null;
function $(i){return document.getElementById(i)}
function fmt(ms){try{return new Date(ms).toLocaleString("id-ID",{timeZone:"Asia/Makassar",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" WITA"}catch(e){return String(ms)}}
function msg(t,bad){var m=$("ms114a");if(m){m.textContent=t;m.style.color=bad?"#fca5a5":"#86efac"}}
function show(d){
var s=$("st114a");if(!s)return;
if(d.error){s.className="st";s.textContent=d.error;return}
var t="Syarat: rata-rata "+d.minAvg+", minimal "+d.minQuiz+" kuis. Waktu ujian "+d.examMin+" menit.";
if(d.stats)t+=" Ujian: "+(d.stats.done||0)+" selesai, "+(d.stats.started||0)+" berjalan, "+(d.stats.blocked||0)+" diblokir. Kuis terkirim: "+(d.stats.quiz||0)+".";
if(d.force){s.className="st on";t="MODE UJI AKTIF. Jendela ujian "+fmt(d.force.start)+" sampai "+fmt(d.force.end)+", pengumuman "+fmt(d.force.announce)+". "+t}
else{s.className="st";t="Jadwal normal (Minggu 09.00-24.00 WITA, pengumuman Senin 09.00 WITA). "+t}
s.textContent=t;
if(document.activeElement!==$("ma114a")){$("ma114a").value=d.minAvg;$("mq114a").value=d.minQuiz;$("em114a").value=d.examMin}}
function call(body){
msg("Memproses...",false);
var o=body?{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-Admin":"1"},body:JSON.stringify(body)}:{credentials:"same-origin"};
fetch("/api/belajar",o).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(x){
if(!x.ok||x.j.error){msg(x.j.error||"Gagal",true);if(!body)show(x.j);return}
msg(body?"Tersimpan.":"",false);show(x.j)}).catch(function(){msg("Gagal. Coba lagi.",true)})}
function buka(){
if(!ov){
ov=document.createElement("div");ov.id="ov114a";
ov.innerHTML='<div class="bx"><h3>Anderla Belajar</h3><p>Atur syarat ujian dan mode uji. Mode uji membuka ujian selama 2 jam dari sekarang tanpa menunggu hari Minggu.</p><div class="st" id="st114a">Memuat...</div><label>Nilai rata-rata minimal (0-100)</label><input id="ma114a" type="number" inputmode="numeric"><label>Jumlah kuis minimal minggu itu</label><input id="mq114a" type="number" inputmode="numeric"><label>Lama ujian (menit)</label><input id="em114a" type="number" inputmode="numeric"><button type="button" class="go" id="sv114a">Simpan syarat</button><button type="button" class="am" id="op114a">Buka ujian sekarang (mode uji 2 jam)</button><button type="button" class="am" id="an114a">Umumkan hasil sekarang (mode uji)</button><button type="button" class="of" id="of114a">Matikan mode uji</button><div class="ms" id="ms114a"></div><button type="button" class="cl" id="cl114a">Tutup</button></div>';
document.body.appendChild(ov);
ov.onclick=function(e){if(e.target===ov)tutup()};
$("cl114a").onclick=tutup;
$("sv114a").onclick=function(){call({action:"save",minAvg:$("ma114a").value,minQuiz:$("mq114a").value,examMin:$("em114a").value})};
$("op114a").onclick=function(){if(confirm("Buka ujian sekarang selama 2 jam untuk semua peserta?"))call({action:"open"})};
$("an114a").onclick=function(){call({action:"announce"})};
$("of114a").onclick=function(){call({action:"off"})}}
ov.classList.add("on");msg("",false);call(null)}
function tutup(){if(ov)ov.classList.remove("on")}
function pasang(){
var ref=document.querySelector('.tabs .tb[data-t="uji"]')||document.querySelector('.tabs .tb[data-t="lnc"]');
if(ref&&!document.querySelector('.tabs .tb[data-t="bljr"]')){
var b=ref.cloneNode(false);b.className="tb hid81";b.setAttribute("data-t","bljr");b.innerHTML=IC+"Belajar";b.onclick=function(e){e.stopPropagation();buka()};
ref.parentNode.insertBefore(b,ref.nextSibling)}
var nr=document.querySelector('.nv[data-t="uji"]')||document.querySelector('.nv[data-t="lnc"]');
if(nr&&!document.querySelector('.nv[data-t="bljr"]')){
var n=nr.cloneNode(false);n.className="nv";n.setAttribute("data-t","bljr");n.innerHTML=IC+"Belajar";n.onclick=function(e){e.stopPropagation();buka()};
nr.parentNode.insertBefore(n,nr.nextSibling)}}
pasang();setTimeout(pasang,1500);setTimeout(pasang,3000);setTimeout(pasang,5000);
})();`);

// Pertahanan berlapis
if (!globalThis.__d124) {
  globalThis.__d124 = 1;
  {
    const DA = { allow: new Map(), trust: new Map() };
    async function daInit(db) {
      await secInit(db);
      await db
        .prepare(
          "CREATE TABLE IF NOT EXISTS sec_allow (ip TEXT PRIMARY KEY, label TEXT, until INTEGER, at INTEGER)",
        )
        .run();
    }
    async function daAllowed(env, ip) {
      const db = secDb(env);
      if (!db || !ip || ip === "x") return false;
      const now = Date.now();
      const c = DA.allow.get(ip);
      if (c && now - c.t < 60000) return c.b;
      let b = false;
      try {
        await daInit(db);
        const r = await db.prepare("SELECT until FROM sec_allow WHERE ip = ?1").bind(ip).first();
        b = !!(r && r.until > Math.floor(now / 1000));
      } catch (e) {}
      if (DA.allow.size > 500) DA.allow.clear();
      DA.allow.set(ip, { b, t: now });
      return b;
    }
    async function daTrust(env, ip, label, days) {
      const db = secDb(env);
      if (!db || !secIpOk(ip) || ip === "x") return false;
      const now = secNow();
      await daInit(db);
      await db
        .prepare(
          "INSERT INTO sec_allow (ip, label, until, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET label = ?2, until = ?3, at = ?4",
        )
        .bind(ip, String(label || "Admin").slice(0, 40), now + (days || 30) * 86400, now)
        .run();
      await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(ip).run();
      SEC_BLK.delete(ip);
      DA.allow.set(ip, { b: true, t: Date.now() });
      return true;
    }
    async function daSig(key, msg) {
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
    function daEq(a, b) {
      a = String(a);
      b = String(b);
      let d = a.length ^ b.length;
      for (let i = 0; i < Math.max(a.length, b.length); i++)
        d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
      return d === 0;
    }
    async function daVip(request, env) {
      const key = String(env.VIP_KEY || "");
      if (key.length < 12) return false;
      const m = /(?:^|;\s*)vip123=([^;]+)/.exec(request.headers.get("Cookie") || "");
      if (!m) return false;
      const parts = decodeURIComponent(m[1]).split(".");
      const exp = parseInt(parts[0], 10);
      if (!isFinite(exp) || exp < secNow() || !parts[1]) return false;
      return daEq(parts[1], await daSig(key, "vip123|" + exp));
    }
    // Admin tidak pernah ditolak oleh daftar blokir
    const DA_SB0 = secBlocked;
    // @ts-ignore
    secBlocked = async function (env, ip) {
      if (await daAllowed(env, ip)) return false;
      return DA_SB0(env, ip);
    };
    const DA_SS0 = secStatus;
    // @ts-ignore
    secStatus = async function (env, out) {
      const bl = new Set();
      try {
        const db = secDb(env);
        const r = await db.prepare("SELECT ip FROM sec_block WHERE until > ?1").bind(secNow()).all();
        ((r && r.results) || []).forEach((x) => bl.add(x.ip));
      } catch (e) {}
      return DA_SS0(env, (d, st) => {
        if (bl.size && d && Array.isArray(d.incidents)) {
          const f = (x) => !bl.has(x.ip);
          d.incidents = d.incidents.filter(f);
          d.feed = (d.feed || []).filter(f);
          d.alarm_items = (d.alarm_items || []).filter(f);
          d.open = d.incidents.filter((i) => i.status !== "selesai").length;
          d.alarm = d.alarm_items.length > 0;
          d.level = d.alarm
            ? "bahaya"
            : d.incidents.some((i) => i.status !== "selesai" && i.sev >= 2)
              ? "waspada"
              : "aman";
        }
        return out(d, st);
      });
    };
    const DA_API0 = api;
    // @ts-ignore
    api = async function (request, env, url) {
      const p = url.pathname;
      const ip = request.headers.get("CF-Connecting-IP") || "x";
      const db = secDb(env);
      if (db && p.indexOf("/api/auth-vip-") === 0) {
        const key = String(env.VIP_KEY || "");
        if (key.length >= 12 && daEq(p.slice(14), key)) {
          const exp = secNow() + 30 * 86400;
          try {
            await daTrust(env, ip, "VIP (jalur rahasia)", 30);
          } catch (e) {}
          const tok = exp + "." + (await daSig(key, "vip123|" + exp));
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
        if (!hit("vipg:" + ip, 5, 600000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
        return send({ error: "Tidak ditemukan" }, 404);
      }
      if (db && p.indexOf("/api/") === 0 && ip !== "x" && (await daVip(request, env))) {
        const t = DA.trust.get(ip) || 0;
        if (Date.now() - t > 600000) {
          DA.trust.set(ip, Date.now());
          try {
            await daTrust(env, ip, "VIP (cookie)", 30);
          } catch (e) {}
        }
      }
      if (db && p === "/api/sec/aksi" && request.method === "POST") {
        try {
          const b = await request.clone().json();
          if (b && b.aksi === "blokir" && (await daAllowed(env, String(b.ip || "").trim())))
            return send({ error: "Alamat ini ada di daftar aman (admin), tidak bisa diblokir." }, 400);
        } catch (e) {}
      }
      if (db && p === "/api/login" && request.method === "POST") {
        const res = await DA_API0(request, env, url);
        if (res.status === 200) {
          try {
            await daTrust(env, ip, "Admin (login)", 30);
          } catch (e) {}
        }
        return res;
      }
      if (p.indexOf("/api/def/") === 0) {
        if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
        if (request.method !== "GET") {
          const origin = request.headers.get("Origin");
          if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
        }
        if (!hit("def:" + ip, 120, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
        if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
        const a = await authenticate(request, env);
        if (!a) return send({ error: "Belum masuk" }, 401);
        const out = (d, st = 200) => send(d, st, a.set);
        if (!db) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
        try {
          await daInit(db);
          const now = secNow();
          if (p === "/api/def/info" && request.method === "GET") {
            const allow = await db
              .prepare(
                "SELECT ip, label, until, at FROM sec_allow WHERE until > ?1 ORDER BY at DESC LIMIT 50",
              )
              .bind(now)
              .all();
            const blocks = await db
              .prepare(
                "SELECT ip, until, reason, at FROM sec_block WHERE until > ?1 ORDER BY at DESC LIMIT 100",
              )
              .bind(now)
              .all();
            return out({
              now,
              myip: ip,
              vipSet: String(env.VIP_KEY || "").length >= 12,
              vip: await daVip(request, env),
              allow: (allow && allow.results) || [],
              blocks: (blocks && blocks.results) || [],
            });
          }
          if (request.method !== "POST") return out({ error: "Metode tidak didukung" }, 405);
          let b = {};
          try {
            b = await request.json();
          } catch (e) {}
          const t = String((b && b.ip) || ip).trim();
          if (!secIpOk(t) || t === "x") return out({ error: "Alamat IP tidak valid" }, 400);
          if (p === "/api/def/allow") {
            await daTrust(
              env,
              t,
              String((b && b.label) || (t === ip ? "IP admin" : "Dipercaya")).slice(0, 40),
              [1, 30, 365].indexOf(b && b.days) >= 0 ? b.days : 30,
            );
            await writeLog(env, a.email || "admin", "izinkan_ip", { note: t });
          } else if (p === "/api/def/unallow") {
            await db.prepare("DELETE FROM sec_allow WHERE ip = ?1").bind(t).run();
            DA.allow.delete(t);
            await writeLog(env, a.email || "admin", "cabut_izin_ip", { note: t });
          } else if (p === "/api/def/block") {
            if (t === ip) return out({ error: "Tidak bisa memblokir IP kamu sendiri" }, 400);
            if (await daAllowed(env, t))
              return out({ error: "Alamat ini ada di daftar aman (admin), tidak bisa diblokir." }, 400);
            const jam = [1, 24, 168, 720].indexOf(b && b.jam) >= 0 ? b.jam : 24;
            await db
              .prepare(
                "INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET until = ?2, reason = ?3, at = ?4",
              )
              .bind(
                t,
                now + jam * 3600,
                String((b && b.alasan) || "Diblokir manual oleh admin").slice(0, 120),
                now,
              )
              .run();
            SEC_BLK.delete(t);
            await writeLog(env, a.email || "admin", "blokir_ip", { note: t + " " + jam + " jam" });
          } else if (p === "/api/def/unblock") {
            await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(t).run();
            SEC_BLK.delete(t);
            await writeLog(env, a.email || "admin", "buka_blokir_ip", { note: t });
          } else return out({ error: "Aksi tidak dikenal" }, 404);
          return out({ ok: true });
        } catch (e) {
          return out({ error: "Gagal memproses" }, 500);
        }
      }
      if (db && p === "/api/sec/arsip") {
        const res = await DA_API0(request, env, url);
        try {
          if (res.status !== 200) return res;
          const j = await res.clone().json();
          const r = await db.prepare("SELECT ip FROM sec_block WHERE until > ?1").bind(secNow()).all();
          const bl = new Set(((r && r.results) || []).map((x) => x.ip));
          if (bl.size && Array.isArray(j.arsip)) {
            j.arsip = j.arsip.filter((x) => !bl.has(x.ip));
            return new Response(JSON.stringify(j), { status: 200, headers: res.headers });
          }
        } catch (e) {}
        return res;
      }
      return DA_API0(request, env, url);
    };
  }
}
ADMIN_ADDON.unshift(`(function(){
if(window.__pd124)return;window.__pd124=1;window.__pd123=1;
var $=function(i){return document.getElementById(i)};
var NL=String.fromCharCode(10);
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var C="#mk111,#mk113{display:none!important}";
C+=".pd123{position:fixed;left:0;right:0;top:0;bottom:0;z-index:30;overflow-y:auto;background:#070a18;color:var(--fg);padding:16px 14px 120px}";
C+=".pd123 .in{max-width:560px;margin:0 auto}";
C+=".pd123 h3{margin:0;font-size:20px}.pd123 .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}";
C+=".pd123 .cd{padding:14px;border-radius:18px;background:#0e1530;border:1px solid var(--line);margin-bottom:12px}";
C+=".pd123 .cd h4{margin:0 0 10px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut)}";
C+=".pd123 .rw{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--line);font-size:13px}.pd123 .rw:first-of-type{border-top:0}";
C+=".pd123 .rw .tx{min-width:0;overflow-wrap:anywhere}.pd123 .rw small{display:block;color:var(--mut);margin-top:2px;font-size:11.5px}";
C+=".pd123 button{font:inherit;font-size:12.5px;padding:7px 14px;border-radius:12px;border:1px solid var(--line);background:#121a38;color:var(--fg);cursor:pointer;flex:none}";
C+=".pd123 button.pr{border-color:var(--ac);background:#1a2447}.pd123 .ok{color:#7dd3a8}.pd123 .no{color:#ff9aa5}.pd123 .non{color:var(--mut);font-size:13px;padding:4px 0}";
C+=".pd123 input,.pd123 select{font:inherit;font-size:14px;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:#121a38;color:var(--fg);width:100%;box-sizing:border-box;margin-bottom:8px}";
C+=".pd123 ol{margin:0;padding-left:18px;font-size:13px;line-height:1.6;color:var(--fg)}";
var st=document.createElement("style");st.id="css123b";st.textContent=C;document.head.appendChild(st);
var IM='<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 8l9 6 9-6"/></svg>';
var IB='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>';
var IS='<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
function p2(n){return n<10?"0"+n:""+n}
function tgl(s){var d=new Date(s*1000+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+" "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}
function api(u,b){var o={credentials:"same-origin",headers:{"X-Admin":"1"}};if(b){o.method="POST";o.headers["Content-Type"]="application/json";o.body=JSON.stringify(b)}return fetch(u,o).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"Gagal");return j})})}
function tutup(){var o=$("pd123");if(o)o.remove()}
function row(a,b,btn){var r=el("div","rw");var t=el("div","tx",a);if(b)t.appendChild(el("small","",b));r.appendChild(t);if(btn)r.appendChild(btn);return r}
function tombol(txt,cls,fn){var b=el("button",cls,txt);b.type="button";b.onclick=fn;return b}
var MODE="def";
function gambar(d){
var box=$("pd123in");if(!box)return;box.textContent="";
if(MODE==="blk"){blokPanel(d,box);return}
var c1=el("div","cd");c1.appendChild(el("h4","","Status"));
c1.appendChild(row("IP kamu: "+d.myip,d.allow.some(function(x){return x.ip===d.myip})?"Ada di daftar aman. Tidak akan pernah diblokir.":"Belum di daftar aman",d.allow.some(function(x){return x.ip===d.myip})?null:tombol("Izinkan IP ini","pr",function(){aksi("/api/def/allow",{ip:d.myip,label:"IP admin"})})));
var vs=el("div","tx");vs.appendChild(document.createTextNode("Jalur VIP rahasia: "));var sp=el("span",d.vipSet?"ok":"no",d.vipSet?"aktif":"belum diatur");vs.appendChild(sp);vs.appendChild(el("small","",d.vipSet?(d.vip?"Cookie VIP ada di perangkat ini.":"Buka alamat VIP sekali di perangkat ini untuk memasang cookie."):"Isi Secret VIP_KEY di worker ini dan worker utama."));
var vr=el("div","rw");vr.appendChild(vs);c1.appendChild(vr);box.appendChild(c1);
var c2=el("div","cd");c2.appendChild(el("h4","","Daftar aman (kebal blokir)"));
if(!d.allow.length)c2.appendChild(el("div","non","Kosong."));
d.allow.forEach(function(x){c2.appendChild(row(x.ip,(x.label||"")+" - sampai "+tgl(x.until),tombol("Hapus","",function(){aksi("/api/def/unallow",{ip:x.ip})})))});
box.appendChild(c2);
var c4=el("div","cd");c4.appendChild(el("h4","","Lapisan pertahanan"));
var ol=document.createElement("ol");
["Tepi Cloudflare: Bot Fight Mode, aturan WAF, filter negara/ASN (diatur di dashboard Cloudflare).","Zero-lockout: jalur VIP rahasia, cookie bertanda tangan, dan IP admin yang login otomatis masuk daftar aman.","Pemblokiran otomatis: banjir permintaan tanpa login, brute-force login, masuk jebakan, memindai celah.","Batas bertahap: wajar lewat, terlalu cepat ditolak 429, terus-menerus diblokir.","Semua blokir tercatat beserta alasannya, dan bisa dibuka lagi dari halaman ini."].forEach(function(s){ol.appendChild(el("li","",s))});
c4.appendChild(ol);box.appendChild(c4)}
function blokPanel(d,box){
var cb=el("div","cd");cb.appendChild(el("h4","","Blokir IP manual"));
var ii=document.createElement("input");ii.type="text";ii.placeholder="Alamat IP, contoh 66.6.6.6";ii.setAttribute("autocomplete","off");ii.setAttribute("inputmode","text");
var ss=document.createElement("select");[["1","1 jam"],["24","24 jam"],["168","7 hari"],["720","30 hari"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];if(o[0]==="24")op.selected=true;ss.appendChild(op)});
var ia=document.createElement("input");ia.type="text";ia.placeholder="Alasan (boleh kosong)";
cb.appendChild(ii);cb.appendChild(ss);cb.appendChild(ia);
cb.appendChild(tombol("Blokir sekarang","pr",function(){var v=ii.value.trim();if(!v){alert("Isi alamat IP dulu");return}aksi("/api/def/block",{ip:v,jam:parseInt(ss.value,10),alasan:ia.value.trim()||"Diblokir manual oleh admin"})}));
box.appendChild(cb);
var c3=el("div","cd");c3.appendChild(el("h4","","IP sedang diblokir ("+d.blocks.length+")"));
if(!d.blocks.length)c3.appendChild(el("div","non","Tidak ada."));
d.blocks.forEach(function(x){c3.appendChild(row(x.ip,(x.reason||"-")+" - sampai "+tgl(x.until),tombol("Buka","",function(){aksi("/api/def/unblock",{ip:x.ip})})))});
box.appendChild(c3);
}
function muat(){api("/api/def/info").then(gambar).catch(function(e){var b=$("pd123in");if(b){b.textContent="";b.appendChild(el("div","cd",e.message))}})}
function aksi(u,b){api(u,b).then(muat).catch(function(e){alert(e.message)})}
function buka(m){
if($("pd123"))return;MODE=m||"def";
var o=el("div","pd123");o.id="pd123";var w=el("div","in");
var h=el("div","hd");h.appendChild(el("h3","",MODE==="blk"?"IP Diblokir":"Pertahanan"));h.appendChild(tombol("Tutup","",tutup));w.appendChild(h);
var b=el("div","");b.id="pd123in";b.appendChild(el("div","non","Memuat..."));w.appendChild(b);o.appendChild(w);document.body.appendChild(o);muat()}
function pasang(){
var m=$("mk113");if(m)m.remove();m=$("mk111");if(m)m.remove();
var ref=document.querySelector('.tabs .tb[data-t="usr"]');
if(!ref)return;
if(!document.querySelector('.tabs .tb[data-t="msk"]')){
var b=ref.cloneNode(false);b.className="tb hid81";b.setAttribute("data-t","msk");b.innerHTML=IM+"Masukan";
b.onclick=function(e){e.stopPropagation();window.open("https://support.anderla-help.my.id/admin","_blank","noopener")};
ref.parentNode.insertBefore(b,ref.nextSibling)}
if(!document.querySelector('.tabs .tb[data-t="def"]')){
var d=ref.cloneNode(false);d.className="tb hid81";d.setAttribute("data-t","def");d.innerHTML=IS+"Pertahanan";
d.onclick=function(e){e.stopPropagation();buka("def")};
ref.parentNode.insertBefore(d,ref.nextSibling)}
if(!document.querySelector('.tabs .tb[data-t="blk"]')){
var k=ref.cloneNode(false);k.className="tb hid81";k.setAttribute("data-t","blk");k.innerHTML=IB+"IP Diblokir";
k.onclick=function(e){e.stopPropagation();buka("blk")};
ref.parentNode.insertBefore(k,ref.nextSibling)}}
pasang();setTimeout(pasang,800);setTimeout(pasang,2000);setTimeout(pasang,4000);
})();`);

// Tombol blokir IP
if (!globalThis.__d125) {
  globalThis.__d125 = 1;
  {
    const D5_SQL =
      "CREATE TABLE IF NOT EXISTS sec_block (ip TEXT PRIMARY KEY, until INTEGER, reason TEXT, at INTEGER)";
    // Bereskan apa pun di database yang menahan penulisan ke daftar blokir
    const d5Fix = async (db) => {
      const done = [];
      const rows = async (q) => {
        const r = await db.prepare(q).all();
        return (r && r.results) || [];
      };
      for (const t of await rows(
        "SELECT name FROM sqlite_master WHERE type = 'trigger' AND lower(tbl_name) = 'sec_block'",
      )) {
        await db.prepare('DROP TRIGGER IF EXISTS "' + String(t.name).split('"').join('""') + '"').run();
        done.push("Pemicu penahan dihapus: " + t.name);
      }
      const obj = (await rows("SELECT type, sql FROM sqlite_master WHERE lower(name) = 'sec_block'"))[0];
      if (obj && obj.type === "view") {
        await db.prepare("DROP VIEW sec_block").run();
        done.push("Tampilan palsu sec_block dihapus");
      } else if (obj) {
        const cols = await rows("PRAGMA table_info(sec_block)");
        const names = cols.map((c) => String(c.name).toLowerCase());
        const pk = cols
          .filter((c) => c.pk)
          .map((c) => String(c.name).toLowerCase())
          .join(",");
        const bad =
          ["ip", "until", "reason", "at"].some((n) => names.indexOf(n) < 0) ||
          pk !== "ip" ||
          /check\s*\(/i.test(String(obj.sql || ""));
        if (bad) {
          const lama = "sec_block_lama_" + secNow() + "_" + Math.floor(Math.random() * 1000000);
          await db.prepare("ALTER TABLE sec_block RENAME TO " + lama).run();
          done.push("Tabel blokir rusak disimpan sebagai " + lama + " lalu dibuat baru");
        }
      }
      await db.prepare(D5_SQL).run();
      return done;
    };
    const d5Write = async (db, ip, secs, reason) => {
      const now = secNow();
      await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(ip).run();
      await db
        .prepare("INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4)")
        .bind(ip, now + secs, reason, now)
        .run();
      const r = await db.prepare("SELECT until FROM sec_block WHERE ip = ?1").bind(ip).first();
      return !!(r && r.until > now);
    };
    const d5Allowed = async (db, ip) => {
      try {
        const r = await db.prepare("SELECT until FROM sec_allow WHERE ip = ?1").bind(ip).first();
        return !!(r && r.until > secNow());
      } catch (e) {
        return false;
      }
    };
    const D5_API0 = api;
    // @ts-ignore
    api = async function (request, env, url) {
      const p = url.pathname;
      let b = null;
      let cek = false;
      if (request.method === "POST") {
        if (p === "/api/def/diag") cek = true;
        else if (p === "/api/def/block" || p === "/api/sec/aksi") {
          try {
            b = await request.clone().json();
          } catch (e) {
            b = null;
          }
          if (p === "/api/sec/aksi" && !(b && b.aksi === "blokir")) b = null;
        }
      }
      if (!cek && !b) return D5_API0(request, env, url);
      const ip = request.headers.get("CF-Connecting-IP") || "x";
      const origin = request.headers.get("Origin");
      if (request.headers.get("X-Admin") !== "1" || (origin && origin !== url.origin))
        return send({ error: "Permintaan ditolak" }, 403);
      if (!hit("d125:" + ip, 60, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
      if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
      const a = await authenticate(request, env);
      if (!a) return send({ error: "Belum masuk" }, 401);
      const out = (d, st = 200) => send(d, st, a.set);
      const db = secDb(env);
      if (!db) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
      try {
        if (cek) {
          const lap = [];
          const fixed = await d5Fix(db);
          lap.push(fixed.length ? "Diperbaiki: " + fixed.join("; ") : "Database: tidak ada penahan");
          const uji = "192.0.2.254";
          const ok = await d5Write(db, uji, 60, "uji sistem");
          await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(uji).run();
          lap.push(ok ? "Uji blokir: BERHASIL" : "Uji blokir: GAGAL (data tidak tersimpan)");
          const n = await db
            .prepare("SELECT count(*) AS n FROM sec_block WHERE until > ?1")
            .bind(secNow())
            .first();
          lap.push("IP sedang diblokir: " + ((n && n.n) || 0));
          lap.push("IP kamu: " + ip + " (IP ini tidak bisa diblokir)");
          return out({ ok, lap });
        }
        const t = String((b && b.ip) || "").trim();
        if (!secIpOk(t) || t === "x") return out({ error: "Alamat IP tidak valid: " + t.slice(0, 45) }, 400);
        if (t === ip) return out({ error: "Itu alamat IP kamu sendiri, tidak bisa diblokir" }, 400);
        await d5Fix(db);
        if (await d5Allowed(db, t))
          return out(
            { error: "IP ini ada di daftar aman. Hapus dulu di menu Pertahanan, baru blokir." },
            400,
          );
        const jam = [1, 24, 168, 720].indexOf(b.jam) >= 0 ? b.jam : 24;
        if (
          !(await d5Write(db, t, jam * 3600, String(b.alasan || "Diblokir manual oleh admin").slice(0, 120)))
        )
          return out(
            { error: "Database tidak menyimpan blokir. Buka IP Diblokir lalu tekan Cek & perbaiki." },
            500,
          );
        SEC_BLK.delete(t);
        try {
          await writeLog(env, a.email || "admin", "blokir_ip", { note: t + " " + jam + " jam" });
        } catch (e) {}
        return out({ ok: true });
      } catch (e) {
        return out({ error: "Gagal: " + String((e && e.message) || e).slice(0, 180) }, 500);
      }
    };
  }

  ADMIN_ADDON.push(`(function(){
if(window.__pd125)return;window.__pd125=1;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function kartu(){
var box=document.getElementById("pd123in");if(!box||document.getElementById("cek125"))return;
var h=document.querySelector("#pd123 h3");if(!h||h.textContent!=="IP Diblokir"||!box.querySelector("select"))return;
var c=el("div","cd");c.id="cek125";c.appendChild(el("h4","","Blokir tidak jalan?"));
var btn=el("button","pr","Cek & perbaiki");btn.type="button";
var res=el("div","non","");
btn.onclick=function(){res.textContent="Memeriksa...";
fetch("/api/def/diag",{method:"POST",credentials:"same-origin",headers:{"X-Admin":"1","Content-Type":"application/json"},body:"{}"}).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}
res.textContent="";
if(j&&j.lap){j.lap.forEach(function(s){res.appendChild(el("div","",s))})}else{res.textContent="Kode "+r.status+": "+((j&&j.error)||t.slice(0,150))}})}).catch(function(e){res.textContent="Gagal terhubung: "+e.message})};
c.appendChild(btn);c.appendChild(res);box.appendChild(c)}
new MutationObserver(kartu).observe(document.body,{childList:true,subtree:true});
})();`);
}

// Daftar IP terblokir
ADMIN_ADDON.push(`(function(){
if(window.__pd126)return;window.__pd126=1;
function sembunyi(e){if(e&&e.style.display!=="none")e.style.display="none"}
function rapikan(){
var sc=document.querySelectorAll(".sc");
for(var i=0;i<sc.length;i++){if(sc[i].textContent==="IP diblokir"){sembunyi(sc[i]);var n=sc[i].nextElementSibling;if(n&&n.classList.contains("cd"))sembunyi(n)}}
var bl=document.querySelectorAll(".loc span.bl");
for(var k=0;k<bl.length;k++){if(bl[k].textContent==="[diblokir]")sembunyi(bl[k].closest(".loc"))}
}
new MutationObserver(rapikan).observe(document.body,{childList:true,subtree:true,characterData:true});
rapikan();
})();`);

// Panel belajar
if (!globalThis.__h131a) {
  globalThis.__h131a = 1;
  {
    const HR = 86400000,
      ZW = 8 * 3600000;
    const J0 = { o: 9180, c: 10080, a: 10620 };
    const jadwalOk = (/** @type {any} */ j) =>
      !!j &&
      [j.o, j.c, j.a].every(Number.isInteger) &&
      j.o >= 0 &&
      j.o < 10080 &&
      j.c > j.o &&
      j.a >= j.c &&
      j.a < j.o + 10080;
    const iso = (/** @type {number} */ ms) => new Date(ms + ZW).toISOString().slice(0, 10);
    const senin = (/** @type {number} */ ms) => {
      const d = new Date(ms + ZW);
      return iso(ms - ((d.getUTCDay() + 6) % 7) * HR);
    };
    const jendela = (/** @type {string} */ wk, /** @type {any} */ J) => {
      const m = Date.parse(wk + "T00:00:00Z") - ZW;
      return { wk, start: m + J.o * 60000, end: m + J.c * 60000, announce: m + J.a * 60000 };
    };
    const sekarang = (/** @type {any} */ c, /** @type {number} */ now) => {
      if (c.force) return c.force;
      const cur = senin(now),
        prev = jendela(iso(Date.parse(cur + "T00:00:00Z") - 7 * HR), c.jadwal);
      return now < prev.announce ? prev : jendela(cur, c.jadwal);
    };
    const fase = (/** @type {any} */ s, /** @type {number} */ now) =>
      now < s.start ? "before" : now < s.end ? "open" : now < s.announce ? "wait" : "done";

    async function siap(/** @type {any} */ env) {
      for (const q of [
        "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
        "CREATE TABLE IF NOT EXISTS bl_quiz (uid TEXT, day TEXT, wk TEXT, lvl TEXT, topic INTEGER, score INTEGER, ts INTEGER, PRIMARY KEY (uid, day, topic))",
        "CREATE TABLE IF NOT EXISTS bl_ex (uid TEXT, wk TEXT, lvl TEXT, name TEXT, email TEXT, dob TEXT, status TEXT, warns INTEGER, started INTEGER, finished INTEGER, score INTEGER, cert TEXT, PRIMARY KEY (uid, wk))",
        "CREATE TABLE IF NOT EXISTS bl_wk (wk TEXT PRIMARY KEY, st INTEGER, en INTEGER, an INTEGER)",
      ])
        await env.DB.prepare(q).run();
    }
    async function baca(/** @type {any} */ env) {
      /** @type {any} */
      const c = { minAvg: 85, minQuiz: 3, examMin: 90, force: null, jadwal: J0 };
      const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'bl_cfg'").first();
      if (r && r.v) {
        try {
          const o = JSON.parse(r.v);
          if (o.minAvg >= 0 && o.minAvg <= 100) c.minAvg = Number(o.minAvg);
          if (o.minQuiz >= 0 && o.minQuiz <= 30) c.minQuiz = parseInt(o.minQuiz, 10);
          if (o.examMin >= 5 && o.examMin <= 300) c.examMin = parseInt(o.examMin, 10);
          if (jadwalOk(o.jadwal)) c.jadwal = o.jadwal;
          const f = o.force;
          if (f && f.wk && f.start && f.end && f.announce)
            c.force = {
              wk: String(f.wk),
              start: Number(f.start),
              end: Number(f.end),
              announce: Number(f.announce),
            };
        } catch (e) {}
      }
      const now = Date.now();
      if (c.force && now > c.force.announce + HR && now >= jendela(c.force.wk, c.jadwal).announce)
        c.force = null;
      return c;
    }
    const tulis = (/** @type {any} */ env, /** @type {any} */ c) =>
      env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('bl_cfg', ?1, NULL)")
        .bind(JSON.stringify(c))
        .run();
    const simpanWk = (/** @type {any} */ env, /** @type {any} */ s) =>
      env.DB.prepare("INSERT OR REPLACE INTO bl_wk (wk, st, en, an) VALUES (?1,?2,?3,?4)")
        .bind(s.wk, s.start, s.end, s.announce)
        .run();

    async function data(/** @type {any} */ env) {
      const c = await baca(env),
        now = Date.now(),
        s = sekarang(c, now);
      const stats = { done: 0, started: 0, blocked: 0, quiz: 0 };
      for (const x of (
        await env.DB.prepare("SELECT status, COUNT(*) AS n FROM bl_ex WHERE wk = ?1 GROUP BY status")
          .bind(s.wk)
          .all()
      ).results || [])
        stats[/** @type {"done"} */ (x.status)] = x.n;
      const z = await env.DB.prepare("SELECT COUNT(*) AS n FROM bl_quiz WHERE wk = ?1")
        .bind(senin(now))
        .first();
      stats.quiz = (z && z.n) || 0;
      let wkP = s.wk;
      if (!(await env.DB.prepare("SELECT 1 AS x FROM bl_ex WHERE wk = ?1 LIMIT 1").bind(wkP).first())) {
        const last = await env.DB.prepare("SELECT wk FROM bl_ex ORDER BY started DESC LIMIT 1").first();
        if (last) wkP = last.wk;
      }
      const peserta =
        (
          await env.DB.prepare(
            "SELECT uid, name, lvl, status, score, warns, started FROM bl_ex WHERE wk = ?1 ORDER BY (status = 'done') DESC, score DESC, started ASC LIMIT 100",
          )
            .bind(wkP)
            .all()
        ).results || [];
      let app = null;
      try {
        const p = await env.DB.prepare("SELECT v FROM kv WHERE k = 'bl_patch'").first();
        if (p) app = JSON.parse(p.v);
      } catch (e) {}
      return {
        now,
        minAvg: c.minAvg,
        minQuiz: c.minQuiz,
        examMin: c.examMin,
        jadwal: c.jadwal,
        khusus: !!c.force,
        aktif: { wk: s.wk, start: s.start, end: s.end, announce: s.announce, phase: fase(s, now) },
        stats,
        pesertaWk: wkP,
        peserta,
        app,
      };
    }

    async function aksi(/** @type {any} */ env, /** @type {any} */ b) {
      const c = await baca(env),
        now = Date.now(),
        s = sekarang(c, now),
        ph = fase(s, now);
      const a = String(b.action || "");
      if (a === "syarat") {
        const ma = Number(b.minAvg),
          mq = Number(b.minQuiz),
          em = Number(b.examMin);
        if (
          !(ma >= 0 && ma <= 100) ||
          !Number.isInteger(mq) ||
          !(mq >= 0 && mq <= 30) ||
          !Number.isInteger(em) ||
          !(em >= 5 && em <= 300)
        )
          return "Nilai di luar batas (nilai 0-100, kuis 0-30, waktu 5-300 menit)";
        c.minAvg = ma;
        c.minQuiz = mq;
        c.examMin = em;
      } else if (a === "jadwal") {
        const j = { o: Number(b.o), c: Number(b.c), a: Number(b.a) };
        if (!jadwalOk(j))
          return "Urutan jadwal salah: dibuka, lalu ditutup, lalu pengumuman (sebelum ujian minggu depan dibuka).";
        c.jadwal = j;
        await env.DB.prepare("DELETE FROM bl_wk WHERE an > ?1").bind(now).run();
      } else if (a === "buka") {
        const jam = Number(b.jam);
        if (!(jam >= 0.25 && jam <= 24)) return "Lama dibuka 15 menit sampai 24 jam";
        const end = now + Math.round(jam * 3600000);
        c.force = { wk: senin(now), start: now, end, announce: end + 300000 };
      } else if (a === "tutup") {
        if (ph !== "open") return "Ujian sedang tidak dibuka";
        c.force = { wk: s.wk, start: s.start, end: now, announce: Math.max(s.announce, now + 300000) };
      } else if (a === "umumkan") {
        if (ph === "before") return "Ujian belum dibuka, belum ada yang bisa diumumkan";
        if (ph === "done") return "Hasil sudah diumumkan";
        c.force = { wk: s.wk, start: s.start, end: Math.min(s.end, now), announce: now };
        await simpanWk(env, c.force);
      } else if (a === "khusus") {
        const st = Number(b.start),
          en = Number(b.end),
          an = Number(b.announce);
        if (!(st > 0 && en > st && an >= en)) return "Urutan salah: waktu buka, lalu tutup, lalu pengumuman.";
        if (an <= now) return "Waktu pengumuman sudah lewat";
        if (an - st > 14 * HR || st < now - 14 * HR) return "Rentang jadwal khusus paling lama 14 hari";
        c.force = { wk: senin(st), start: st, end: en, announce: an };
        await env.DB.prepare("DELETE FROM bl_wk WHERE wk = ?1").bind(c.force.wk).run();
      } else if (a === "batal") {
        if (c.force) {
          if (c.force.announce <= now) await simpanWk(env, c.force);
          else
            await env.DB.prepare("DELETE FROM bl_wk WHERE wk = ?1 AND an > ?2").bind(c.force.wk, now).run();
          c.force = null;
        }
      } else if (a === "ulang") {
        const r = await env.DB.prepare("DELETE FROM bl_ex WHERE uid = ?1 AND wk = ?2")
          .bind(String(b.uid || ""), String(b.wk || ""))
          .run();
        if (r && r.meta && r.meta.changes === 0) return "Peserta tidak ditemukan";
        return "";
      } else return "Aksi tidak dikenal";
      await tulis(env, c);
      return "";
    }

    const API131 = api;
    // @ts-ignore
    api = async function (/** @type {Request} */ request, /** @type {any} */ env, /** @type {URL} */ url) {
      if (url.pathname !== "/api/belajar131") return API131(request, env, url);
      if (request.method !== "GET" && request.method !== "POST")
        return send({ error: "Metode tidak didukung" }, 405);
      if (request.method === "POST") {
        if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
        const origin = request.headers.get("Origin");
        if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
      }
      if (!hit("bl131:" + (request.headers.get("CF-Connecting-IP") || "x"), 90, 60000))
        return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
      if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
      const a = await authenticate(request, env);
      if (!a) return send({ error: "Belum masuk" }, 401);
      const out = (/** @type {any} */ d, st = 200) => send(d, st, a.set);
      if (!env.DB) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
      try {
        await siap(env);
        if (request.method === "POST") {
          /** @type {any} */
          let b;
          try {
            b = await request.json();
          } catch (e) {
            return out({ error: "Permintaan tidak valid" }, 400);
          }
          const err = await aksi(env, b || {});
          if (err) return out({ error: err }, 400);
          await writeLog(env, a.email, "update_belajar", { act: String(b.action) });
        }
        return out(await data(env));
      } catch (e) {
        return out(
          {
            error:
              "Gagal memproses: " +
              String(e && /** @type {any} */ (e).message ? /** @type {any} */ (e).message : e).slice(0, 120),
          },
          500,
        );
      }
    };

    // menonaktifkan panel lama, lalu memasang panel baru
    ADMIN_ADDON.unshift(`(function(){if(window.__bl131a)return;window.__bl131a=1;window.__bl114a=1;
var IC='<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/></svg>';
var C="";
C+="#bj{position:fixed;inset:0;z-index:99999;display:none;overflow:auto;background:#0a0918;color:#eeecff;font-family:inherit;-webkit-overflow-scrolling:touch}#bj.on{display:block}";
C+="#bj *{box-sizing:border-box}#bj .w{max-width:560px;margin:0 auto;padding:0 14px calc(env(safe-area-inset-bottom) + 40px)}";
C+="#bj .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 12px) 0 12px;background:#0a0918}";
C+="#bj .hd b{display:block;font-size:19px}#bj .hd small{display:flex;align-items:center;gap:6px;font-size:12px;color:#a9a3d9}#bj .hd small i{width:8px;height:8px;border-radius:50%;background:#7dffb2}#bj .hd small.off i{background:#ff8a8a}";
C+="#bj .tt{flex:1}#bj .x{width:44px;height:44px;border-radius:14px;border:1px solid rgba(139,123,255,.3);background:#15132b;color:#fff;font-size:22px}";
C+="#bj .cd{background:#14122a;border:1px solid rgba(139,123,255,.22);border-radius:20px;padding:16px;margin:12px 0}";
C+="#bj .hero{background:linear-gradient(150deg,#2a2163,#171334 60%,#121027);border-color:rgba(139,123,255,.5);text-align:center}";
C+="#bj .bd{display:inline-block;padding:5px 13px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(139,123,255,.22);color:#cfc8ff}";
C+="#bj .bd.open{background:rgba(125,255,178,.16);color:#8dffbd}#bj .bd.wait{background:rgba(255,205,110,.16);color:#ffd98e}";
C+="#bj .lb{margin-top:12px;font-size:12.5px;color:#b9b3e6}#bj .big{font-size:36px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.2}";
C+="#bj .tl{margin:14px 0 4px;text-align:left}#bj .tl div{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.08);font-size:13px}";
C+="#bj .tl i{width:12px;height:12px;border-radius:50%;border:2px solid #8b7bff;flex:none}#bj .tl .ok i{background:#8b7bff}#bj .tl span{flex:1;color:#b9b3e6}#bj .tl b{font-size:13px}";
C+="#bj button.b{display:block;width:100%;min-height:48px;margin-top:10px;border-radius:14px;border:1px solid rgba(139,123,255,.4);background:#1d1a3d;color:#eeecff;font-size:14.5px;font-weight:700}";
C+="#bj button.b.p{border:0;background:linear-gradient(90deg,#8b7bff,#6c5ce7);color:#fff}#bj button.b.d{border-color:rgba(255,120,150,.45);background:rgba(255,120,150,.1);color:#ffb3c2}#bj button:disabled{opacity:.5}";
C+="#bj .row{display:flex;gap:8px}#bj .row>*{flex:1;min-width:0}";
C+="#bj .st{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#bj .st div{background:#14122a;border:1px solid rgba(139,123,255,.22);border-radius:16px;padding:12px 4px;text-align:center}#bj .st b{display:block;font-size:22px}#bj .st span{font-size:11px;color:#a9a3d9}";
C+="#bj h4{margin:0 0 4px;font-size:15.5px}#bj p{margin:0 0 8px;font-size:12.5px;line-height:1.55;color:#a9a3d9}";
C+="#bj label{display:block;margin:12px 0 6px;font-size:12.5px;color:#cfc8ff}";
C+="#bj input,#bj select{width:100%;min-width:0;height:48px;border-radius:12px;border:1px solid rgba(139,123,255,.35);background:#0c0b1d;color:#fff;padding:0 12px;font-size:16px;color-scheme:dark}";
C+="#bj .ps{display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid rgba(255,255,255,.08)}#bj .ps div{flex:1;min-width:0}#bj .ps b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bj .ps span{font-size:12px;color:#a9a3d9}";
C+="#bj .ps button{min-height:40px;padding:0 12px;border-radius:12px;border:1px solid rgba(139,123,255,.4);background:transparent;color:#cfc8ff;font-size:12.5px}";
C+="#bj .nt{position:fixed;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 16px);z-index:3;max-width:532px;margin:0 auto;padding:13px 16px;border-radius:14px;background:#2a2163;border:1px solid #8b7bff;font-size:13.5px;text-align:center;display:none}#bj .nt.on{display:block}#bj .nt.bad{background:#3d1726;border-color:#ff7896}";
var st=document.createElement("style");st.textContent=C;document.head.appendChild(st);
var ov=null,D=null,OFF=0,T1=null,T2=null,NT=null,BUSY=false,SEQ=0,DIRTY={s:false,j:false,k:false};
var HARI=["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"];
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function p2(n){return n<10?"0"+n:""+n}
function fmt(ms){try{return new Date(ms).toLocaleString("id-ID",{timeZone:"Asia/Makassar",weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" WITA"}catch(e){return String(ms)}}
function sisa(ms){if(ms<0)ms=0;var s=Math.floor(ms/1000),d=Math.floor(s/86400);s%=86400;var h=Math.floor(s/3600);s%=3600;return(d>0?d+" hari ":"")+p2(h)+":"+p2(Math.floor(s/60))+":"+p2(s%60)}
function keInput(ms){return new Date(ms+28800000).toISOString().slice(0,16)}
function dariInput(v){return v?Date.parse(v+":00+08:00"):0}
function note(t,bad){var n=$("bjnt");if(!n)return;n.textContent=t;n.className="nt on"+(bad?" bad":"");clearTimeout(NT);NT=setTimeout(function(){n.className="nt"},bad?6000:2500)}
function hidup(ok){var s=$("bjlive");if(!s)return;s.className=ok?"":"off";s.lastChild.textContent=ok?"Langsung, diperbarui otomatis":"Koneksi terputus, mencoba lagi"}
function call(body,done){
if(body&&BUSY)return;
if(body){BUSY=true;note("Memproses...")}
var my=++SEQ;
var o=body?{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-Admin":"1"},body:JSON.stringify(body)}:{credentials:"same-origin",cache:"no-store"};
fetch("/api/belajar131",o).then(function(r){return r.json()}).then(function(j){
if(body)BUSY=false;
if(j.error){note(j.error,true);if(!body)hidup(false);return}
if(!body&&(my!==SEQ||BUSY))return;
if(done)done();
D=j;OFF=j.now-Date.now();hidup(true);gambar();if(body)note("Tersimpan. Aplikasi ikut berubah dalam beberapa detik.")
}).catch(function(){if(body){BUSY=false;note("Gagal. Coba lagi.",true)}hidup(false)})}
function tombol(txt,cls,fn){var b=el("button","b"+(cls?" "+cls:""),txt);b.type="button";b.onclick=fn;return b}
function kerja(body,tanya){if(tanya&&!confirm(tanya))return;call(body)}
function jam(){
if(!D||!$("bjcd"))return;
var a=D.aktif,n=Date.now()+OFF,t={before:a.start,open:a.end,wait:a.announce}[a.phase]||0;
$("bjcd").textContent=t?sisa(t-n):"Selesai";
if(t&&n>t+1500&&!BUSY){t=0;a.phase=n<a.end?"open":(n<a.announce?"wait":"done");call(null)}}
function hero(){
var h=$("bjhero");h.textContent="";var a=D.aktif,p=a.phase;
var nama={before:"Menunggu dibuka",open:"Ujian sedang berlangsung",wait:"Menunggu pengumuman",done:"Hasil sudah diumumkan"}[p];
h.appendChild(el("span","bd "+p,nama+(D.khusus?" - jadwal khusus":"")));
h.appendChild(el("div","lb",{before:"Dibuka dalam",open:"Ditutup dalam",wait:"Pengumuman dalam",done:"Ujian minggu ini"}[p]));
var cd=el("div","big","");cd.id="bjcd";h.appendChild(cd);
var tl=el("div","tl");var n=Date.now()+OFF;
[["Ujian dibuka",a.start],["Ujian ditutup",a.end],["Pengumuman",a.announce]].forEach(function(x){var r=el("div",n>=x[1]?"ok":"");r.appendChild(el("i"));r.appendChild(el("span","",x[0]));r.appendChild(el("b","",fmt(x[1])));tl.appendChild(r)});
h.appendChild(tl);
var run=D.stats.started||0,awas=run?" Ada "+run+" peserta yang masih mengerjakan.":"";
if(p==="open"){h.appendChild(tombol("Umumkan hasil sekarang","p",function(){kerja({action:"umumkan"},"Tutup ujian dan umumkan hasil sekarang?"+awas)}));
h.appendChild(tombol("Tutup ujian saja","d",function(){kerja({action:"tutup"},"Tutup ujian sekarang?"+awas)}))}
else if(p==="wait")h.appendChild(tombol("Umumkan hasil sekarang","p",function(){kerja({action:"umumkan"},"Umumkan hasil sekarang ke semua peserta?"+awas)}));
if(p!=="open"){var row=el("div","row");var sel=el("select");sel.id="bjlama";sel.setAttribute("aria-label","Lama ujian dibuka");
[["0.5","Dibuka 30 menit"],["1","Dibuka 1 jam"],["2","Dibuka 2 jam"],["6","Dibuka 6 jam"],["24","Dibuka 24 jam"]].forEach(function(o){var op=el("option","",o[1]);op.value=o[0];sel.appendChild(op)});
sel.value=window.__bjlama||"2";sel.onchange=function(){window.__bjlama=sel.value};
var b=tombol("Buka ujian sekarang","p",function(){kerja({action:"buka",jam:Number(sel.value)},"Buka ujian sekarang untuk semua peserta?")});b.style.marginTop="0";
sel.style.marginTop="0";row.style.marginTop="10px";row.appendChild(sel);row.appendChild(b);h.appendChild(row)}
if(D.khusus)h.appendChild(tombol("Kembali ke jadwal mingguan","",function(){kerja({action:"batal"},"Hapus jadwal khusus dan kembali ke jadwal mingguan?")}));
jam()}
function isi(){
var f=document.activeElement;
if(!DIRTY.s&&f!==$("bjma")&&f!==$("bjmq")&&f!==$("bjem")){$("bjma").value=D.minAvg;$("bjmq").value=D.minQuiz;$("bjem").value=D.examMin}
if(!DIRTY.j)[["o",D.jadwal.o],["c",D.jadwal.c],["a",D.jadwal.a]].forEach(function(x){var d=$("bjd"+x[0]),t=$("bjt"+x[0]);if(f===d||f===t)return;d.value=String(Math.floor(x[1]/1440));var m=x[1]%1440;t.value=p2(Math.floor(m/60))+":"+p2(m%60)});
if(!DIRTY.k){var a=D.aktif,n=Date.now()+OFF;var s=D.khusus?a.start:Math.ceil(n/3600000)*3600000+3600000;
var v={bks:s,bke:D.khusus?a.end:s+7200000,bka:D.khusus?a.announce:s+10800000};
for(var k in v)if(f!==$(k))$(k).value=keInput(v[k])}}
function peserta(){
var box=$("bjps");box.textContent="";
if(!D.peserta.length){box.appendChild(el("p","","Belum ada peserta ujian."));return}
box.appendChild(el("p","","Minggu mulai "+D.pesertaWk+" - "+D.peserta.length+" peserta. Satu peserta hanya bisa ujian sekali per minggu."));
D.peserta.forEach(function(r){var row=el("div","ps"),x=el("div");x.appendChild(el("b","",r.name||"Peserta"));
var s={done:"Selesai, nilai "+r.score,started:"Sedang mengerjakan",blocked:"Dikeluarkan"}[r.status]||r.status;
x.appendChild(el("span","",String(r.lvl).toUpperCase()+" - "+s));row.appendChild(x);
var b=el("button","","Izinkan ulang");b.type="button";b.onclick=function(){kerja({action:"ulang",uid:r.uid,wk:D.pesertaWk},"Hapus hasil ujian "+(r.name||"peserta")+" supaya bisa ikut lagi? Nilai dan sertifikatnya ikut terhapus.")};
row.appendChild(b);box.appendChild(row)})}
function gambar(){
if(!ov||!D)return;
if(document.activeElement!==$("bjlama"))hero();else jam();
var s=$("bjst");s.textContent="";
[[D.stats.done,"Selesai"],[D.stats.started,"Mengerjakan"],[D.stats.blocked,"Dikeluarkan"],[D.stats.quiz,"Kuis minggu ini"]].forEach(function(x){var d=el("div");d.appendChild(el("b","",x[0]||0));d.appendChild(el("span","",x[1]));s.appendChild(d)});
isi();peserta();
var ap=$("bjapp");
ap.textContent=!D.app?"Aplikasi utama belum terdeteksi memakai file 131a. Pasang di worker utama lalu buka Anderla Belajar sekali.":((D.app.halaman?"Aplikasi utama sudah memakai versi baru.":"Halaman Belajar lama tidak dikenali, sebagian perbaikan tampilan belum berlaku.")+(D.app.sert?"":" Kode sertifikat lama tidak dikenali."))}
function hariOpsi(){var h="";for(var i=0;i<14;i++)h+='<option value="'+i+'">'+HARI[i%7]+(i>6?" depan":"")+'</option>';return h}
function barisJadwal(k,label){return '<label>'+label+'</label><div class="row"><select id="bjd'+k+'" aria-label="Hari '+label+'">'+hariOpsi()+'</select><input id="bjt'+k+'" type="time" aria-label="Jam '+label+'"></div>'}
function bikin(){
ov=el("div");ov.id="bj";
var h='<div class="w"><div class="hd"><div class="tt"><b>Anderla Belajar</b><small id="bjlive"><i></i><span>Memuat...</span></small></div><button type="button" class="x" id="bjx" aria-label="Tutup">&times;</button></div>';
h+='<div class="cd hero" id="bjhero">Memuat...</div><div class="st" id="bjst"></div>';
h+='<div class="cd"><h4>Jadwal mingguan</h4><p>Berulang otomatis tiap minggu. Waktu memakai WITA.</p>'+barisJadwal("o","Ujian dibuka")+barisJadwal("c","Ujian ditutup")+barisJadwal("a","Pengumuman hasil")+'<button type="button" class="b p" id="bjsj">Simpan jadwal mingguan</button></div>';
h+='<div class="cd"><h4>Jadwal khusus (sekali)</h4><p>Untuk tanggal tertentu. Menggantikan jadwal mingguan sampai hasilnya diumumkan.</p><label>Ujian dibuka</label><input id="bks" type="datetime-local"><label>Ujian ditutup</label><input id="bke" type="datetime-local"><label>Pengumuman hasil</label><input id="bka" type="datetime-local"><button type="button" class="b p" id="bjsk">Pasang jadwal khusus</button></div>';
h+='<div class="cd"><h4>Syarat ujian</h4><label>Nilai rata-rata minimal (0-100)</label><input id="bjma" type="number" inputmode="numeric"><label>Jumlah kuis minimal dalam seminggu</label><input id="bjmq" type="number" inputmode="numeric"><label>Lama mengerjakan ujian (menit)</label><input id="bjem" type="number" inputmode="numeric"><button type="button" class="b p" id="bjss">Simpan syarat</button></div>';
h+='<div class="cd"><h4>Peserta</h4><div id="bjps"></div></div><p id="bjapp"></p></div><div class="nt" id="bjnt" role="status"></div>';
ov.innerHTML=h;document.body.appendChild(ov);
$("bjx").onclick=tutup;
["bjma","bjmq","bjem"].forEach(function(i){$(i).oninput=function(){DIRTY.s=true}});
["bjdo","bjto","bjdc","bjtc","bjda","bjta"].forEach(function(i){$(i).oninput=function(){DIRTY.j=true}});
["bks","bke","bka"].forEach(function(i){$(i).oninput=function(){DIRTY.k=true}});
$("bjss").onclick=function(){if($("bjma").value===""||$("bjmq").value===""||$("bjem").value===""){note("Isi ketiga angkanya",true);return}
call({action:"syarat",minAvg:Number($("bjma").value),minQuiz:Number($("bjmq").value),examMin:Number($("bjem").value)},function(){DIRTY.s=false;if(document.activeElement)document.activeElement.blur()})};
$("bjsj").onclick=function(){var v={};var kosong=false;["o","c","a"].forEach(function(k){var t=$("bjt"+k).value.split(":");if(t.length<2)kosong=true;v[k]=Number($("bjd"+k).value)*1440+Number(t[0])*60+Number(t[1])});
if(kosong){note("Isi jam untuk ketiganya",true);return}
call({action:"jadwal",o:v.o,c:v.c,a:v.a},function(){DIRTY.j=false;if(document.activeElement)document.activeElement.blur()})};
$("bjsk").onclick=function(){var s=dariInput($("bks").value),e=dariInput($("bke").value),a=dariInput($("bka").value);
if(!s||!e||!a){note("Isi ketiga waktunya",true);return}
if(!confirm("Pasang jadwal khusus? Dibuka "+fmt(s)+", pengumuman "+fmt(a)+"."))return;
call({action:"khusus",start:s,end:e,announce:a},function(){DIRTY.k=false;if(document.activeElement)document.activeElement.blur()})}}
function buka(){
if(!ov)bikin();
DIRTY={s:false,j:false,k:false};ov.classList.add("on");call(null);
clearInterval(T1);clearInterval(T2);
T1=setInterval(jam,1000);
T2=setInterval(function(){if(!document.hidden&&!BUSY)call(null)},5000)}
function tutup(){clearInterval(T1);clearInterval(T2);if(ov)ov.classList.remove("on")}
function pasang(){
var ref=document.querySelector('.tabs .tb[data-t="uji"]')||document.querySelector('.tabs .tb[data-t="lnc"]');
if(ref&&!document.querySelector('.tabs .tb[data-t="bljr"]')){
var b=ref.cloneNode(false);b.className="tb hid81";b.setAttribute("data-t","bljr");b.innerHTML=IC+"Belajar";b.onclick=function(e){e.stopPropagation();buka()};
ref.parentNode.insertBefore(b,ref.nextSibling)}
var nr=document.querySelector('.nv[data-t="uji"]')||document.querySelector('.nv[data-t="lnc"]');
if(nr&&!document.querySelector('.nv[data-t="bljr"]')){
var n=nr.cloneNode(false);n.className="nv";n.setAttribute("data-t","bljr");n.innerHTML=IC+"Belajar";n.onclick=function(e){e.stopPropagation();buka()};
nr.parentNode.insertBefore(n,nr.nextSibling)}}
var mo=0;(function coba(){pasang();if(++mo<12)setTimeout(coba,700)})();
})();`);
  }
}

// Tampilan HP
if (!globalThis.__x133b) {
  globalThis.__x133b = true;

  // 1) Buang potongan lama yang membuat error di halaman (memang tidak pernah jalan).
  for (let i = ADMIN_ADDON.length - 1; i >= 0; i--)
    if (/^\s*</.test(String(ADMIN_ADDON[i]))) ADMIN_ADDON.splice(i, 1);

  // 2) Catatan "banjir" salah dari sebelum perbaikan (31 permintaan/10 detik) tidak lagi memicu blokir otomatis.
  if (typeof secUpsert === "function" && typeof SEC88_AUTO !== "undefined") {
    const UP133 = secUpsert;
    // @ts-ignore
    secUpsert = async function (env, x) {
      let skip = false;
      try {
        const db = secDb(env);
        if (db && x && x.kind === "Banjir permintaan (DoS)") {
          const real = await db
            .prepare(
              "SELECT 1 AS y FROM sec_events WHERE ip = ?1 AND kind = 'banjir' AND at >= ?2 AND COALESCE(detail,'') <> '31 permintaan/10 detik' LIMIT 1",
            )
            .bind(x.ip, secNow() - 86400)
            .first();
          skip = !real;
        }
      } catch (e) {}
      const k = skip ? SEC88_AUTO.indexOf("Banjir permintaan (DoS)") : -1;
      if (k >= 0) SEC88_AUTO.splice(k, 1);
      try {
        return await UP133(env, x);
      } finally {
        if (k >= 0) SEC88_AUTO.push("Banjir permintaan (DoS)");
      }
    };
  }

  // 3) Tampilan: kartu pengguna tidak melebar keluar layar, tulisan di kotak teks terbaca, angka grafik tidak dobel.
  ADMIN_ADDON.push(`(function(){
if(window.__x133)return;window.__x133=1;
var st=document.createElement("style");
st.textContent="textarea{color:#eef2ff}.lst{grid-template-columns:minmax(0,1fr)!important}.lst>*{min-width:0}@media(min-width:900px){.lst{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}}";
document.head.appendChild(st);
function rapikan(){
var s=document.querySelectorAll(".cv svg");
for(var i=0;i<s.length;i++){
var t=s[i].querySelectorAll("text"),seen={},n;
for(n=t.length-1;n>=0;n--){
if(t[n].getAttribute("text-anchor")!=="end")continue;
var v=t[n].textContent;
if(v==="0")continue;
if(seen[v]){if(t[n].style.display!=="none")t[n].style.display="none"}else seen[v]=1}}}
var q=0;
new MutationObserver(function(){if(q)return;q=1;setTimeout(function(){q=0;rapikan()},60)}).observe(document.body,{childList:true,subtree:true});
rapikan();
})();`);
}

// Garis tipis dan tema
// Hanya tampilan: tidak mengubah login, data, tombol, atau alamat API.
if (typeof ADMIN_ADDON !== "undefined" && !globalThis.__a142) {
globalThis.__a142 = 1;
ADMIN_ADDON.push(`(function(){
if(window.__a142)return;window.__a142=1;
var D=document,R=D.documentElement,KEY="anderla_adm_tema";

function titik(){
var c="",S=14,N=420,i,j,x,y,r;
for(j=0,y=4;y<N;j++,y+=S){for(x=4+(j%2)*(S/2);x<N;x+=S){r=(1-Math.sqrt(x*x+y*y)/400)*4.4;if(r>=0.6)c+="<circle cx='"+x+"' cy='"+y+"' r='"+r.toFixed(1)+"'/>"}}
var svg="<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><g fill='#3b82f6' fill-opacity='.22'>"+c+"</g></svg>";
return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'"),radial-gradient(circle at 0 0,rgba(37,99,235,.17),rgba(37,99,235,0) 440px)';
}

var css=""
+":root{--bg142:"+titik()+"}"
+"html[data-tema=dark]{--line:rgba(255,255,255,.075)}"
+"html body{background-image:var(--bg142)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important;background-attachment:scroll!important}"
+"html #pd123,html #bj{background-image:var(--bg142)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important}"
+"html .top{background:transparent!important;border-bottom:1px solid var(--line)!important}"
+"html .top.gulir142{background:var(--bg)!important}"
+"html button,html .st,html .cc,html .oc,html .lc,html .lc2,html .mo .cd,html .st2,html .qa{box-shadow:none!important}"
+"html .st,html .cc,html .oc,html .lc,html .lc2,html .ib,html .chip,html .srch,html input,html select,html textarea,html .tg,html .qa,html #pd123 div,html #bj div{border-color:var(--line)!important}"
+"html .tabs{border-top:1px solid var(--line)!important}"
+"#tm142b{margin-left:auto}#tm142b~.ib{margin-left:0!important}"
+"#tm142b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
+"html[data-tema=light]{--bg:#fafafa;--side:#ffffff;--fg:#09090b;--mut:#52525b;--line:rgba(9,9,11,.08);--card:#ffffff;--card2:#f4f4f5;--ac:#2563eb;--ac2:#2563eb;--ok:#15803d;--warn:#b45309;--bad:#dc2626;color-scheme:light}"
+"html[data-tema=dark]{color-scheme:dark}";
var st=D.createElement("style");st.textContent=css;D.head.appendChild(st);

/* Mode terang: warna gelap dari semua gaya yang sudah ada diterjemahkan otomatis */
var WARNA=new RegExp("rgba?[(][^)]*[)]|#[0-9a-fA-F]{3,8}","g");
var PROP=new RegExp("^(color|fill|stroke|-webkit-text-fill-color|background|background-color|background-image|border|border-top|border-bottom|border-left|border-right|border-color|border-top-color|border-bottom-color|border-left-color|border-right-color)$");
function urai(t){
var a;
if(t.charAt(0)==="#"){var h=t.slice(1);if(h.length<6){h=h.split("").map(function(c){return c+c}).join("")}
a=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1];}
else{a=t.slice(t.indexOf("(")+1,-1).split(",").map(parseFloat);if(a.length<4)a.push(1);}
return a.some(isNaN)?null:a;
}
function terang(a){return (0.2126*a[0]+0.7152*a[1]+0.0722*a[2])/255}
function sebar(a){return Math.max(a[0],a[1],a[2])-Math.min(a[0],a[1],a[2])}
function rgb(r,g,b,al){return "rgba("+Math.round(r)+","+Math.round(g)+","+Math.round(b)+","+al+")"}
function ubah(t,peran,aksen){
var a=urai(t);if(!a)return t;
var l=terang(a),s=sebar(a),al=a[3];
if(al===0)return t;
if(peran==="latar"){
if(l<0.26&&s<110)return (al>=0.55&&al<0.75)?rgb(9,9,11,0.4):rgb(255,255,255,al);
if(l>0.85&&al<0.3)return rgb(9,9,11,al*0.5);
return t;}
if(peran==="garis"){
if(l<0.35&&s<110)return rgb(9,9,11,0.08);
if(l>0.8&&s<60)return rgb(9,9,11,Math.min(al,0.1));
return t;}
if(aksen)return t;
if(s<95){if(l>0.72)return rgb(9,9,11,al);if(l>0.38)return rgb(82,82,91,al);return t;}
if(l>0.42)return rgb(a[0]*0.55,a[1]*0.55,a[2]*0.6,al);
return t;
}
function pecah(teks){
var h=[],d=0,q="",x="",i,c;
for(i=0;i<teks.length;i++){c=teks.charAt(i);
if(q){if(c===q)q=""}else if(c==='"'||c==="'")q=c;else if(c==="(")d++;else if(c===")")d--;
if(c===";"&&!d&&!q){h.push(x);x=""}else x+=c;}
h.push(x);return h;
}
function aksenkah(isi){
var i,d,p,nama,m,k,a;
for(i=0;i<isi.length;i++){d=isi[i];p=d.indexOf(":");nama=d.slice(0,p).trim();
if(nama.indexOf("background")!==0)continue;
if(d.indexOf("var(--ac")>-1)return true;
m=d.slice(p+1).match(WARNA)||[];
for(k=0;k<m.length;k++){a=urai(m[k]);if(a&&a[3]>0.6&&sebar(a)>=110)return true;}}
return false;
}
function terjemah(rules,hasil){
var i,r,isi,baru,aksen,j,d,p,n,v,peran,sel;
for(i=0;i<rules.length;i++){r=rules[i];
if(r.media&&r.cssRules){var dalam=[];terjemah(r.cssRules,dalam);if(dalam.length)hasil.push("@media "+r.media.mediaText+"{"+dalam.join("")+"}");continue;}
if(!r.selectorText||!r.style)continue;
if(r.selectorText.indexOf("data-tema")>-1||r.selectorText===":root")continue;
isi=pecah(r.style.cssText);aksen=aksenkah(isi);baru="";
for(j=0;j<isi.length;j++){d=isi[j];p=d.indexOf(":");if(p<1)continue;
n=d.slice(0,p).trim();if(!PROP.test(n))continue;v=d.slice(p+1).trim();
if(v.indexOf("url(")>-1)continue;
peran=n.indexOf("background")===0?"latar":n.indexOf("border")===0?"garis":"teks";
if(v.indexOf("!important")>-1)v=v.replace("!important","").trim()+"!important";
baru+=n+":"+v.replace(WARNA,function(t){return ubah(t,peran,aksen)})+";";}
if(!baru)continue;
sel=pecahKoma(r.selectorText).map(function(s){s=s.trim();
if(s.indexOf("html")===0)return "html[data-tema=light]"+s.slice(4);
if(s.indexOf(":root")===0)return "html[data-tema=light]"+s.slice(5);
return "html[data-tema=light] "+s;}).join(",");
hasil.push(sel+"{"+baru+"}");}
}
function pecahKoma(t){
var h=[],d=0,x="",i,c;
for(i=0;i<t.length;i++){c=t.charAt(i);if(c==="(")d++;if(c===")")d--;if(c===","&&!d){h.push(x);x=""}else x+=c;}
h.push(x);return h;
}
var tm=D.createElement("style");tm.id="tm142";
function susun(){
if(R.getAttribute("data-tema")!=="light"){tm.textContent="";return}
var hasil=[],i,s,rules;
for(i=0;i<D.styleSheets.length;i++){s=D.styleSheets[i];if(s.ownerNode===tm||s.ownerNode===st)continue;
try{rules=s.cssRules}catch(e){continue}terjemah(rules,hasil);}
tm.textContent=hasil.join("")
+"html[data-tema=light] body,html[data-tema=light] #pd123,html[data-tema=light] #bj{background-color:#fafafa!important;color:#09090b!important}"
+"html[data-tema=light] .tabs{background:rgba(255,255,255,.96)!important}"
+"html[data-tema=light] .top.gulir142{background:#fafafa!important}"
+"html[data-tema=light] .s81{--g:#15803d;--c:#0369a1;--a:#b45309;--r:#dc2626}"
+"html[data-tema=light] .s81 canvas{background:#0b1228!important}"
+"html[data-tema=light] #bj .hd{background:rgba(250,250,250,.82)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}"
+"html[data-tema=light] .btn:not(.ghost),html[data-tema=light] .chip.on,html[data-tema=light] .btn:not(.ghost) *{color:#ffffff!important}";
if(tm.nextSibling||tm.parentNode!==D.head)D.head.appendChild(tm);
}
D.head.appendChild(tm);

var MATAHARI='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>';
var BULAN='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var tombol=D.createElement("button");tombol.type="button";tombol.id="tm142b";tombol.className="ib";
function pakai(t){
R.setAttribute("data-tema",t);
tombol.innerHTML=t==="light"?BULAN:MATAHARI;
tombol.setAttribute("aria-label",t==="light"?"Ganti ke mode gelap":"Ganti ke mode terang");
var m=D.querySelector('meta[name="theme-color"]');if(m)m.content=t==="light"?"#fafafa":"#0a0f1e";
susun();
}
function pasang(){
if(tombol.isConnected)return;
var top=D.querySelector(".top");if(!top)return;
var ib=top.querySelector(".ib");if(ib)ib.parentNode.insertBefore(tombol,ib);else top.appendChild(tombol);
}
tombol.onclick=function(){var t=R.getAttribute("data-tema")==="light"?"dark":"light";try{localStorage.setItem(KEY,t)}catch(e){}pakai(t)};
var awal="dark";try{if(localStorage.getItem(KEY)==="light")awal="light"}catch(e){}
pasang();pakai(awal);

var tunggu=0;
new MutationObserver(function(list){
pasang();
var i,j,n,ada=false;
for(i=0;i<list.length;i++){
if(list[i].target===tm)continue;
if(list[i].target.nodeName==="STYLE")ada=true;
for(j=0;j<list[i].addedNodes.length;j++){n=list[i].addedNodes[j];
if(n!==tm&&n.nodeType===1&&(n.nodeName==="STYLE"||(n.querySelector&&n.querySelector("style"))))ada=true;}}
if(ada){clearTimeout(tunggu);tunggu=setTimeout(susun,80)}
}).observe(R,{childList:true,subtree:true});
setTimeout(susun,900);setTimeout(susun,2500);
window.addEventListener("scroll",function(){var t=D.querySelector(".top");if(t)t.classList.toggle("gulir142",window.scrollY>4)},{passive:true});
})();`);
}

// Paket aktif dari notifikasi pembayaran
// Butuh Secret BAYAR_NOTIF_KEY (acak, minimal 24 huruf/angka). Tanpa Secret itu, fitur ini mati.
// HP penerima uang meneruskan notifikasi DANA/GoPay ke POST /api/notif-bayar dengan header x-kunci.
if (typeof api === "function" && !globalThis.__a145) {
globalThis.__a145 = 1;

const sidik145 = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");

// Ambil nominal dari teks notifikasi. Harus tepat satu nilai, kalau tidak diabaikan.
const nominal145 = (teks) => {
  const ada = new Set();
  for (const m of teks.matchAll(/(?:\brp|\bidr)\.?\s*([0-9][0-9.,]*)/gi)) {
    const angka = m[1].replace(/[.,]+$/, "").replace(/[.,]00$/, "").replace(/[.,]/g, "");
    if (/^\d{1,9}$/.test(angka)) ada.add(Number(angka));
  }
  return ada.size === 1 ? [...ada][0] : 0;
};
const MASUK145 = /(menerima|diterima|terima (uang|saldo|dana|pembayaran)|uang masuk|dana masuk|saldo masuk|received|mengirimi?(mu| kamu)|kirim(in)? (uang )?ke (kamu|akunmu))/i;
const KELUAR145 = /(kamu (telah |berhasil )?(membayar|mengirim|transfer)|pembayaran ke |bayar ke |kirim uang ke (?!kamu|akunmu)|transfer ke (?!kamu|akunmu)|gagal|dibatalkan)/i;

const notif145 = async (request, env) => {
  const jawab = (d, s = 200) => send(d, s);
  if (request.method !== "POST") return jawab({ error: "Tidak ditemukan" }, 404);
  const ip = request.headers.get("CF-Connecting-IP") || "x";
  if (!hit("notif:" + ip, 30, 60000)) return jawab({ error: "Terlalu cepat" }, 429);
  const rahasia = String(env.BAYAR_NOTIF_KEY || "");
  if (rahasia.length < 24 || !env.DB || !cfg(env).key) return jawab({ error: "Pembayaran otomatis belum diaktifkan" }, 503);
  if ((await sidik145(request.headers.get("x-kunci") || "")) !== (await sidik145(rahasia))) return jawab({ error: "Ditolak" }, 401);

  const teks = String(await request.text()).slice(0, 1500).replace(/\s+/g, " ").trim();
  if (!MASUK145.test(teks) || KELUAR145.test(teks)) return jawab({ ok: false, hasil: "Bukan notifikasi uang masuk" });
  const jumlah = nominal145(teks);
  if (!jumlah) return jawab({ ok: false, hasil: "Nominal tidak jelas" });

  const sejak = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const cari = await sbJson(env, "/rest/v1/orders?select=id&status=eq.pending&amount=eq." + jumlah + "&created_at=gte." + encodeURIComponent(sejak) + "&limit=2");
  if (!cari.ok) return jawab({ ok: false, hasil: "Gagal membaca pesanan" }, 502);
  const ada = Array.isArray(cari.data) ? cari.data : [];
  if (ada.length !== 1) return jawab({ ok: false, hasil: ada.length ? "Ada lebih dari satu pesanan bernominal sama, setujui manual" : "Tidak ada pesanan menunggu dengan nominal ini" });

  // Notifikasi yang sama tidak boleh dipakai dua kali.
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS notif_bayar (kunci TEXT PRIMARY KEY, ts INTEGER NOT NULL, jumlah INTEGER, pesanan TEXT)").run();
  await env.DB.prepare("DELETE FROM notif_bayar WHERE ts < ?1").bind(Date.now() - 48 * 3600 * 1000).run();
  const kunci = await sidik145(teks);
  const baru = await env.DB.prepare("INSERT OR IGNORE INTO notif_bayar (kunci, ts, jumlah, pesanan) VALUES (?1, ?2, ?3, ?4)").bind(kunci, Date.now(), jumlah, ada[0].id).run();
  if (!baru.meta || !baru.meta.changes) return jawab({ ok: false, hasil: "Notifikasi ini sudah pernah dipakai, setujui manual bila perlu" });

  const r = await sbJson(env, "/rest/v1/rpc/approve_order", { method: "POST", body: JSON.stringify({ p_order: ada[0].id, p_actor: "otomatis@notif" }) });
  if (!r.ok) {
    await env.DB.prepare("DELETE FROM notif_bayar WHERE kunci = ?1").bind(kunci).run();
    return jawab({ ok: false, hasil: "Gagal menyetujui: " + String((r.data && r.data.message) || "coba manual").slice(0, 120) }, 502);
  }
  return jawab({ ok: true, hasil: "Paket aktif", jumlah });
};

const API145 = api;
// @ts-ignore
api = async function (request, env, url) {
  if (url.pathname === "/api/notif-bayar") return notif145(request, env);
  return API145(request, env, url);
};
}

// Warna dan latar
if (typeof ADMIN_ADDON !== "undefined" && !globalThis.__a150) {
globalThis.__a150 = 1;
ADMIN_ADDON.push(`(function(){
if(window.__g148)return;window.__g148=1;
var D=document,R=D.documentElement;
function svg(terang){
var a=9301,i,x,y,r,o,s="";function acak(){a=(a*9301+49297)%233280;return a/233280}
var warna=terang?["#8a5a36","#1f5fd6","#d92b45"]:["#ffffff","#7fb0ff","#ff8095"];
for(i=0;i<170;i++){x=Math.round(acak()*600);y=Math.round(acak()*1000);r=(0.5+acak()*acak()*1.7).toFixed(1);o=((terang?0.22:0.3)+acak()*0.6).toFixed(2);
s+="<circle cx='"+x+"' cy='"+y+"' r='"+r+"' fill='"+warna[i%7===0?1:i%11===0?2:0]+"' fill-opacity='"+o+"'/>"}
function kabut(id,w,op){return "<radialGradient id='"+id+"'><stop offset='0' stop-color='"+w+"' stop-opacity='"+op+"'/><stop offset='1' stop-color='"+w+"' stop-opacity='0'/></radialGradient>"}
var x0="<svg xmlns='http://www.w3.org/2000/svg' width='600' height='1000' viewBox='0 0 600 1000'><defs>"+kabut("b","#1f6bff",terang?0.17:0.3)+kabut("m","#ff2d55",terang?0.14:0.24)+"</defs>"
+"<ellipse cx='70' cy='150' rx='390' ry='320' fill='url(#b)'/><ellipse cx='560' cy='760' rx='400' ry='340' fill='url(#m)'/><ellipse cx='300' cy='470' rx='330' ry='90' transform='rotate(-32 300 470)' fill='url(#b)'/>"+s+"</svg>";
return 'url("data:image/svg+xml,'+encodeURIComponent(x0)+'")';
}
var T="html[data-theme=light]",U="html[data-tema=light]";
function dua(sel){return sel.split(",").map(function(s){return "html[data-theme][data-theme][data-theme] "+s+",html[data-tema][data-tema][data-tema] "+s}).join(",")}
function cerah(sel){return sel.split(",").map(function(s){var x=s===""?"":" "+s;return T+T.slice(4)+T.slice(4)+x+","+U+U.slice(4)+U.slice(4)+x}).join(",")}
var lapis="#drawer,#upg,#bl114,#ngb,#ms83 #v83l,#ms83 #v83c,#ms83 #rw94,#ms83 #sw94,#prf,#pd123,#bj";
var css=":root{--galg:"+svg(false)+";--galt:"+svg(true)+"}"
+"html[data-theme][data-theme],html[data-tema][data-tema]{--bg139:none;--bg140:none;--bg142:none;--dot:transparent;--gal:var(--galg);--merah:#ff2d55;--biru:#1f6bff}"
+cerah("")+"{--gal:var(--galt);--bg:#f5ecdf;--sf:#f1e6d4;--card:#fbf5ea;--card2:#efe3d0;--field:#efe3d0;--capbg:#fbf5ea;--ba:#fbf5ea;--dr:#f8f0e2;--gl:#fbf5ea;--code:#efe3d0;--hov:#eee1cc;--hdr:rgba(245,236,223,.92);--side:#f8f0e2;--line:rgba(86,54,30,.16);--ln:rgba(86,54,30,.18);--fg:#2b1d12;--tx:#2b1d12;--mu:#6b5644;--mut:#6b5644;--muted:#6b5644}"
/* galaksi: layar chat dan masuk memakai kanvas berputar, lapisan lain memakai gambar */
+dua("#chat,#auth,#chat .top")+"{background:transparent!important}"
+dua(lapis)+"{background-image:var(--gal)!important;background-color:var(--bg,#05060f)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}"
+"html[data-tema][data-tema][data-tema][data-tema][data-tema] body{background-image:var(--gal)!important;background-color:var(--bg)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;background-attachment:fixed!important}"
+dua("#ngb .ngh,#ms83 #v83l .hd,#ms83 #v83c .hd")+"{background:transparent!important}"
/* garis berputar biru merah pada kotak tanya */
+dua(".capwrap .glow")+"{display:block!important;position:absolute;inset:-3px;border-radius:22px;overflow:hidden;filter:blur(10px);opacity:.85;pointer-events:none}"
+dua(".capwrap .capsule,.capwrap .capsule:focus-within")+"{position:relative;overflow:hidden;padding:2px!important;border-radius:20px!important;border:0!important;background:var(--line)!important;box-shadow:none!important}"
+dua(".capwrap .spin")+"{display:block!important;position:absolute;left:50%;top:50%;width:170%;aspect-ratio:1/1;animation:putar148 3.6s linear infinite;background:conic-gradient(from 0deg,#1f6bff,#1f6bff 40deg,transparent 110deg,#ff2d55 180deg,#ff2d55 220deg,transparent 290deg,#1f6bff)!important}"
+dua(".capsule .capin")+"{position:relative;border-radius:18px!important}"
+"@keyframes putar148{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}"
/* tombol utama dan gelembung: biru ke merah menyala */
+dua("#auth .card .btn.primary,.btn.pri,.btn.primary,#upg .ubtn:not(.ghost),#send,#ms83 .cm #sn83,nav a.in,a.cta,a.btn.p,.mw.u .m.u,#ms83 .mcol .mw.me .bb,#ngb .ngb.u")+"{background:linear-gradient(120deg,#1f6bff,#8b3bd6 52%,#ff2d55)!important;color:#fff!important}"
+dua("#auth .card .btn.primary,.btn.pri,.btn.primary,#upg .ubtn:not(.ghost),nav a.in,a.cta,a.btn.p")+"{box-shadow:0 0 18px -4px rgba(31,107,255,.75),0 0 22px -6px rgba(255,45,85,.75)!important}"
+dua("#chat .top .ib,.th135,.tm134,.tm136,#tm142b")+"{box-shadow:0 0 12px -5px #1f6bff,0 0 14px -7px #ff2d55!important}";
var st=D.createElement("style");st.id="g148";st.textContent=css;
var tm=D.createElement("style");tm.id="g148t";

/* Mode terang: semua latar putih dijadikan putih kecokelatan */
var WARNA=new RegExp("rgba?[(][^)]*[)]|#[0-9a-fA-F]{3,8}","g");
function urai(t){var a;if(t.charAt(0)==="#"){var h=t.slice(1);if(h.length<6)h=h.split("").map(function(c){return c+c}).join("");a=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1]}
else{a=t.slice(t.indexOf("(")+1,-1).split(",").map(parseFloat);if(a.length<4)a.push(1)}return a.some(isNaN)?null:a}
function krem(t){var a=urai(t);if(!a||a[3]<0.5)return t;var l=(0.2126*a[0]+0.7152*a[1]+0.0722*a[2])/255,s=Math.max(a[0],a[1],a[2])-Math.min(a[0],a[1],a[2]);
if(l<0.88||s>22)return t;var c=l>=0.995?"251,245,234":l>=0.97?"246,238,225":"239,227,208";return "rgba("+c+","+a[3]+")"}
function pecah(t,pemisah){var h=[],d=0,q="",x="",i,c;for(i=0;i<t.length;i++){c=t.charAt(i);if(q){if(c===q)q=""}else if(c==='"'||c==="'")q=c;else if(c==="(")d++;else if(c===")")d--;if(c===pemisah&&!d&&!q){h.push(x);x=""}else x+=c}h.push(x);return h}
function jalan(rules,hasil){var i,r,j,isi,d,p,n,v,baru,sel;for(i=0;i<rules.length;i++){r=rules[i];
if(r.media&&r.cssRules){var dalam=[];jalan(r.cssRules,dalam);if(dalam.length)hasil.push("@media "+r.media.mediaText+"{"+dalam.join("")+"}");continue}
if(!r.selectorText||!r.style||r.selectorText===":root"||r.selectorText.indexOf("=dark")>-1||r.selectorText.indexOf('="dark"')>-1)continue;
isi=pecah(r.style.cssText,";");baru="";
for(j=0;j<isi.length;j++){d=isi[j];p=d.indexOf(":");if(p<1)continue;n=d.slice(0,p).trim();
if(n!=="background"&&n!=="background-color"&&n!=="background-image")continue;v=d.slice(p+1).trim();
var penting=v.indexOf("!important")>-1;if(penting)v=v.replace("!important","").trim();
if(v.indexOf("url(")<0)v=v.replace(WARNA,krem);
baru+=n+":"+v+(penting?"!important":"")+";"}
if(!baru)continue;
sel=pecah(r.selectorText,",").map(function(s){s=s.trim();var awal=D.documentElement.hasAttribute("data-theme")?T:U;
if(s.indexOf("html")===0)return awal+s.slice(4);if(s.indexOf(":root")===0)return awal+s.slice(5);return awal+" "+s}).join(",");
hasil.push(sel+"{"+baru+"}")}}
function tema(){return R.getAttribute("data-theme")||R.getAttribute("data-tema")}
function susun(){
if(tema()!=="light"){tm.textContent="";return}
var hasil=[],i,s,rules;
for(i=0;i<D.styleSheets.length;i++){s=D.styleSheets[i];if(s.ownerNode===tm||s.ownerNode===st)continue;try{rules=s.cssRules}catch(e){continue}jalan(rules,hasil)}
tm.textContent=hasil.join("")}
function akhir(){if(!st.isConnected||st.nextSibling!==tm||tm.nextSibling){D.body.appendChild(st);D.body.appendChild(tm)}}
var tunggu=0;function nanti(){clearTimeout(tunggu);tunggu=setTimeout(function(){akhir();susun()},90)}
function mulai(){
akhir();susun();
new MutationObserver(nanti).observe(R,{attributes:true,attributeFilter:["data-theme","data-tema"]});
new MutationObserver(function(l){var i,j,n;for(i=0;i<l.length;i++){if(l[i].target===tm||l[i].target===st)continue;
if(l[i].target.nodeName==="STYLE"){nanti();return}
for(j=0;j<l[i].addedNodes.length;j++){n=l[i].addedNodes[j];if(n!==tm&&n!==st&&n.nodeType===1&&(n.nodeName==="STYLE"||(n.querySelector&&n.querySelector("style")))){nanti();return}}}}).observe(R,{childList:true,subtree:true});
setTimeout(nanti,900);setTimeout(nanti,2600);
if(window.setBgTheme&&tema())window.setBgTheme(tema())}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",mulai);else mulai();
})();
`);
}

// Tombol biru dan latar polos
if (typeof ADMIN_ADDON !== "undefined" && !globalThis.__a156) {
globalThis.__a156 = 1;
const POLOS156 = [
  ['":root{--galg:"+svg(false)+";--galt:"+svg(true)+"}"', '":root{--galg:none;--galt:none}"'],
  ['"{--gal:var(--galt);--bg:#f5ecdf;--sf:#f1e6d4;--card:#fbf5ea;--card2:#efe3d0;--field:#efe3d0;--capbg:#fbf5ea;--ba:#fbf5ea;--dr:#f8f0e2;--gl:#fbf5ea;--code:#efe3d0;--hov:#eee1cc;--hdr:rgba(245,236,223,.92);--side:#f8f0e2;--line:rgba(86,54,30,.16);--ln:rgba(86,54,30,.18);--fg:#2b1d12;--tx:#2b1d12;--mu:#6b5644;--mut:#6b5644;--muted:#6b5644}"', '"{--gal:none}"'],
  ['if(tema()!=="light"){tm.textContent="";return}', 'if(true){tm.textContent="";return}'],
  ['linear-gradient(120deg,#1f6bff,#8b3bd6 52%,#ff2d55)', '#2563eb'],
  ['0 0 18px -4px rgba(31,107,255,.75),0 0 22px -6px rgba(255,45,85,.75)', 'none'],
  ['0 0 12px -5px #1f6bff,0 0 14px -7px #ff2d55', 'none'],
];
const polos156 = (t) => { for (const u of POLOS156) t = t.split(u[0]).join(u[1]); return t; };
const JS156 = `(function(){if(window.__g154)return;window.__g154=1;var s=document.createElement('style');s.id='g154';s.textContent='html[data-theme=dark][data-theme][data-theme],html[data-tema=dark][data-tema][data-tema]{--bg:#000000;--dr:#000000;--side:#000000;--hdr:rgba(0,0,0,.95);--gal:none}html[data-theme=light][data-theme][data-theme],html[data-tema=light][data-tema][data-tema]{--bg:#ffffff;--dr:#ffffff;--side:#ffffff;--hdr:rgba(255,255,255,.95);--gal:none}html[data-theme] #bg,html[data-tema] #bg,#sky,.neb{display:none!important}html[data-theme][data-theme][data-theme][data-theme] body,html[data-tema][data-tema][data-tema][data-tema] body,html[data-theme][data-theme][data-theme][data-theme] #drawer,html[data-tema][data-tema][data-tema][data-tema] #drawer,html[data-theme][data-theme][data-theme][data-theme] #upg,html[data-tema][data-tema][data-tema][data-tema] #upg,html[data-theme][data-theme][data-theme][data-theme] #bl114,html[data-tema][data-tema][data-tema][data-tema] #bl114,html[data-theme][data-theme][data-theme][data-theme] #ngb,html[data-tema][data-tema][data-tema][data-tema] #ngb,html[data-theme][data-theme][data-theme][data-theme] #ms83 #v83l,html[data-tema][data-tema][data-tema][data-tema] #ms83 #v83l,html[data-theme][data-theme][data-theme][data-theme] #ms83 #v83c,html[data-tema][data-tema][data-tema][data-tema] #ms83 #v83c,html[data-theme][data-theme][data-theme][data-theme] #ms83 #rw94,html[data-tema][data-tema][data-tema][data-tema] #ms83 #rw94,html[data-theme][data-theme][data-theme][data-theme] #ms83 #sw94,html[data-tema][data-tema][data-tema][data-tema] #ms83 #sw94,html[data-theme][data-theme][data-theme][data-theme] #prf,html[data-tema][data-tema][data-tema][data-tema] #prf,html[data-theme][data-theme][data-theme][data-theme] #pd123,html[data-tema][data-tema][data-tema][data-tema] #pd123,html[data-theme][data-theme][data-theme][data-theme] #bj,html[data-tema][data-tema][data-tema][data-tema] #bj,html[data-theme][data-theme][data-theme][data-theme] .end,html[data-tema][data-tema][data-tema][data-tema] .end{background-image:none!important;background-color:var(--bg)!important}html[data-theme][data-theme][data-theme][data-theme] .hero2.top::before,html[data-tema][data-tema][data-tema][data-tema] .hero2.top::before,html[data-theme][data-theme][data-theme][data-theme] .hero::before,html[data-tema][data-tema][data-tema][data-tema] .hero::before,html[data-theme][data-theme][data-theme][data-theme] body::before,html[data-tema][data-tema][data-tema][data-tema] body::before,html[data-theme][data-theme][data-theme][data-theme] body::after,html[data-tema][data-tema][data-tema][data-tema] body::after,html[data-theme][data-theme][data-theme][data-theme] #drawer::before,html[data-tema][data-tema][data-tema][data-tema] #drawer::before{background:none!important}';function p(){document.body.appendChild(s)}p();setTimeout(p,1500);setTimeout(p,4000)})();`;
for (let n = 0; n < ADMIN_ADDON.length; n++) ADMIN_ADDON[n] = polos156(String(ADMIN_ADDON[n]));
ADMIN_ADDON.push(JS156);
}
