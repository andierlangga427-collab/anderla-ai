// Inti: konfigurasi, pembantu, dan rute dasar
// ANDERLA AI - PUSAT BANTUAN (worker terpisah)
// Binding wajib: DB (D1). Secret wajib: HELP_ADMIN_KEY.
// Variabel opsional (Text): CS_WA (nomor WhatsApp CS, contoh 6281276320xx), SITE_URL, HASH_SALT.

const KINDS = {
  laporan: "Laporan masalah",
  saran: "Saran fitur",
  rating: "Rating dan ulasan",
  bantuan: "Pertanyaan bantuan",
  keamanan: "Laporan keamanan",
};
const STATUSES = ["baru", "diproses", "selesai", "sembunyi"];

let ready = false;

/** @param {any} env */
async function init(env) {
  if (ready) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS fb (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, kind TEXT NOT NULL, auto_kind TEXT, prio TEXT, rating INTEGER, title TEXT, body TEXT, contact TEXT, name TEXT, device TEXT, page TEXT, pub INTEGER DEFAULT 0, status TEXT DEFAULT 'baru', iph TEXT, stage TEXT DEFAULT 'baru', pr_prompt TEXT, sol_prompt TEXT, ts2 INTEGER)",
  ).run();
  for (const c of ["stage TEXT DEFAULT 'baru'", "pr_prompt TEXT", "sol_prompt TEXT", "ts2 INTEGER"]) {
    try {
      await env.DB.prepare("ALTER TABLE fb ADD COLUMN " + c).run();
    } catch (e) {}
  }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS rl (k TEXT NOT NULL, ts INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS rl_k ON rl (k, ts)").run();
  ready = true;
}

function json(/** @type {any} */ obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign(
      {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
      extra,
    ),
  });
}

function page(/** @type {string} */ html) {
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "content-security-policy":
        "default-src 'self'; img-src 'self' data: https:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    },
  });
}

async function sha(/** @type {string} */ s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function ipHash(/** @type {any} */ request, /** @type {any} */ env) {
  const ip = request.headers.get("cf-connecting-ip") || "0";
  return (await sha(ip + "|" + (env.HASH_SALT || "anderla"))).slice(0, 16);
}

async function limited(
  /** @type {any} */ env,
  /** @type {string} */ key,
  /** @type {number} */ max,
  /** @type {number} */ windowSec,
) {
  const since = Date.now() - windowSec * 1000;
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM rl WHERE k = ? AND ts > ?")
    .bind(key, since)
    .first();
  return ((r && r.n) || 0) >= max;
}

async function hit(/** @type {any} */ env, /** @type {string} */ key) {
  await env.DB.prepare("INSERT INTO rl (k, ts) VALUES (?, ?)").bind(key, Date.now()).run();
  if (Math.random() < 0.05) {
    await env.DB.prepare("DELETE FROM rl WHERE ts < ?")
      .bind(Date.now() - 86400000)
      .run();
  }
}

function has(/** @type {string} */ t, /** @type {string[]} */ words) {
  for (const w of words) if (t.indexOf(w) >= 0) return true;
  return false;
}

/** @returns {{kind:string, prio:string}} */
function classify(/** @type {string} */ kind, /** @type {string} */ text) {
  const t = String(text || "").toLowerCase();
  let auto = kind;
  if (
    has(t, [
      "diretas",
      "dibajak",
      "retas",
      "hack",
      "bobol",
      "bocor",
      "phishing",
      "penipuan",
      "dicuri",
      "disadap",
    ])
  )
    auto = "keamanan";
  else if (
    kind !== "rating" &&
    has(t, [
      "error",
      "gagal",
      "tidak bisa",
      "gak bisa",
      "ga bisa",
      "bug",
      "rusak",
      "lambat",
      "crash",
      "macet",
      "blank",
      "tidak muncul",
      "force close",
      "tidak valid",
    ])
  )
    auto = "laporan";
  else if (
    kind !== "rating" &&
    has(t, ["saran", "usul", "tambah fitur", "sebaiknya", "mohon tambah", "tolong tambah", "alangkah"])
  )
    auto = "saran";
  else if (kind === "laporan" || kind === "keamanan" || kind === "saran") auto = kind;
  let prio = "biasa";
  if (
    auto === "keamanan" ||
    has(t, [
      "tidak bisa login",
      "gak bisa login",
      "data hilang",
      "saldo",
      "uang",
      "akun hilang",
      "semua",
      "total",
    ])
  )
    prio = "tinggi";
  else if (auto === "laporan") prio = "sedang";
  return { kind: auto, prio };
}

function clean(/** @type {any} */ v, /** @type {number} */ max) {
  return String(v == null ? "" : v)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .trim()
    .slice(0, max);
}

/** @param {any} request @param {any} env */
async function handleSubmit(request, env) {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > 12000) return json({ error: "Data terlalu besar." }, 413);
  /** @type {any} */
  let d;
  try {
    d = await request.json();
  } catch (e) {
    return json({ error: "Format data tidak valid." }, 400);
  }
  if (!d || typeof d !== "object") return json({ error: "Format data tidak valid." }, 400);
  if (d.website) return json({ ok: true, id: 0 }); // jebakan robot
  const kind = clean(d.kind, 20);
  if (!Object.prototype.hasOwnProperty.call(KINDS, kind)) return json({ error: "Jenis tidak dikenal." }, 400);
  let rating = parseInt(d.rating, 10);
  if (!(rating >= 1 && rating <= 5)) rating = 0;
  const body = clean(d.body, 2000);
  if (kind === "rating") {
    if (!rating) return json({ error: "Pilih jumlah bintang dulu." }, 400);
  } else if (body.length < 5) {
    return json({ error: "Isi pesan terlalu pendek (minimal 5 huruf)." }, 400);
  }
  const iph = await ipHash(request, env);
  if (await limited(env, "send:" + iph, 5, 3600))
    return json({ error: "Terlalu banyak kiriman. Coba lagi satu jam lagi." }, 429);
  const c = classify(kind, clean(d.title, 100) + " " + body);
  const ts = Date.now();
  const res = await env.DB.prepare(
    "INSERT INTO fb (ts, kind, auto_kind, prio, rating, title, body, contact, name, device, page, pub, status, iph) VALUES (?,?,?,?,?,?,?,?,?,?,?,?, 'baru', ?)",
  )
    .bind(
      ts,
      kind,
      c.kind,
      c.prio,
      rating || null,
      clean(d.title, 100),
      body,
      clean(d.contact, 100),
      clean(d.name, 40),
      clean(d.device, 240),
      clean(d.page, 200),
      d.pub ? 1 : 0,
      iph,
    )
    .run();
  await hit(env, "send:" + iph);
  const id = res && res.meta ? res.meta.last_row_id : 0;
  if (id) {
    const row = {
      id,
      ts,
      auto_kind: c.kind,
      prio: c.prio,
      rating: rating || null,
      title: clean(d.title, 100),
      body,
      device: clean(d.device, 240),
      page: clean(d.page, 200),
    };
    await env.DB.prepare("UPDATE fb SET pr_prompt = ? WHERE id = ?").bind(buildAnalysis(row, ""), id).run();
  }
  return json({ ok: true, id });
}

