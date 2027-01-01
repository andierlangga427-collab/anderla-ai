// Perantara Supabase, catatan error, cek kesehatan
// /sb/*       : meneruskan permintaan ke Supabase kita (dipakai HANYA kalau koneksi langsung gagal)
// /sw.js      : service worker kecil yang mengalihkan ke /sb bila supabase.co diblokir jaringan pengguna
// /api/err    : menerima laporan error dari browser (tanpa data pribadi)
// /api/health : cek kesehatan untuk pemantau uptime
const OB_OK = /^\/(auth|rest|storage|functions)\/v1\//;
const OB_HDR = [
  "apikey",
  "authorization",
  "content-type",
  "x-client-info",
  "prefer",
  "range",
  "accept",
  "accept-profile",
  "content-profile",
  "x-supabase-api-version",
];
let OB_READY = false;

function obBase(env) {
  const s = String((env && env.SUPABASE_URL) || "https://PROJECT-ID.supabase.co")
    .trim()
    .replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9.-]+$/i.test(s) ? s : "https://PROJECT-ID.supabase.co";
}
function obDay() {
  try {
    if (typeof todayWITA === "function") return todayWITA();
  } catch (e) {}
  return new Date().toISOString().slice(0, 10);
}
function obHash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
async function obInit(db) {
  if (OB_READY) return;
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS err_log (h TEXT PRIMARY KEY, day TEXT, kind TEXT, msg TEXT, page TEXT, n INTEGER, first_at INTEGER, last_at INTEGER)",
    )
    .run();
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS ai_stat (day TEXT, provider TEXT, ok INTEGER, fail INTEGER, PRIMARY KEY (day, provider))",
    )
    .run();
  OB_READY = true;
}
async function obLog(env, kind, msg, page) {
  try {
    if (!env || !env.DB || typeof env.DB.prepare !== "function") return;
    await obInit(env.DB);
    const day = obDay();
    msg = String(msg || "")
      .replace(/[\u0000-\u001f]/g, " ")
      .slice(0, 300);
    page = String(page || "").slice(0, 120);
    if (!msg) return;
    const now = Math.floor(Date.now() / 1000);
    const h = obHash(day + "|" + kind + "|" + msg);
    const row = await env.DB.prepare("SELECT COUNT(*) AS c FROM err_log WHERE day = ?1").bind(day).first();
    if (row && row.c > 400) return;
    await env.DB.prepare(
      "INSERT INTO err_log (h, day, kind, msg, page, n, first_at, last_at) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?6) ON CONFLICT(h) DO UPDATE SET n = n + 1, last_at = excluded.last_at",
    )
      .bind(h, day, kind, msg, page, now)
      .run();
    if (Math.random() < 0.02)
      await env.DB.prepare("DELETE FROM err_log WHERE last_at < ?1")
        .bind(now - 14 * 86400)
        .run();
  } catch (e) {}
}
async function obStat(env, provider, ok) {
  try {
    if (!env || !env.DB || typeof env.DB.prepare !== "function") return;
    await obInit(env.DB);
    const p = String(provider || "?")
      .replace(/:.*/, "")
      .slice(0, 40);
    await env.DB.prepare(
      "INSERT INTO ai_stat (day, provider, ok, fail) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(day, provider) DO UPDATE SET ok = ok + ?3, fail = fail + ?4",
    )
      .bind(obDay(), p, ok ? 1 : 0, ok ? 0 : 1)
      .run();
  } catch (e) {}
}

const OB_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  try {
    const out = await OB_ASK0(env, messages, media);
    obStat(env, out && out.provider, true);
    return out;
  } catch (e) {
    obStat(env, "semua-gagal", false);
    await obLog(env, "ai", String((e && e.message) || e), "/api/chat");
    throw e;
  }
};

function obSw(env) {
  const host = new URL(obBase(env)).host;
  return [
    "var HOST = " + JSON.stringify(host) + ";",
    "self.addEventListener('install', function (e) { self.skipWaiting(); });",
    "self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });",
    "function lambat(ms) { return new Promise(function (_, no) { setTimeout(function () { no(new Error('waktu habis')); }, ms); }); }",
    "async function go(req) {",
    "  var copy = req.clone();",
    "  try { return await Promise.race([fetch(req), lambat(10000)]); }",
    "  catch (err) {",
    "    var u = new URL(copy.url);",
    "    var body = (copy.method === 'GET' || copy.method === 'HEAD') ? undefined : await copy.arrayBuffer();",
    "    return fetch(self.location.origin + '/sb' + u.pathname + u.search, { method: copy.method, headers: copy.headers, body: body, credentials: 'omit', redirect: 'manual' });",
    "  }",
    "}",
    "self.addEventListener('fetch', function (e) {",
    "  var u = new URL(e.request.url);",
    "  if (u.host !== HOST || u.pathname.indexOf('/realtime/') === 0 || e.request.mode === 'navigate') return;",
    "  e.respondWith(go(e.request));",
    "});",
  ].join("\n");
}