/** @param {any} env */
async function handleRating(env, /** @type {string} */ origin) {
  const agg = await env.DB.prepare(
    "SELECT AVG(rating) AS a, COUNT(*) AS n FROM fb WHERE kind = 'rating' AND rating BETWEEN 1 AND 5 AND status != 'sembunyi'",
  ).first();
  const rv = await env.DB.prepare(
    "SELECT name, rating, body, ts FROM fb WHERE kind = 'rating' AND pub = 1 AND body != '' AND status != 'sembunyi' ORDER BY ts DESC LIMIT 5",
  ).all();
  return json(
    {
      avg: agg && agg.n ? Math.round(agg.a * 10) / 10 : 0,
      count: (agg && agg.n) || 0,
      reviews: (rv.results || []).map((/** @type {any} */ r) => ({
        name: r.name || "Pengguna",
        rating: r.rating,
        body: r.body,
        ts: r.ts,
      })),
      cs: { wa: String(env.CS_WA || "").replace(/[^0-9]/g, "") },
      url: origin,
    },
    200,
    { "cache-control": "public, max-age=60", "access-control-allow-origin": "*" },
  );
}

function fmtTs(/** @type {number} */ ts) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 16) + " WITA";
}

/** Ringkasan teks tiket (dipakai prompt) */
function ticketLines(/** @type {any} */ r) {
  const NL = "\n";
  let h =
    "- Tiket: #" +
    r.id +
    NL +
    "- Jenis: " +
    (KINDS[r.auto_kind] || r.auto_kind) +
    NL +
    "- Prioritas: " +
    r.prio +
    NL +
    "- Waktu: " +
    fmtTs(r.ts) +
    NL;
  if (r.rating) h += "- Rating: " + r.rating + "/5" + NL;
  if (r.title) h += "- Judul: " + r.title + NL;
  h += "- Isi: " + (r.body || "(kosong)") + NL;
  if (r.device) h += "- Perangkat: " + r.device + NL;
  if (r.page) h += "- Halaman: " + r.page + NL;
  return h;
}

/** Prompt analisis untuk PENGELOLA (tahap 1) */
function buildAnalysis(/** @type {any} */ r, /** @type {string} */ aiNote) {
  const NL = "\n";
  const k = r.auto_kind;
  let h =
    "Kamu adalah asisten pengembang untuk Anderla AI (Cloudflare Worker, Supabase, kode klien lewat ADDON). Ada masukan dari pengguna." +
    NL +
    NL +
    ticketLines(r) +
    NL;
  if (aiNote) h += "Analisis awal otomatis: " + aiNote + NL + NL;
  if (k === "laporan")
    h +=
      "Tugasmu: 1) jelaskan kemungkinan penyebab dengan bahasa sederhana, 2) sebutkan data tambahan yang perlu diminta bila informasi kurang, 3) usulkan perbaikan berupa patch kecil yang ditempel di bawah kode yang sudah ada, tanpa mengubah login, autentikasi Supabase, dan kuota, 4) sertakan cara tes yang mudah dari HP.";
  else if (k === "keamanan")
    h +=
      "Tugasmu: 1) nilai seberapa serius dan apakah perlu tindakan segera, 2) sebutkan langkah pengamanan yang aman dilakukan sekarang, 3) usulkan patch kecil bila perlu, 4) jangan meminta kunci rahasia atau kata sandi dan jangan mengumumkan detail celah ke publik.";
  else if (k === "saran")
    h +=
      "Tugasmu: 1) nilai kelayakan dan manfaat saran ini, 2) perkirakan usaha dan risikonya, 3) beri urutan prioritas dibanding fitur lain, 4) bila layak, rancang implementasi kecil yang aman.";
  else if (k === "rating")
    h +=
      "Tugasmu: ringkas ulasan ini, tandai apa yang disukai dan dikeluhkan, lalu usulkan perbaikan yang paling berdampak.";
  else
    h +=
      "Tugasmu: tulis jawaban singkat, ramah, dan jelas untuk pengguna ini, lalu sebutkan jika FAQ perlu diperbarui.";
  return h + NL + "Jangan meminta kunci API atau kata sandi.";
}

/** Prompt solusi untuk TIM IT (tahap 2, dibuat dari sisi admin) */
function buildSolution(/** @type {any} */ r, /** @type {string} */ aiNote) {
  const NL = "\n";
  const k = r.auto_kind;
  let h =
    "[UNTUK TIM IT ANDERLA AI] Tiket #" +
    r.id +
    " - " +
    (KINDS[k] || k) +
    " (prioritas " +
    r.prio +
    ")" +
    NL +
    NL +
    ticketLines(r) +
    NL;
  if (r.pr_prompt) h += "Hasil analisis pengelola sudah diperiksa dan disetujui." + NL + NL;
  if (aiNote) h += "Catatan analisis: " + aiNote + NL + NL;
  h += "Langkah yang diminta:" + NL;
  if (k === "laporan" || k === "keamanan") {
    h +=
      "1. Coba ulangi masalahnya di HP dan di laptop." +
      NL +
      "2. Tentukan penyebab (cek log error di admin dan konsol browser)." +
      NL +
      "3. Buat perbaikan sebagai patch kecil, tanpa mengubah login, autentikasi Supabase, atau kuota tanpa persetujuan." +
      NL +
      "4. Tes sebelum dirilis, lalu laporkan hasilnya di grup ini dengan nomor tiket." +
      NL;
  } else if (k === "saran") {
    h +=
      "1. Diskusikan kelayakan saran ini di grup." +
      NL +
      "2. Bila disetujui, rancang versi kecil yang aman." +
      NL +
      "3. Catat sebagai tugas dengan penanggung jawab dan target tanggal." +
      NL;
  } else if (k === "rating") {
    h +=
      "1. Baca ulasannya, tandai poin yang perlu diperbaiki." +
      NL +
      "2. Balas pengguna bila ada kontak." +
      NL;
  } else {
    h +=
      "1. Jawab pertanyaan pengguna lewat kontak yang diberikan." +
      NL +
      "2. Bila sering ditanyakan, tambahkan ke FAQ." +
      NL;
  }
  return h + NL + "Ingat: jangan membagikan kunci API, kata sandi, atau data pribadi pengguna di grup.";
}

/** Catatan singkat dari AI (opsional, butuh binding AI; gratis di Workers AI) */
async function aiNote(/** @type {any} */ env, /** @type {any} */ r) {
  if (!env.AI || typeof env.AI.run !== "function") return "";
  try {
    const out = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        {
          role: "system",
          content:
            "Kamu analis dukungan pelanggan aplikasi AI berbahasa Indonesia. Jawab dalam Bahasa Indonesia, maksimal 4 kalimat: ringkasan, kemungkinan penyebab, saran tindakan. Jangan meminta data rahasia.",
        },
        {
          role: "user",
          content: "Jenis: " + r.auto_kind + ". Judul: " + (r.title || "-") + ". Isi: " + (r.body || "-"),
        },
      ],
      max_tokens: 300,
    });
    const t = String((out && (out.response || out.result)) || "")
      .replace(/\s+/g, " ")
      .trim();
    return t.slice(0, 700);
  } catch (e) {
    return "";
  }
}

/** @param {any} env @param {string} secretName @param {string} pfx */
async function authedWith(/** @type {any} */ request, env, secretName, pfx) {
  const key = String(env[secretName] || "");
  if (key.length < 8) return "off";
  const iph = await ipHash(request, env);
  if (await limited(env, "bad:" + iph, 8, 900)) return "limit";
  const h = request.headers.get("authorization") || "";
  const given = h.indexOf("Bearer ") === 0 ? h.slice(7) : "";
  const a = await sha("k|" + given);
  const b = await sha("k|" + key);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  if (diff !== 0) {
    await hit(env, "bad:" + iph);
    return "no";
  }
  return "ok";
}

const COLS =
  "id, ts, kind, auto_kind, prio, rating, title, body, contact, name, device, page, pub, status, stage, pr_prompt, sol_prompt";