HOOKS.unshift(async (request, env, url) => {
  const p = url.pathname;
  const m = request.method;

  if (p === "/sw.js" && (m === "GET" || m === "HEAD")) {
    return new Response(m === "HEAD" ? null : obSw(env), {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-cache",
        "Service-Worker-Allowed": "/",
      },
    });
  }

  if (p === "/api/health" && (m === "GET" || m === "HEAD")) {
    const out = { ok: true, waktu: new Date().toISOString(), d1: !!(env.DB && env.DB.prepare) };
    if (url.searchParams.get("deep") === "1") {
      try {
        const ctl = new AbortController();
        const tm = setTimeout(() => ctl.abort(), 4000);
        const r = await fetch(obBase(env) + "/auth/v1/health", {
          signal: ctl.signal,
          headers: { apikey: env.SUPABASE_ANON_KEY || "sb_publishable_ISI_PUNYAMU" },
        });
        clearTimeout(tm);
        out.supabase = r.status;
        if (r.status >= 500) out.ok = false;
      } catch (e) {
        out.supabase = 0;
        out.ok = false;
      }
    }
    return new Response(m === "HEAD" ? null : JSON.stringify(out), {
      status: out.ok ? 200 : 503,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  if (p === "/api/err" && m === "POST") {
    try {
      const t = await request.text();
      if (t.length < 2000) {
        const d = JSON.parse(t);
        await obLog(env, "klien", d && d.m, d && d.p);
      }
    } catch (e) {}
    return new Response(null, { status: 204 });
  }

  if (p.indexOf("/sb/") === 0) {
    const rest = p.slice(3);
    if (!OB_OK.test(rest)) return new Response("Not found", { status: 404 });
    if (["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"].indexOf(m) < 0)
      return new Response("Method not allowed", { status: 405 });
    const len = parseInt(request.headers.get("content-length") || "0", 10);
    if (len > 10000000) return new Response("Terlalu besar", { status: 413 });
    const h = new Headers();
    OB_HDR.forEach((k) => {
      const v = request.headers.get(k);
      if (v) h.set(k, v);
    });
    try {
      const body = m === "GET" || m === "HEAD" ? undefined : await request.arrayBuffer();
      const res = await fetch(obBase(env) + rest + url.search, {
        method: m,
        headers: h,
        body,
        redirect: "manual",
      });
      const oh = new Headers();
      ["content-type", "content-range", "location", "www-authenticate", "x-supabase-api-version"].forEach(
        (k) => {
          const v = res.headers.get(k);
          if (v) oh.set(k, v);
        },
      );
      oh.set("Cache-Control", "no-store");
      return new Response(res.body, { status: res.status, headers: oh });
    } catch (e) {
      obLog(env, "proxy", String((e && e.message) || e), p.slice(0, 60));
      return new Response(JSON.stringify({ error: "Supabase tidak terjangkau" }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }
  }
  return null;
});

ADDON.push(`<script>
(function(){
if(window.__ob62)return;window.__ob62=1;
try{if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(function(){})}}catch(e){}
var sent=0,seen={};
function lapor(m){
try{
m=String(m||"").slice(0,250);
if(!m||seen[m]||sent>=5)return;
seen[m]=1;sent++;
var b=JSON.stringify({m:m,p:location.pathname});
if(navigator.sendBeacon){navigator.sendBeacon("/api/err",new Blob([b],{type:"application/json"}))}
else{fetch("/api/err",{method:"POST",body:b,keepalive:true}).catch(function(){})}
}catch(e){}
}
window.addEventListener("error",function(ev){
if(!ev||ev.target&&ev.target!==window)return;
lapor((ev.message||"error")+" @"+String(ev.filename||"").split("/").pop()+":"+(ev.lineno||0));
});
window.addEventListener("unhandledrejection",function(ev){
var r=ev&&ev.reason;lapor("promise: "+((r&&r.message)||r||"ditolak"));
});
})();
</script>`);