/** @param {any} request @param {any} env @param {URL} url @param {boolean} boss */
async function handleStaff(request, env, url, boss) {
  const a = await authedWith(request, env, boss ? "HELP_BOSS_KEY" : "HELP_ADMIN_KEY", boss ? "b" : "p");
  if (a === "off")
    return json(
      {
        error:
          "Kunci belum diatur di Secret " +
          (boss ? "HELP_BOSS_KEY" : "HELP_ADMIN_KEY") +
          " (minimal 8 karakter).",
      },
      503,
    );
  if (a === "limit") return json({ error: "Terlalu banyak percobaan. Tunggu 15 menit." }, 429);
  if (a !== "ok") return json({ error: "Kunci salah." }, 401);
  const base = boss ? "/api/boss/" : "/api/admin/";
  const act = url.pathname.slice(base.length);
  /** @type {any} */
  let d = {};
  if (request.method === "POST") {
    try {
      d = await request.json();
    } catch (e) {
      return json({ error: "Format data tidak valid." }, 400);
    }
    if (!d || typeof d !== "object") return json({ error: "Format data tidak valid." }, 400);
  }
  const id = parseInt(d.id, 10);
  const get = async () =>
    id
      ? await env.DB.prepare("SELECT " + COLS + " FROM fb WHERE id = ?")
          .bind(id)
          .first()
      : null;

  if (act === "list" && request.method === "GET") {
    const stages = boss ? ["di_admin", "di_grup"] : ["baru", "di_admin", "di_grup"];
    let st = clean(url.searchParams.get("stage"), 12);
    if (stages.indexOf(st) < 0) st = boss ? "di_admin" : "baru";
    const kd = clean(url.searchParams.get("kind"), 12);
    let sql = "SELECT " + COLS + " FROM fb WHERE status != 'sembunyi' AND stage = ?";
    /** @type {any[]} */
    const args = [st];
    if (kd && kd !== "semua") {
      sql += " AND auto_kind = ?";
      args.push(kd);
    }
    sql += " ORDER BY CASE prio WHEN 'tinggi' THEN 0 WHEN 'sedang' THEN 1 ELSE 2 END, ts DESC LIMIT 100";
    const rows = await env.DB.prepare(sql)
      .bind(...args)
      .all();
    const cnt = await env.DB.prepare(
      "SELECT stage, COUNT(*) AS n FROM fb WHERE status != 'sembunyi' GROUP BY stage",
    ).all();
    return json({ rows: rows.results || [], counts: cnt.results || [], ai: !!env.AI });
  }
  if (request.method !== "POST") return json({ error: "Tidak ditemukan." }, 404);
  if (!id) return json({ error: "Data tidak valid." }, 400);
  const r = await get();
  if (!r) return json({ error: "Tiket tidak ditemukan." }, 404);

  if (!boss && act === "analyze") {
    const note = await aiNote(env, r);
    if (!note) return json({ ok: true, ai: false, pr_prompt: r.pr_prompt || buildAnalysis(r, "") });
    const p = buildAnalysis(r, note);
    await env.DB.prepare("UPDATE fb SET pr_prompt = ? WHERE id = ?").bind(p, id).run();
    return json({ ok: true, ai: true, pr_prompt: p });
  }
  if (!boss && act === "send") {
    const p = clean(d.pr_prompt, 6000);
    if (p.length < 10) return json({ error: "Prompt terlalu pendek." }, 400);
    await env.DB.prepare("UPDATE fb SET pr_prompt = ?, stage = 'di_admin', ts2 = ? WHERE id = ?")
      .bind(p, Date.now(), id)
      .run();
    return json({ ok: true });
  }
  if (!boss && act === "status") {
    const st = clean(d.status, 12);
    if (STATUSES.indexOf(st) < 0) return json({ error: "Data tidak valid." }, 400);
    await env.DB.prepare("UPDATE fb SET status = ? WHERE id = ?").bind(st, id).run();
    return json({ ok: true });
  }
  if (boss && act === "solusi") {
    const note = await aiNote(env, r);
    const p = buildSolution(r, note);
    await env.DB.prepare("UPDATE fb SET sol_prompt = ? WHERE id = ?").bind(p, id).run();
    return json({ ok: true, ai: !!note, sol_prompt: p });
  }
  if (boss && act === "grup") {
    const p = clean(d.sol_prompt, 6000);
    if (p.length < 10) return json({ error: "Prompt terlalu pendek." }, 400);
    await env.DB.prepare("UPDATE fb SET sol_prompt = ?, stage = 'di_grup', ts2 = ? WHERE id = ?")
      .bind(p, Date.now(), id)
      .run();
    return json({ ok: true });
  }
  if (boss && act === "balik") {
    await env.DB.prepare("UPDATE fb SET stage = 'baru' WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }
  return json({ error: "Tidak ditemukan." }, 404);
}

const CSS =
  ":root{--bg:#07061a;--card:rgba(20,16,50,.72);--line:rgba(140,120,255,.28);--tx:#eceaff;--mu:#a9a6c9;--ac:#8b7bff;--ac2:#4aa3ff;--wa:#25d366}" +
  "*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:var(--tx);font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:radial-gradient(1200px 600px at 80% -10%,#2a1b6e 0%,transparent 60%),radial-gradient(900px 500px at -10% 30%,#142a63 0%,transparent 55%),var(--bg);min-height:100vh}" +
  "a{color:#b9b0ff}.w{max-width:980px;margin:0 auto;padding:16px 16px 60px}" +
  ".bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0 14px}.brand{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:15px}.brand img{width:40px;height:40px;border-radius:50%}" +
  ".pg{border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--tx);padding:9px 14px;border-radius:999px;text-decoration:none;font-size:14px}" +
  ".hero{padding:10px 0 6px}.tag0{display:inline-block;border:1px solid var(--line);background:rgba(139,123,255,.15);padding:5px 12px;border-radius:999px;font-size:13px;color:#cfc8ff}" +
  "h1{font-size:clamp(30px,8vw,52px);line-height:1.1;margin:10px 0 6px}h1 em{font-style:normal;background:linear-gradient(90deg,#a78bff,#6db3ff);-webkit-background-clip:text;background-clip:text;color:transparent}h2{font-size:19px;margin:0 0 10px}p.s{color:var(--mu);margin:2px 0 0}" +
  ".grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:18px 0}" +
  ".tile{text-decoration:none;display:block;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:16px 12px;text-align:center;color:var(--tx);cursor:pointer;font:inherit;transition:transform .15s,box-shadow .15s}.tile:hover,.tile.on{transform:translateY(-2px);box-shadow:0 0 0 1px var(--ac),0 8px 28px rgba(139,123,255,.28)}.tile .ic{font-size:30px;display:block;margin-bottom:6px}.tile b{display:block}.tile small{color:var(--mu)}" +
  ".c{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;margin:14px 0;backdrop-filter:blur(6px)}" +
  "label{display:block;font-size:14px;color:var(--mu);margin:12px 0 4px}" +
  "input,textarea,select{width:100%;background:rgba(5,4,20,.7);border:1px solid var(--line);color:var(--tx);border-radius:12px;padding:12px;font:inherit}" +
  "textarea{min-height:120px;resize:vertical}.btn{display:inline-block;background:linear-gradient(90deg,#8b7bff,#4aa3ff);color:#07061a;font-weight:700;padding:13px 18px;border-radius:12px;border:0;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}" +
  ".btn.alt{background:transparent;color:var(--tx);border:1px solid var(--line)}.btn.wa{background:var(--wa);color:#04210f}.btn[disabled]{opacity:.5}" +
  ".stars{display:flex;gap:6px;font-size:36px;line-height:1}.stars span{cursor:pointer;color:#3a3560}.stars span.on{color:#ffc83d}.sv{color:#ffc83d;letter-spacing:2px}" +
  ".msg{margin-top:12px;padding:12px;border-radius:12px;display:none}.msg.ok{display:block;background:#0c2a1b;border:1px solid #1d6b43}.msg.er{display:block;background:#2a0f12;border:1px solid #7a2a31}" +
  "details{border-top:1px solid var(--line);padding:10px 0}summary{cursor:pointer;font-weight:600}" +
  ".row{display:flex;flex-wrap:wrap;gap:10px}.hp{position:absolute;left:-9999px;opacity:0}.sm{font-size:13px;color:var(--mu)}.lgc{max-width:420px;margin:8vh auto 0;text-align:center}.lgc .lg1{width:76px;height:76px;margin:0 auto 10px;border-radius:50%;background:linear-gradient(135deg,#8b7bff,#4aa3ff);display:flex;align-items:center;justify-content:center;font-size:34px;box-shadow:0 0 40px rgba(139,123,255,.5)}.lgc label{text-align:left}.lgc .btn{width:100%}.pg{white-space:nowrap}.two{display:grid;grid-template-columns:1fr;gap:12px}@media(min-width:760px){.two{grid-template-columns:1.4fr 1fr}}";

const KMETA = {
  laporan: {
    ic: "&#128027;",
    t: "Laporkan masalah",
    d: "Bug atau error",
    lbl: "Ceritakan masalahnya",
    h: "Ceritakan apa yang terjadi, di halaman mana, dan kapan.",
  },
  saran: {
    ic: "&#128161;",
    t: "Beri saran",
    d: "Ide fitur baru",
    lbl: "Tulis sarannya",
    h: "Fitur atau perbaikan apa yang kamu harapkan?",
  },
  rating: {
    ic: "&#11088;",
    t: "Beri rating",
    d: "Nilai Anderla AI",
    lbl: "Ulasan (boleh dikosongkan)",
    h: "Pilih bintang, lalu tulis ulasan singkat bila mau.",
  },
  bantuan: {
    ic: "&#10067;",
    t: "Tanya bantuan",
    d: "Butuh panduan",
    lbl: "Tulis pertanyaanmu",
    h: "Tanyakan cara memakai fitur apa pun.",
  },
  keamanan: {
    ic: "&#128274;",
    t: "Laporan keamanan",
    d: "Temuan celah",
    lbl: "Jelaskan temuan atau kejadiannya",
    h: "Laporkan celah atau penyalahgunaan secara tertutup. Jangan sebarkan detailnya ke publik.",
  },
};

const HEAD = (/** @type {string} */ title) =>
  '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
  title +
  '</title><meta name="theme-color" content="#07061a"><meta name="description" content="Pusat Bantuan Anderla AI: laporkan masalah, beri saran, dan beri rating."><style>' +
  CSS +
  '</style></head><body><div class="w">' +
  '<div class="bar"><a class="brand" href="/" style="text-decoration:none;color:inherit"><img src="__SITE__/img/logo.webp" alt=""><span>Anderla AI</span></a><a class="pg" href="/kelola">Pengelola</a></div>';

const HOME =
  HEAD("Pusat Bantuan Anderla AI") +
  '<div class="hero"><span class="tag0">Support &amp; Help</span><h1>Pusat <em>Bantuan</em></h1><p class="s">Sampaikan masalah, saran, atau penilaianmu. Setiap masukan dibaca oleh tim Anderla AI.</p><p class="s" id="rs"></p></div>' +
  '<div class="grid">' +
  Object.keys(KMETA)
    .map(
      (k) =>
        '<a class="tile" href="/' +
        k +
        '"><span class="ic">' +
        KMETA[k].ic +
        "</span><b>" +
        KMETA[k].t +
        "</b><small>" +
        KMETA[k].d +
        "</small></a>",
    )
    .join("") +
  "</div>" +
  '<div class="two"><div class="c"><h2>Pertanyaan yang sering muncul</h2>' +
  '<details><summary>Video call tidak tersambung</summary><p class="sm">Pastikan izin kamera dan mikrofon diizinkan untuk situs Anderla AI di pengaturan browser, lalu tutup dan buka lagi aplikasinya.</p></details>' +
  '<details><summary>Lupa PIN pesan</summary><p class="sm">Di menu pesan, pilih Lupa PIN lalu setel ulang. Pesan terenkripsi lama tidak bisa dibuka lagi setelah PIN disetel ulang.</p></details>' +
  '<details><summary>Bagaimana memasang aplikasinya?</summary><p class="sm">Buka halaman <a href="__SITE__/pasang">Pasang Anderla AI</a> dan ikuti langkahnya.</p></details>' +
  '<details><summary>Kuota harian habis</summary><p class="sm">Kuota diperbarui otomatis tiap hari. Paket Go dan Plus punya kuota lebih besar.</p></details></div>' +
  '<div class="c"><h2>Hubungi Customer Service</h2><p class="sm">Kami membalas secepatnya. Untuk hal mendesak, pakai WhatsApp.</p><div class="row"><a class="btn wa" id="wa" style="display:none" target="_blank" rel="noopener">Chat WhatsApp</a><a class="btn alt" href="__SITE__">Kembali ke Anderla AI</a></div></div></div>' +
  "</div><script>" +
  "(function(){var $=function(i){return document.getElementById(i)};" +
  "fetch('/api/rating').then(function(r){return r.json()}).then(function(d){if(d&&d.cs&&d.cs.wa){var a=$('wa');a.href='https://wa.me/'+d.cs.wa;a.style.display='inline-block'}" +
  "if(d&&d.count){var s='';for(var i=1;i<=5;i++)s+=(i<=Math.round(d.avg)?String.fromCharCode(9733):String.fromCharCode(9734));var e=$('rs');e.textContent='';var sp=document.createElement('span');sp.className='sv';sp.textContent=s;e.appendChild(sp);e.appendChild(document.createTextNode(' '+d.avg+' dari 5 ('+d.count+' penilaian)'))}}).catch(function(){});" +
  "})();</script></body></html>";

/** Halaman tersendiri untuk satu jenis masukan */
function formPage(/** @type {string} */ k) {
  const m = KMETA[/** @type {keyof typeof KMETA} */ (k)];
  const isR = k === "rating";
  return (
    HEAD(m.t + " - Pusat Bantuan Anderla AI") +
    '<div class="hero"><a class="sm" href="/">&larr; Pusat Bantuan</a><h1 style="font-size:clamp(26px,7vw,42px)"><span style="font-size:.9em">' +
    m.ic +
    "</span> <em>" +
    m.t +
    '</em></h1><p class="s">' +
    m.h +
    "</p></div>" +
    '<div class="c"><form id="f" autocomplete="off">' +
    (isR
      ? '<label>Penilaianmu</label><div class="stars" id="stars"><span data-v="1">&#9733;</span><span data-v="2">&#9733;</span><span data-v="3">&#9733;</span><span data-v="4">&#9733;</span><span data-v="5">&#9733;</span></div>'
      : '<label for="title">Judul singkat (boleh dikosongkan)</label><input id="title" maxlength="100">') +
    '<label for="body">' +
    m.lbl +
    '</label><textarea id="body" maxlength="2000"></textarea>' +
    (isR
      ? '<label for="name">Nama yang ditampilkan (boleh dikosongkan)</label><input id="name" maxlength="40"><label><input type="checkbox" id="pub" style="width:auto"> Boleh tampilkan ulasan saya di halaman depan</label>'
      : "") +
    '<label for="contact">Kontak untuk balasan (WhatsApp atau email, boleh dikosongkan)</label><input id="contact" maxlength="100">' +
    '<input class="hp" id="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<p class="sm">Jangan menulis kata sandi, PIN, atau kode OTP di sini. Perangkat dan halaman yang kamu pakai ikut tercatat agar masalah mudah dilacak.</p>' +
    '<button class="btn" id="send" type="submit">Kirim</button><div class="msg" id="msg"></div></form></div>' +
    "</div><script>" +
    "(function(){var kind='" +
    k +
    "',rating=0;var $=function(i){return document.getElementById(i)};" +
    "var st=document.querySelectorAll('#stars span');function paint(v){for(var i=0;i<st.length;i++){st[i].classList.toggle('on',Number(st[i].getAttribute('data-v'))<=v)}}" +
    "for(var j=0;j<st.length;j++){st[j].onclick=function(){rating=Number(this.getAttribute('data-v'));paint(rating)}}" +
    "function gv(i){var e=$(i);return e?e.value:''}" +
    "$('f').onsubmit=function(e){e.preventDefault();var m=$('msg');m.className='msg';m.textContent='';var b=$('send');b.disabled=true;" +
    "var dev=(navigator.userAgent||'').slice(0,160)+' | '+screen.width+'x'+screen.height+' | '+(navigator.language||'');" +
    "fetch('/api/kirim',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:kind,rating:rating,title:gv('title'),body:gv('body'),contact:gv('contact'),name:gv('name'),pub:!!($('pub')&&$('pub').checked),website:gv('website'),device:dev,page:document.referrer||''})})" +
    ".then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d}})}).then(function(x){b.disabled=false;" +
    "if(x.ok&&x.d.ok){m.className='msg ok';m.textContent='Terima kasih! Masukanmu sudah terkirim. Nomor tiket: #'+x.d.id;$('f').reset();rating=0;paint(0)}" +
    "else{m.className='msg er';m.textContent=(x.d&&x.d.error)||'Gagal mengirim. Coba lagi.'}})" +
    ".catch(function(){b.disabled=false;m.className='msg er';m.textContent='Tidak ada koneksi. Coba lagi.'})};" +
    "})();</script></body></html>"
  );
}

/** @param {boolean} boss */
function panel(boss) {
  const title = boss ? "Admin - Terima dan Teruskan ke Tim IT" : "Pengelola - Periksa Masukan";
  const sub = boss
    ? "Terima kiriman dari pengelola, buat prompt solusi untuk Tim IT, lalu kirim ke grup."
    : "Periksa prompt otomatis, perbaiki bila perlu, lalu kirim ke Admin.";
  return [
    '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">',
    "<title>" + title + '</title><meta name="theme-color" content="#07061a"><style>' + CSS,
    ".it{border:1px solid var(--line);border-radius:16px;padding:14px;margin:12px 0;background:var(--card)}.hd{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;color:var(--mu)}",
    ".tg{padding:2px 10px;border-radius:999px;border:1px solid var(--line);font-size:12px}.tg.hi{background:#3a1216;border-color:#7a2a31;color:#ffb3b8}.tg.me{background:#38300f;border-color:#7a6a1d;color:#ffe08a}",
    ".bd{white-space:pre-wrap;word-break:break-word;margin:8px 0}.btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.btns .btn,.btns select{padding:10px 13px;font-size:14px;width:auto}.pt{min-height:170px;font-size:14px}.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{border:1px solid var(--line);background:rgba(5,4,20,.7);color:var(--tx);padding:9px 14px;border-radius:999px;font-size:14px;cursor:pointer}.chip.on{background:var(--ac);color:#07061a;font-weight:700}",
    '</style></head><body><div class="w"><div class="bar"><div><h1 style="font-size:26px;margin:0">' +
      title +
      '</h1><p class="s">' +
      sub +
      '</p></div><a class="pg" href="' +
      (boss ? "/kelola" : "/") +
      '">' +
      (boss ? "Ke Pengelola" : "Ke halaman depan") +
      "</a></div>",
    '<div class="c lgc" id="lg"><div class="lg1">' +
      (boss ? "&#128737;" : "&#128220;") +
      "</div><h2>" +
      (boss ? "Masuk Admin" : "Masuk Pengelola") +
      '</h2><p class="sm">Masukkan kunci akses untuk melanjutkan.</p><label for="key">Kunci ' +
      (boss ? "admin" : "pengelola") +
      '</label><input id="key" type="password" autocomplete="off"><div style="margin-top:10px"><button class="btn" id="go" type="button">Masuk</button></div><div class="msg" id="em"></div></div>',
    '<div id="ap" style="display:none"><div class="chips" id="fs"></div><div class="chips" style="margin-top:8px" id="fk"></div><div class="sm" id="ct" style="margin:10px 0"></div><div id="ls"></div><p><button class="btn alt" id="out" type="button">Keluar</button></p></div>',
    "</div><script>",
    "(function(){var BOSS=" +
      (boss ? "true" : "false") +
      ",NL=String.fromCharCode(10),KEY='',ST=BOSS?'di_admin':'baru',KD='semua',BASE=BOSS?'/api/boss/':'/api/admin/',SK=BOSS?'hkb':'hk';",
    "var $=function(i){return document.getElementById(i)};",
    "var KL={laporan:'Laporan masalah',saran:'Saran fitur',rating:'Rating',bantuan:'Bantuan',keamanan:'Keamanan'};",
    "var SL={baru:'Menunggu pengelola',di_admin:'Di admin',di_grup:'Terkirim ke grup'};",
    "function api(p,o){o=o||{};o.headers={authorization:'Bearer '+KEY,'content-type':'application/json'};return fetch(p,o).then(function(r){return r.json().then(function(d){return{ok:r.ok,s:r.status,d:d}})})}",
    "function fmt(ts){return new Date(ts).toLocaleString('id-ID')}",
    "function stars(n){var s='';for(var i=0;i<n;i++)s+=String.fromCharCode(9733);return s}",
    "function copy(t,b){var done=function(){var o=b.textContent;b.textContent='Tersalin';setTimeout(function(){b.textContent=o},1200)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){alert(t)})}else{alert(t)}}",
    "function chips(el,items,cur,fn){el.textContent='';items.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='chip'+(it[0]===cur?' on':'');b.textContent=it[1];b.onclick=function(){fn(it[0])};el.appendChild(b)})}",
    "function mkb(txt,cls,fn){var b=document.createElement('button');b.type='button';b.className='btn '+cls;b.textContent=txt;b.onclick=fn;return b}",
    "function draw(rows,counts,ai){var c={};counts.forEach(function(x){c[x.stage]=x.n});$('ct').textContent='Menunggu pengelola: '+(c.baru||0)+'  |  Di admin: '+(c.di_admin||0)+'  |  Terkirim ke grup: '+(c.di_grup||0)+(ai?'  |  Analisis AI aktif':'');",
    "var sts=BOSS?[['di_admin','Masuk dari pengelola'],['di_grup','Sudah ke grup']]:[['baru','Baru'],['di_admin','Sudah ke admin'],['di_grup','Sudah ke grup']];",
    "chips($('fs'),sts,ST,function(v){ST=v;load()});",
    "chips($('fk'),[['semua','Semua jenis'],['laporan','Laporan'],['saran','Saran'],['rating','Rating'],['bantuan','Bantuan'],['keamanan','Keamanan']],KD,function(v){KD=v;load()});",
    "var ls=$('ls');ls.textContent='';if(!rows.length){var e=document.createElement('p');e.className='sm';e.textContent='Belum ada tiket di tahap ini.';ls.appendChild(e);return}",
    "rows.forEach(function(r){var it=document.createElement('div');it.className='it';",
    "var hd=document.createElement('div');hd.className='hd';",
    "function tag(t,c){var s=document.createElement('span');s.className='tg'+(c?' '+c:'');s.textContent=t;hd.appendChild(s)}",
    "tag('#'+r.id);tag(KL[r.auto_kind]||r.auto_kind);tag('prioritas '+r.prio,r.prio==='tinggi'?'hi':(r.prio==='sedang'?'me':''));tag(SL[r.stage]||r.stage);var tm=document.createElement('span');tm.textContent=fmt(r.ts);hd.appendChild(tm);it.appendChild(hd);",
    "if(r.rating){var rs=document.createElement('div');rs.style.color='#ffc83d';rs.textContent=stars(r.rating)+' '+r.rating+'/5';it.appendChild(rs)}",
    "if(r.title){var tt=document.createElement('strong');tt.textContent=r.title;it.appendChild(tt)}",
    "var bd=document.createElement('div');bd.className='bd';bd.textContent=r.body||'(tanpa isi)';it.appendChild(bd);",
    "var mt=document.createElement('div');mt.className='sm';mt.textContent=[r.name?('Nama: '+r.name):'',r.contact?('Kontak: '+r.contact):'',r.device?('Perangkat: '+r.device):''].filter(Boolean).join(NL);if(mt.textContent)it.appendChild(mt);",
    "var lb=document.createElement('label');lb.textContent=BOSS?'Prompt dari pengelola (hanya dibaca)':'Prompt otomatis (boleh kamu ubah)';it.appendChild(lb);",
    "var ta=document.createElement('textarea');ta.className='pt';ta.value=r.pr_prompt||'';if(BOSS)ta.readOnly=true;it.appendChild(ta);",
    "var bt=document.createElement('div');bt.className='btns';",
    "function msg(t){var m=document.createElement('div');m.className='sm';m.textContent=t;bt.appendChild(m);setTimeout(function(){if(m.parentNode)m.parentNode.removeChild(m)},4000)}",
    "if(!BOSS){",
    "bt.appendChild(mkb('Analisis AI','alt',function(){api(BASE+'analyze',{method:'POST',body:JSON.stringify({id:r.id})}).then(function(x){if(x.ok&&x.d.pr_prompt){ta.value=x.d.pr_prompt;msg(x.d.ai?'Analisis AI ditambahkan.':'AI belum aktif, memakai prompt otomatis biasa.')}else msg((x.d&&x.d.error)||'Gagal')})}));",
    "bt.appendChild(mkb('Salin','alt',function(){copy(ta.value,this)}));",
    "if(r.stage==='baru')bt.appendChild(mkb('Kirim ke Admin','',function(){api(BASE+'send',{method:'POST',body:JSON.stringify({id:r.id,pr_prompt:ta.value})}).then(function(x){if(x.ok)load();else msg((x.d&&x.d.error)||'Gagal')})}));",
    "var sel=document.createElement('select');[['baru','Aktif'],['selesai','Selesai'],['sembunyi','Sembunyikan']].forEach(function(o){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];if(o[0]===r.status)op.selected=true;sel.appendChild(op)});",
    "sel.onchange=function(){api(BASE+'status',{method:'POST',body:JSON.stringify({id:r.id,status:sel.value})}).then(function(){load()})};bt.appendChild(sel);",
    "it.appendChild(bt)}else{",
    "var l2=document.createElement('label');l2.textContent='Prompt solusi untuk Tim IT (boleh kamu ubah)';it.appendChild(l2);",
    "var ts=document.createElement('textarea');ts.className='pt';ts.value=r.sol_prompt||'';it.appendChild(ts);",
    "bt.appendChild(mkb('Buat solusi untuk Tim IT','alt',function(){api(BASE+'solusi',{method:'POST',body:JSON.stringify({id:r.id})}).then(function(x){if(x.ok&&x.d.sol_prompt){ts.value=x.d.sol_prompt;upd()}else msg((x.d&&x.d.error)||'Gagal')})}));",
    "bt.appendChild(mkb('Salin','alt',function(){copy(ts.value,this)}));",
    "var wa=document.createElement('a');wa.className='btn wa';wa.textContent='Kirim ke grup WhatsApp';wa.target='_blank';wa.rel='noopener';",
    "function upd(){wa.href='https://wa.me/?text='+encodeURIComponent(ts.value)}upd();ts.oninput=upd;",
    "wa.onclick=function(){if(ts.value.length<10){return false}api(BASE+'grup',{method:'POST',body:JSON.stringify({id:r.id,sol_prompt:ts.value})}).then(function(){setTimeout(load,1500)})};bt.appendChild(wa);",
    "bt.appendChild(mkb('Kembalikan ke pengelola','alt',function(){api(BASE+'balik',{method:'POST',body:JSON.stringify({id:r.id})}).then(function(){load()})}));",
    "it.appendChild(bt)}",
    "ls.appendChild(it)})}",
    "function load(){api(BASE+'list?stage='+encodeURIComponent(ST)+'&kind='+encodeURIComponent(KD)).then(function(x){",
    "if(!x.ok){$('lg').style.display='block';$('ap').style.display='none';var m=$('em');m.className='msg er';m.textContent=(x.d&&x.d.error)||'Gagal masuk.';try{localStorage.removeItem(SK)}catch(e){}return}",
    "$('lg').style.display='none';$('ap').style.display='block';draw(x.d.rows,x.d.counts,x.d.ai)}).catch(function(){var m=$('em');m.className='msg er';m.textContent='Tidak ada koneksi.'})}",
    "$('go').onclick=function(){KEY=$('key').value.trim();if(!KEY)return;try{localStorage.setItem(SK,KEY)}catch(e){}load()};",
    "$('out').onclick=function(){try{localStorage.removeItem(SK)}catch(e){}location.reload()};",
    "try{var k=localStorage.getItem(SK);if(k){KEY=k;load()}}catch(e){}",
    "})();</script></body></html>",
  ].join("");
}
const KELOLA = panel(false);
const ADMINPG = panel(true);

export default {
  /** @param {Request} request @param {any} env */
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const p = url.pathname.replace(/\/+$/, "") || "/";
      if (!env.DB) return json({ error: "Database D1 belum disambungkan (binding bernama DB)." }, 500);
      await init(env);
      const site = String(env.SITE_URL || "https://www.anderla-ai.my.id").replace(/\/+$/, "");
      if (p === "/" && request.method === "GET") return page(HOME.split("__SITE__").join(site));
      if (request.method === "GET" && Object.prototype.hasOwnProperty.call(KMETA, p.slice(1)))
        return page(formPage(p.slice(1)).split("__SITE__").join(site));
      if (p === "/kelola" && request.method === "GET") return page(KELOLA);
      if (p === "/admin" && request.method === "GET") return page(ADMINPG);
      if (p === "/api/rating" && request.method === "GET") return await handleRating(env, url.origin);
      if (p === "/api/kirim" && request.method === "POST") return await handleSubmit(request, env);
      if (p.indexOf("/api/admin/") === 0)
        return await handleStaff(request, env, new URL(url.origin + p + url.search), false);
      if (p.indexOf("/api/boss/") === 0)
        return await handleStaff(request, env, new URL(url.origin + p + url.search), true);
      if (p === "/robots.txt")
        return new Response("User-agent: *\nDisallow: /kelola\nDisallow: /admin\nDisallow: /api/\n", {
          headers: { "content-type": "text/plain" },
        });
      return json({ error: "Tidak ditemukan." }, 404);
    } catch (e) {
      return json({ error: "Terjadi gangguan. Coba lagi sebentar." }, 500);
    }
  },
};
