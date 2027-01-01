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

// Desain Help Center
// Halaman /admin (kotak masuk) belum diubah.
if (!globalThis.__h127) {
  globalThis.__h127 = 1;
  {
    const svg = (/** @type {string} */ b, /** @type {string} */ cls) =>
      '<svg class="' + (cls || "i") + '" viewBox="0 0 24 24" aria-hidden="true">' + b + "</svg>";
    const P = {
      spark: '<path d="M12 2c1 6 3.500 9 10 10-6.500 1-9 4-10 10-1-6-3.500-9-10-10 6.500-1 9-4 10-10z"/>',
      send: '<path d="M22 2 2 10.500l7.500 3L13 21z"/>',
      group:
        '<circle cx="12" cy="8" r="3.400"/><path d="M5.500 19c0-4 3-6 6.500-6s6.500 2 6.500 6z"/><circle cx="4.500" cy="9.500" r="2.300"/><circle cx="19.500" cy="9.500" r="2.300"/><path d="M1 17c0-3 1.600-4.500 4.500-4.500-1.200 1.200-1.800 2.700-1.800 4.500zM23 17c0-3-1.600-4.500-4.500-4.500 1.200 1.200 1.800 2.700 1.800 4.500z"/>',
      grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
      bars: '<rect x="3" y="12" width="4.500" height="9" rx="1"/><rect x="9.800" y="7" width="4.500" height="14" rx="1"/><rect x="16.500" y="3" width="4.500" height="18" rx="1"/>',
      chat: '<path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 4v2h10V7zm0 4v2h7v-2z" fill-rule="evenodd"/>',
      star: '<path d="m12 2 3 6.500 7 .800-5.200 4.800 1.400 7-6.200-3.500-6.200 3.500 1.400-7L2 9.300l7-.800z"/>',
      head: '<path d="M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h2v-8H5.200a6.800 6.800 0 0 1 13.600 0H16v8h2.200c-.5 1-1.8 1.300-3.200 1.300h-1.500a1.500 1.300 0 1 0 0 1.700H15c3.800 0 6-1.600 6-5v-5a9 9 0 0 0-9-9z"/>',
      shield:
        '<path d="M12 2 3.500 5.500V11c0 5.500 3.600 9.400 8.500 11 4.900-1.600 8.500-5.500 8.500-11V5.500zm0 5a2.500 2.500 0 0 1 2.500 2.500V11h.500v5H9v-5h.500V9.500A2.500 2.500 0 0 1 12 7zm0 1.600c-.6 0-1 .4-1 1V11h2V9.600c0-.6-.4-1-1-1z" fill-rule="evenodd"/>',
      doc: '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 8v2h8v-2zm0 4v2h8v-2zm0-8v2h4V6z" fill-rule="evenodd"/>',
      mail: '<path d="M3 5h18a1 1 0 0 1 1 1v.400l-10 6.300L2 6.400V6a1 1 0 0 1 1-1zM2 8.700l10 6.300 10-6.300V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/>',
      robot:
        '<path d="M11 2h2v3h3a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5h3zM8.500 10a2 2.300 0 1 0 0 4.600 2 2.300 0 0 0 0-4.600zm7 0a2 2.300 0 1 0 0 4.600 2 2.300 0 0 0 0-4.600z" fill-rule="evenodd"/>',
      image:
        '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm4 3.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4.500 18h15l-5-7-4 5-2-2.500z" fill-rule="evenodd"/>',
      code: '<path class="ln" d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
      video: '<path d="M6 4.500 20 12 6 19.500z"/>',
      web: '<path class="ln" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 2.500 4 5.500 4 9s-1 6.500-4 9c-3-2.500-4-5.500-4-9s1-6.500 4-9z"/>',
      home: '<path d="m12 3 10 8.500h-3V21h-5v-6h-4v6H5v-9.500H2z"/>',
      clock: '<path class="ln" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2"/>',
      bell: '<path d="M12 2a6.500 6.500 0 0 0-6.500 6.500c0 6-2.500 8-2.500 8h18s-2.500-2-2.500-8A6.500 6.500 0 0 0 12 2zm-2.500 16a2.500 2.500 0 0 0 5 0z"/>',
      user: '<path class="ln" d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4.500 3.600-6.500 8-6.500s8 2 8 6.500"/>',
      back: '<path class="ln" d="M20 12H4M10 6l-6 6 6 6"/>',
      house: '<path class="ln" d="m3 11 9-7.500 9 7.500M5.500 9.500V20h13V9.500M10 20v-5h4v5"/>',
      bulb: '<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2zM9 18.500h6V20a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/>',
      info: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.300 8h2.600v7h-2.600zM12 5.800a1.600 1.600 0 1 1 0 3.200 1.600 1.600 0 0 1 0-3.200z" fill-rule="evenodd"/>',
      check:
        '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.500 14.500-4-4 1.600-1.600 2.400 2.400 5.400-5.400 1.600 1.600z" fill-rule="evenodd"/>',
      down: '<path class="ln" d="m6 9 6 6 6-6"/>',
      next: '<path class="ln" d="m9 5 7 7-7 7"/>',
      plus: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.200 5h2.400v3.800H17v2.400h-3.800V17h-2.400v-3.800H7v-2.400h3.800z" fill-rule="evenodd"/>',
    };
    /** @type {any} */
    const IC = {};
    for (const k of Object.keys(P)) IC[k] = svg(/** @type {any} */ (P)[k], "i");

    const PLANET =
      '<svg class="planet" viewBox="0 0 80 64" aria-hidden="true"><defs><radialGradient id="pg1" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#d9d4ff"/><stop offset=".45" stop-color="#7b6cf0"/><stop offset="1" stop-color="#1a1450"/></radialGradient><linearGradient id="pg2" x1="0" x2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#e4e0ff"/></linearGradient></defs><ellipse cx="40" cy="32" rx="37" ry="11" transform="rotate(-24 40 32)" fill="none" stroke="url(#pg2)" stroke-width="3" opacity=".55"/><circle cx="40" cy="32" r="21" fill="url(#pg1)"/><path d="M5 47c6 6 30 1 50-9s26-20 20-23" fill="none" stroke="url(#pg2)" stroke-width="3.500" stroke-linecap="round"/></svg>';

    const ROBOT =
      '<svg class="bot" viewBox="0 0 160 170" aria-hidden="true"><defs><linearGradient id="rb1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f2ff"/><stop offset=".55" stop-color="#9c93d8"/><stop offset="1" stop-color="#2d2670"/></linearGradient><radialGradient id="rb2" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2b2560"/><stop offset="1" stop-color="#05040f"/></radialGradient></defs>' +
      '<path d="M52 170c0-36 16-54 45-54s46 18 48 54z" fill="url(#rb1)"/><path d="M76 130h42l-6 26H82z" fill="#1a1546"/><circle cx="97" cy="143" r="6" fill="#4aa3ff"/>' +
      '<path d="M62 134c-18 2-30-6-34-22l13-5c4 10 11 14 23 13z" fill="url(#rb1)"/><g fill="url(#rb1)" stroke="#2d2670" stroke-width="1.500"><rect x="24" y="88" width="24" height="25" rx="10"/><rect x="26" y="62" width="10" height="34" rx="5" transform="rotate(-8 31 80)"/></g>' +
      '<rect x="50" y="34" width="100" height="84" rx="40" fill="url(#rb1)"/><rect x="61" y="49" width="76" height="54" rx="26" fill="url(#rb2)"/><ellipse cx="85" cy="75" rx="7" ry="10" fill="#dff1ff"/><ellipse cx="114" cy="75" rx="7" ry="10" fill="#dff1ff"/><ellipse cx="85" cy="75" rx="12" ry="15" fill="#4aa3ff" opacity=".22"/><ellipse cx="114" cy="75" rx="12" ry="15" fill="#4aa3ff" opacity=".22"/>' +
      '<rect x="42" y="62" width="12" height="30" rx="6" fill="#8b7bff"/><rect x="146" y="62" width="12" height="30" rx="6" fill="#8b7bff"/><path d="M100 34V20" stroke="#cfc8ff" stroke-width="4"/><circle cx="100" cy="17" r="6" fill="#4aa3ff"/></svg>';

    const CSS = `
:root{--bg:#06051a;--card:rgba(24,19,62,.82);--line:rgba(150,135,255,.30);--tx:#f1efff;--mu:#aaa6d2;--ac:#8b7bff;--ac2:#4aa3ff}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;width:100%;overflow-x:hidden;touch-action:pan-x pan-y}
body{color:var(--tx);font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;min-height:100vh;background-color:var(--bg);background-image:radial-gradient(1px 1px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 78% 9%,#fff7,transparent),radial-gradient(1.5px 1.5px at 62% 42%,#fff5,transparent),radial-gradient(1px 1px at 28% 66%,#fff5,transparent),radial-gradient(1px 1px at 91% 72%,#fff6,transparent),radial-gradient(560px 260px at 95% 4%,#3b2a9a88,transparent 70%),radial-gradient(520px 320px at -15% 35%,#14336e66,transparent 70%)}
.wrap{max-width:520px;margin:0 auto;padding:14px 14px 130px;position:relative;z-index:1}
.arc{position:fixed;left:-40%;right:-40%;bottom:-340px;height:420px;border-radius:50%;background:radial-gradient(ellipse at 50% 0,#2b2383 0,#0b0930 40%,var(--bg) 70%);box-shadow:0 -2px 0 #b9b2ffaa,0 -14px 40px #6f62ff66;pointer-events:none;z-index:0}
svg.i{width:1em;height:1em;fill:currentColor;display:block}
svg .ln{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;cursor:pointer}
.top{display:flex;align-items:center;gap:10px;padding:4px 2px 16px}
.planet{width:74px;height:60px;flex:none}
.nm{flex:1;line-height:1.15}.nm b{display:block;font-size:25px}.nm span{font-size:19px;color:#d8d4ff}
.ib{background:none;border:0;padding:8px;font-size:27px;position:relative;display:flex}
.dot{position:absolute;top:2px;right:1px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ff5d73;color:#fff;font:700 11px/18px system-ui;text-align:center}
.hero{position:relative;overflow:hidden;border-radius:26px;border:1px solid var(--line);background:linear-gradient(135deg,#1c1650,#0c0a2c 60%,#171251);padding:22px 18px;min-height:190px;box-shadow:0 0 34px #6f62ff33}
.hero h1{margin:0 0 12px;font-size:24px;line-height:1.18;max-width:62%}.hero p{margin:0;max-width:60%;color:#d6d2f7;font-size:14.5px}
.bot{position:absolute;right:-6px;bottom:-4px;width:44%;max-width:190px}
.mh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:20px 2px 12px}.mh b{display:flex;align-items:center;gap:8px;font-size:19px}.mh small{color:var(--mu);font-size:12.5px}
.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.tl{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:3px;min-height:112px;padding:12px 6px;border-radius:19px;border:1px solid var(--line);background:linear-gradient(160deg,#211a5acc,#0d0b2ecc);box-shadow:inset 0 1px 0 #ffffff14;position:relative}
.tl:active,.tl.on{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac),0 8px 24px #8b7bff55}
.tl>svg{font-size:34px;margin-bottom:6px;color:#e6e2ff;filter:drop-shadow(0 0 8px #8b7bff99)}
.tl b{font-size:14px;line-height:1.2}.tl small{color:var(--mu);font-size:12px}
.g2 .tl{min-height:104px}
.ct{position:absolute;top:7px;right:8px;font-size:11px;padding:1px 7px;border-radius:9px;background:#8b7bff33;border:1px solid var(--line)}
.info{display:flex;align-items:center;gap:14px;margin-top:16px;padding:16px;border-radius:20px;border:1px solid var(--line);background:var(--card);font-size:14px}.info>svg{font-size:36px;flex:none;color:#d9d4ff}
.nav{position:fixed;left:0;right:0;bottom:0;z-index:5;background:#0b0926f2;border-top:1px solid var(--line);border-radius:22px 22px 0 0;backdrop-filter:blur(10px)}
.nav div{max-width:520px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);padding:8px 6px 10px}
.nav button{background:none;border:0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12.5px;color:var(--mu);position:relative}
.nav button span.w{position:relative;font-size:25px}.nav button.on{color:#fff;font-weight:700}.nav button.on:after{content:"";width:34px;height:3px;border-radius:2px;background:linear-gradient(90deg,var(--ac),var(--ac2))}
.nav .dot{top:-4px;right:-10px}
.hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}.hd b{flex:1;font-size:18px}.hd .ib{font-size:25px}
.big{position:relative;width:122px;height:122px;margin:10px auto 16px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#3a2fa0,#141047 70%);border:1px solid var(--line);box-shadow:0 0 44px #8b7bff66}
.big:before{content:"";position:absolute;width:172px;height:46px;border:1px solid #b9b2ff88;border-radius:50%;transform:rotate(-20deg)}
.big>svg{font-size:60px;position:relative;color:#f4f2ff;filter:drop-shadow(0 2px 10px #4aa3ffaa)}
.cen{text-align:center;margin-bottom:18px}.cen h2{margin:0 0 6px;font-size:21px}.cen p{margin:0 auto;max-width:300px;color:#d0ccf2}
.bx{border:1px solid var(--line);background:var(--card);border-radius:20px;padding:15px;margin:12px 0}
textarea,input{width:100%;background:#090724;border:1px solid var(--line);color:var(--tx);border-radius:16px;padding:14px;font:inherit;outline:0}textarea{min-height:140px;resize:vertical}textarea:focus,input:focus{border-color:var(--ac)}
.cn{text-align:right;color:var(--mu);font-size:12.5px;margin-top:4px}
.go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:13px 0;padding:14px;border-radius:17px;border:0;background:linear-gradient(90deg,#c9c1ff,#9fd0ff);color:#0b0830;font-weight:800;font-size:16px;box-shadow:0 6px 24px #8b7bff55}.go[disabled]{opacity:.5}
.tip{display:flex;gap:13px;align-items:flex-start}.tip>svg{font-size:32px;flex:none;color:#d9d4ff}
.row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:13px 14px;margin:10px 0}
.row>svg{font-size:25px;flex:none}.row .t{flex:1;min-width:0}.row .t b{display:block}.row .t small{display:block;color:var(--mu);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.row .c{font-size:19px;flex:none;transition:transform .15s}.row.on .c{transform:rotate(90deg)}
.det{border:1px solid var(--line);border-radius:18px;background:#0b0928;padding:13px;margin:-4px 0 12px;overflow-wrap:anywhere}
.det .pre{white-space:pre-wrap;margin:0 0 8px}.det small{color:var(--mu);display:block;margin-bottom:6px}.det textarea{min-height:150px;font-size:13.5px}
.bts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.sb{border:1px solid var(--line);background:#1b1650;border-radius:12px;padding:9px 13px;font-size:13.5px}.sb.pr{background:linear-gradient(90deg,var(--ac),var(--ac2));color:#06051a;font-weight:800;border:0}
.sec{margin:22px 2px 4px;font-weight:700;color:#d8d4ff}.no{color:var(--mu);text-align:center;padding:16px 0}
.num{display:flex;align-items:flex-end;justify-content:space-between;gap:8px}.num b{font-size:32px}.up{color:#4ee3a0;font-weight:700}.dn{color:#ff8a9a;font-weight:700}
.ch{width:100%;height:auto;display:block;margin-top:8px}
.seg{display:flex;gap:10px}.seg button{flex:1;padding:11px;border-radius:15px;border:1px solid var(--line);background:var(--card)}.seg button.on{background:linear-gradient(90deg,#c9c1ff,#9fd0ff);color:#0b0830;font-weight:800}
.stars{display:flex;justify-content:center;gap:9px;font-size:41px;margin:8px 0 14px}.stars button,.stars span{background:none;border:0;padding:0;color:#3d3780;display:flex}.stars .on{color:#ffd45c;filter:drop-shadow(0 0 7px #ffd45c88)}
.acc{border:1px solid var(--line);background:var(--card);border-radius:17px;margin:11px 0;padding:0 15px}.acc summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 0;font-weight:700;cursor:pointer}.acc summary::-webkit-details-marker{display:none}.acc summary svg{font-size:20px}.acc[open] summary svg{transform:rotate(180deg)}.acc p{margin:0 0 14px;color:#d0ccf2;font-size:14px}
.li{display:flex;align-items:center;gap:13px;margin:14px 6px}.li>svg{font-size:25px;flex:none;color:#d9d4ff}
.msg{display:none;margin:8px 0;padding:12px;border-radius:14px;text-align:center}.msg.ok{display:block;background:#0c2a1f;border:1px solid #1d6b4b}.msg.er{display:block;background:#2c1020;border:1px solid #7a2a45}
.hp{position:absolute;left:-9999px;opacity:0}.sm{font-size:12.5px;color:var(--mu)}
`;

    const DOC = (
      /** @type {string} */ title,
      /** @type {string} */ body,
      /** @type {string} */ script,
      /** @type {boolean} */ priv,
    ) =>
      '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>' +
      title +
      '</title><meta name="theme-color" content="#06051a">' +
      (priv
        ? '<meta name="robots" content="noindex,nofollow">'
        : '<meta name="description" content="Pusat Bantuan Anderla AI: laporkan masalah, beri saran, dan beri rating.">') +
      "<style>" +
      CSS +
      "</style></head><body>" +
      body +
      '<div class="arc"></div><script>' +
      script +
      "</script></body></html>";

    const ANS = [
      [
        "Cara Menggunakan",
        "Buka Anderla AI, masuk dengan akunmu, lalu ketik pertanyaan di kolom chat. Untuk memasang di HP, buka halaman Pasang Anderla AI.",
      ],
      [
        "Fitur & Layanan",
        "Chat, suara, pesan antar teman, video call, dan Anderla Belajar. Kalau kamera atau mikrofon tidak jalan, izinkan untuk situs Anderla AI di pengaturan browser.",
      ],
      [
        "Akun & Keamanan",
        "Jangan bagikan kata sandi, PIN, atau kode OTP kepada siapa pun. Lupa PIN pesan bisa disetel ulang, tetapi pesan terenkripsi lama tidak bisa dibuka lagi.",
      ],
    ];
    const TIPS = [
      "Gunakan password yang kuat",
      "Jangan bagikan akun atau kode OTP",
      "Aktifkan verifikasi 2 langkah di email-mu",
    ];
    const MORE =
      "Pakai kata sandi berbeda untuk tiap layanan, periksa alamat situs sebelum masuk, keluar dari akun di HP orang lain, dan segera laporkan bila ada aktivitas yang tidak kamu kenal.";

    // ---------- Halaman Pengelola ----------
    const KL_BODY =
      '<div class="wrap" id="v"></div><div class="nav" id="nv" style="display:none"><div id="nvi"></div></div>';
    const KL_JS =
      "var IC=" +
      JSON.stringify(IC) +
      ",PLANET=" +
      JSON.stringify(PLANET) +
      ",ROBOT=" +
      JSON.stringify(ROBOT) +
      ",ANS=" +
      JSON.stringify(ANS) +
      ",TIPS=" +
      JSON.stringify(TIPS) +
      ",MORE=" +
      JSON.stringify(MORE) +
      ";" +
      `
(function(){
var V=document.getElementById("v"),NAV=document.getElementById("nv"),NI=document.getElementById("nvi");
var KEY="",D=null,NL=String.fromCharCode(10),RANGE=7,CAT="",OPEN=0,NOTE="";
var KL={laporan:"Laporan masalah",saran:"Saran fitur",rating:"Rating",bantuan:"Bantuan",keamanan:"Keamanan"};
var SL={baru:"Menunggu pengelola",di_admin:"Di admin",di_grup:"Terkirim ke grup"};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ic(n){var s=document.createElement("span");s.innerHTML=IC[n];return s.firstChild}
function add(p){for(var i=1;i<arguments.length;i++){if(arguments[i])p.appendChild(arguments[i])}return p}
function btn(c,fn){var b=el("button",c);b.type="button";b.onclick=fn;return b}
function p2(n){return n<10?"0"+n:""+n}
function tgl(t){var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+"/"+d.getUTCFullYear()+", "+p2(d.getUTCHours())+"."+p2(d.getUTCMinutes())}
function api(a,body){var o={headers:{authorization:"Bearer "+KEY,"content-type":"application/json"}};if(body){o.method="POST";o.body=JSON.stringify(body)}return fetch("/api/admin/"+a,o).then(function(r){return r.json().then(function(d){if(!r.ok){var e=new Error(d.error||"Gagal");e.s=r.status;throw e}return d})})}
function load(){return api("semua").then(function(d){D=d;draw()}).catch(function(e){if(e.s===401||e.s===503||e.s===429){try{localStorage.removeItem("hk")}catch(x){}KEY="";D=null;login(e.message)}else login(e.message)})}
function rows(f){return D.rows.filter(f)}
function byStage(s){return rows(function(r){return r.stage===s&&r.status!=="selesai"||r.stage===s&&s!=="baru"})}
function byKind(k){return rows(function(r){return r.auto_kind===k&&r.title!=="Prompt pengelola"})}
function fitur(r){var t=((r.title||"")+" "+(r.body||"")).toLowerCase();function h(a){for(var i=0;i<a.length;i++){if(t.indexOf(a[i])>=0)return true}return false}
if(h(["video","panggilan","telepon","kamera"]))return "video";if(h(["gambar","foto","image","logo"]))return "image";if(h(["coding","ngoding","kode","program","script"]))return "code";if(h(["dokumen","file","pdf","word","berkas","serifikat","sertifikat"]))return "doc";if(h(["web","situs","halaman","website","tampilan"]))return "web";return "robot"}
function view(){return (location.hash||"#beranda").slice(1)}
function go(h){NOTE="";OPEN=0;if(view()===h)draw();else location.hash=h}
window.onhashchange=function(){OPEN=0;NOTE="";if(D){draw();window.scrollTo(0,0)}};
function head(t){var h=el("div","hd");var a=btn("ib",function(){if(history.length>1)history.back();else go("beranda")});a.appendChild(ic("back"));a.setAttribute("aria-label","Kembali");var b=btn("ib",function(){go("beranda")});b.appendChild(ic("house"));b.setAttribute("aria-label","Beranda");return add(h,a,el("b","",t),b)}
function hero(icon,t,d){var w=el("div","");var g=el("div","big");g.appendChild(ic(icon));var c=el("div","cen");add(c,el("h2","",t),el("p","",d));return add(w,g,c)}
function goBtn(t,fn){var b=btn("go",fn);add(b,ic("send"),el("span","",t));return b}
function sbtn(t,c,fn){var b=btn("sb"+(c?" "+c:""),fn);b.textContent=t;return b}
function copy(t,b){var ok=function(){var o=b.textContent;b.textContent="Tersalin";setTimeout(function(){b.textContent=o},1200)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,function(){alert(t)});else alert(t)}
function act(a,body){api(a,body).then(function(){load()}).catch(function(e){alert(e.message)})}
function detail(r){var d=el("div","det");
var s="#"+r.id+" - "+(KL[r.auto_kind]||r.auto_kind)+" - prioritas "+r.prio+" - "+(SL[r.stage]||r.stage)+(r.status==="selesai"?" - selesai":"");d.appendChild(el("small","",s));
if(r.rating)d.appendChild(el("small","","Nilai: "+r.rating+"/5"));
if(r.title)d.appendChild(el("b","",r.title));
d.appendChild(el("p","pre",r.body||"(tanpa isi)"));
var m=[r.name?"Nama: "+r.name:"",r.contact?"Kontak: "+r.contact:"",r.device?"Perangkat: "+r.device:""].filter(Boolean).join(NL);if(m)d.appendChild(el("small","pre",m));
var ta=el("textarea","");ta.value=r.pr_prompt||"";if(r.stage!=="baru")ta.readOnly=true;d.appendChild(ta);
var b=el("div","bts");
if(r.stage==="baru"){b.appendChild(sbtn("Kirim ke Admin","pr",function(){act("send",{id:r.id,pr_prompt:ta.value})}));
b.appendChild(sbtn("Analisis AI","",function(){var self=this;self.textContent="Memproses...";api("analyze",{id:r.id}).then(function(x){ta.value=x.pr_prompt||ta.value;r.pr_prompt=ta.value;self.textContent=x.ai?"Analisis ditambahkan":"AI belum aktif"}).catch(function(e){self.textContent=e.message})}))}
b.appendChild(sbtn("Salin","",function(){copy(ta.value,this)}));
if(r.status!=="selesai")b.appendChild(sbtn("Selesai","",function(){act("status",{id:r.id,status:"selesai"})}));else b.appendChild(sbtn("Aktifkan lagi","",function(){act("status",{id:r.id,status:"baru"})}));
b.appendChild(sbtn("Sembunyikan","",function(){if(confirm("Sembunyikan tiket ini?"))act("status",{id:r.id,status:"sembunyi"})}));
d.appendChild(b);return d}
function list(box,arr,label,kosong){if(!arr.length){box.appendChild(el("div","no",kosong||"Belum ada data."));return}
arr.forEach(function(r){var b=btn("row"+(OPEN===r.id?" on":""),function(){OPEN=OPEN===r.id?0:r.id;draw()});var t=el("div","t");add(t,el("b","",label?label(r):(r.title||KL[r.auto_kind]||"Masukan")),el("small","",tgl(r.stage==="baru"?r.ts:(r.ts2||r.ts))+" - "+(r.body||"").slice(0,60)));var c=ic("next");c.setAttribute("class","i c");add(b,ic(r.stage==="baru"?"doc":"check"),t,c);box.appendChild(b);if(OPEN===r.id)box.appendChild(detail(r))})}
function form(box,ph,label,fn){var t=el("div","bx");var ta=el("textarea","");ta.placeholder=ph;ta.maxLength=2000;var c=el("div","cn","0/2000");ta.value=form.d||"";c.textContent=ta.value.length+"/2000";ta.oninput=function(){form.d=ta.value;c.textContent=ta.value.length+"/2000"};add(t,ta,c);box.appendChild(t);
var g=goBtn(label,function(){var v=ta.value.trim();if(v.length<10){alert("Tulis minimal 10 huruf");return}g.disabled=true;fn(v).then(function(n){form.d="";NOTE=n;load()}).catch(function(e){g.disabled=false;alert(e.message)})});box.appendChild(g);if(NOTE)box.appendChild(el("div","msg ok",NOTE))}
function home(){
var t=el("div","top");var p=el("div","");p.innerHTML=PLANET;var n=el("div","nm");add(n,el("b","","Anderla AI"),el("span","","Help Center"));var bl=btn("ib",function(){go("notif")});bl.appendChild(ic("bell"));var w=byStage("baru").length;if(w)bl.appendChild(el("span","dot",w>99?"99+":w));add(t,p.firstChild,n,bl);V.appendChild(t);
var h=el("div","hero");var h1=el("h1","");add(h1,document.createTextNode("Pengelola -"),el("br"),document.createTextNode("Periksa Masukan"));add(h,h1,el("p","","Periksa prompt otomatis, perbaiki bila perlu, lalu kirim ke Admin."));var r=el("div","");r.innerHTML=ROBOT;h.appendChild(r.firstChild);V.appendChild(h);
var mh=el("div","mh");var mb=el("b","");add(mb,ic("spark"),document.createTextNode("Menu Utama"));add(mh,mb,el("small","","Akses cepat ke semua fitur"));V.appendChild(mh);
var g=el("div","g3");[["baru","spark","Baru","Prompt baru"],["admin","send","Sudah ke Admin","Riwayat kirim"],["grup","group","Sudah ke Grup","Kirim ke grup"],["jenis","grid","Semua Jenis","Lihat semua"],["laporan","bars","Laporan","Data laporan"],["saran","chat","Saran","Kirim saran"],["rating","star","Rating","Nilai pengguna"],["bantuan","head","Bantuan","Pusat bantuan"],["keamanan","shield","Keamanan","Keamanan akun"]].forEach(function(x){var b=btn("tl",function(){go(x[0])});add(b,ic(x[1]),el("b","",x[2]),el("small","",x[3]));g.appendChild(b)});V.appendChild(g);
var c={};D.counts.forEach(function(x){c[x.stage]=x.n});var i=el("div","info");var s=el("div","");add(s,el("div","","Menunggu pengelola: "+(c.baru||0)+"  |  Di admin: "+(c.di_admin||0)),el("div","","Terkirim ke grup: "+(c.di_grup||0)+"  |  Analisis AI "+(D.ai?"aktif":"belum aktif")));add(i,ic("info"),s);V.appendChild(i)}
function chart(vals){var W=300,H=110,m=Math.max.apply(null,vals.concat([1])),pts=vals.map(function(v,i){return [8+i*(W-16)/(vals.length-1),H-12-v/m*(H-28)]});
var s='<svg class="ch" viewBox="0 0 '+W+' '+H+'">';pts.forEach(function(p){s+='<path d="M'+p[0]+' '+p[1]+'V'+(H-6)+'" stroke="#8b7bff44" stroke-width="1"/>'});
s+='<polyline fill="none" stroke="#cfc8ff" stroke-width="2" points="'+pts.map(function(p){return p[0]+","+p[1]}).join(" ")+'"/>';pts.forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.500" fill="#fff" stroke="#8b7bff" stroke-width="2"/>'});return s+"</svg>"}
function laporan(){V.appendChild(head("Laporan"));V.appendChild(hero("bars","Laporan Masukan","Lihat statistik dan laporan yang masuk dari pengguna."));
var now=Date.now(),day=86400000,span=RANGE*day,nb=RANGE===7?7:(RANGE===30?10:12),vals=[],i,cur=0,prev=0;for(i=0;i<nb;i++)vals.push(0);
D.stat.forEach(function(x){var a=now-x.ts;if(a<span){cur++;var k=nb-1-Math.floor(a/(span/nb));if(k>=0&&k<nb)vals[k]++}else if(a<2*span)prev++});
var bx=el("div","bx");bx.appendChild(el("b","","Total Masukan"));var n=el("div","num");var v=el("div","");add(v,el("b","",cur),document.createTextNode(" masukan"));n.appendChild(v);if(prev){var q=Math.round((cur-prev)/prev*100);n.appendChild(el("span",q<0?"dn":"up",(q>0?"+":"")+q+"%"))}bx.appendChild(n);var ch=el("div","");ch.innerHTML=chart(vals);bx.appendChild(ch);V.appendChild(bx);
var sg=el("div","seg");[[7,"7 Hari"],[30,"30 Hari"],[365,"1 Tahun"]].forEach(function(o){var b=btn(RANGE===o[0]?"on":"",function(){RANGE=o[0];draw()});b.textContent=o[1];sg.appendChild(b)});V.appendChild(sg);
V.appendChild(el("div","sec","Laporan masalah"));list(V,byKind("laporan"),null,"Belum ada laporan.")}
function jenis(){V.appendChild(head("Semua Jenis"));var g=el("div","g2");
var cats=[["robot","AI Chat"],["image","AI Gambar"],["code","AI Coding"],["video","AI Video"],["doc","AI Dokumen"],["web","AI Web"]];
cats.forEach(function(c){var n=rows(function(r){return fitur(r)===c[0]}).length;var b=btn("tl"+(CAT===c[0]?" on":""),function(){CAT=CAT===c[0]?"":c[0];OPEN=0;draw()});add(b,ic(c[0]),el("b","",c[1]),el("span","ct",n));g.appendChild(b)});V.appendChild(g);
if(!CAT){var p=el("div","cen");p.appendChild(el("p","","Pilih kategori untuk melihat masukan per fitur."));p.style.marginTop="18px";V.appendChild(p)}else{V.appendChild(el("div","sec","Masukan tentang "+cats.filter(function(c){return c[0]===CAT})[0][1]));list(V,rows(function(r){return fitur(r)===CAT}),null,"Belum ada masukan di kategori ini.")}}
function rating(){V.appendChild(head("Rating"));V.appendChild(hero("star","Rating Pengguna","Nilai yang diberikan pengguna untuk Anderla AI."));
var a=byKind("rating").filter(function(r){return r.rating}),s=0;a.forEach(function(r){s+=r.rating});var av=a.length?Math.round(s/a.length*10)/10:0;
var st=el("div","stars");for(var i=1;i<=5;i++){var x=el("span",i<=Math.round(av)?"on":"");x.appendChild(ic("star"));st.appendChild(x)}V.appendChild(st);
V.appendChild(el("div","no",a.length?av+" dari 5 ("+a.length+" penilaian)":"Belum ada penilaian."));
V.appendChild(goBtn("Salin Tautan Rating",function(){copy(location.origin+"/rating",this.lastChild)}));
list(V,a,function(r){return r.rating+"/5 - "+(r.name||"Pengguna")},"Belum ada ulasan.")}
function accordion(box){ANS.forEach(function(a){var d=el("details","acc");var s=el("summary","");add(s,el("span","",a[0]),ic("down"));add(d,s,el("p","",a[1]));box.appendChild(d)})}
function draw(){
V.textContent="";NAV.style.display="block";var v=view();
if(v==="baru"){V.appendChild(head("Baru"));V.appendChild(hero("plus","Prompt Baru","Mulai buat prompt baru untuk AI."));form(V,"Tulis prompt di sini...","Kirim Prompt",function(t){return api("buat",{body:t}).then(function(x){return "Terkirim ke Admin sebagai tiket #"+x.id})});
var tp=el("div","bx tip");var tx=el("div","");add(tx,el("b","","Tips:"),el("div","sm","Gunakan kata kunci yang jelas agar hasil lebih optimal."));add(tp,ic("bulb"),tx);V.appendChild(tp);var w=byStage("baru");V.appendChild(el("div","sec","Menunggu diperiksa ("+w.length+")"));list(V,w,null,"Tidak ada yang menunggu.")}
else if(v==="admin"){V.appendChild(head("Sudah ke Admin"));V.appendChild(hero("mail","Riwayat Kirim","Daftar prompt yang sudah dikirim ke admin."));list(V,byStage("di_admin"),function(){return "Dikirim"},"Belum ada yang dikirim.")}
else if(v==="grup"){V.appendChild(head("Sudah ke Grup"));V.appendChild(hero("group","Terkirim ke Grup","Daftar solusi yang sudah diteruskan admin ke grup."));list(V,byStage("di_grup"),function(){return "Terkirim"},"Belum ada yang terkirim ke grup.")}
else if(v==="jenis")jenis();
else if(v==="laporan")laporan();
else if(v==="saran"){V.appendChild(head("Saran"));V.appendChild(hero("chat","Kirim Saran","Sampaikan saran atau masukan Anda untuk kami."));form(V,"Tulis saran di sini...","Kirim",function(t){return fetch("/api/kirim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind:"saran",body:t,name:"Pengelola"})}).then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||"Gagal");return "Saran tersimpan. Nomor tiket #"+d.id})})});V.appendChild(el("div","sec","Saran yang masuk"));list(V,byKind("saran"),null,"Belum ada saran.")}
else if(v==="rating")rating();
else if(v==="bantuan"){V.appendChild(head("Bantuan"));V.appendChild(hero("head","Pusat Bantuan","Temukan jawaban dari pertanyaan yang sering muncul."));accordion(V);V.appendChild(el("div","sec","Pertanyaan dari pengguna"));list(V,byKind("bantuan"),null,"Belum ada pertanyaan.")}
else if(v==="keamanan"){V.appendChild(head("Keamanan"));V.appendChild(hero("shield","Keamanan Akun","Jaga akun Anda tetap aman dengan tips berikut."));TIPS.forEach(function(t){var l=el("div","li");add(l,ic("check"),el("span","",t));V.appendChild(l)});var more=el("div","bx",MORE);more.style.display="none";var g=btn("go",function(){more.style.display=more.style.display==="none"?"block":"none"});g.textContent="Pelajari Lebih Lanjut";add(V,g,more);V.appendChild(el("div","sec","Laporan keamanan dari pengguna"));list(V,byKind("keamanan"),null,"Tidak ada laporan keamanan.")}
else if(v==="riwayat"){V.appendChild(head("Riwayat"));V.appendChild(hero("clock","Riwayat","Semua yang sudah diteruskan atau ditandai selesai."));list(V,rows(function(r){return r.stage!=="baru"||r.status==="selesai"}),null,"Riwayat masih kosong.")}
else if(v==="notif"){V.appendChild(head("Notifikasi"));V.appendChild(hero("bell","Notifikasi","Masukan baru yang menunggu diperiksa."));list(V,byStage("baru"),null,"Tidak ada notifikasi baru.")}
else if(v==="profil"){V.appendChild(head("Profil"));V.appendChild(hero("user","Pengelola","Kamu masuk sebagai pengelola Help Center."));[["Halaman pengguna","/"],["Kotak masuk Admin","/admin"]].forEach(function(x){var a=el("a","row");a.href=x[1];var t=el("div","t");t.appendChild(el("b","",x[0]));var c=ic("next");c.setAttribute("class","i c");add(a,ic("web"),t,c);V.appendChild(a)});var o=btn("go",function(){try{localStorage.removeItem("hk")}catch(e){}location.hash="";location.reload()});o.textContent="Keluar";V.appendChild(o)}
else home();
NI.textContent="";var w2=byStage("baru").length;[["beranda","home","Beranda"],["riwayat","clock","Riwayat"],["notif","bell","Notifikasi"],["profil","user","Profil"]].forEach(function(x){var on=view()===x[0]||(x[0]==="beranda"&&["riwayat","notif","profil"].indexOf(view())<0);var b=btn(on?"on":"",function(){go(x[0])});var s=el("span","w");s.appendChild(ic(x[1]));if(x[0]==="notif"&&w2)s.appendChild(el("span","dot",w2>99?"99+":w2));add(b,s,el("span","",x[2]));NI.appendChild(b)})}
function login(err){V.textContent="";NAV.style.display="none";V.appendChild(hero("shield","Masuk Pengelola","Masukkan kunci akses untuk melanjutkan."));var i=el("input","");i.type="password";i.placeholder="Kunci pengelola";i.autocomplete="off";V.appendChild(i);var g=btn("go",function(){KEY=i.value.trim();if(!KEY)return;try{localStorage.setItem("hk",KEY)}catch(e){}g.disabled=true;load()});g.textContent="Masuk";V.appendChild(g);if(err)V.appendChild(el("div","msg er",err));var a=el("a","sm","Ke halaman pengguna");a.href="/";a.style.display="block";a.style.textAlign="center";V.appendChild(a)}
try{KEY=localStorage.getItem("hk")||""}catch(e){}
if(KEY){V.appendChild(el("div","no","Memuat..."));load()}else login("");
})();`;

    // ---------- Halaman pengguna ----------
    const hd = (/** @type {string} */ t) =>
      '<div class="hd"><a class="ib" href="/" aria-label="Kembali">' +
      IC.back +
      "</a><b>" +
      t +
      '</b><a class="ib" href="/" aria-label="Beranda">' +
      IC.house +
      "</a></div>";
    const big = (/** @type {string} */ i, /** @type {string} */ t, /** @type {string} */ d) =>
      '<div class="big">' + IC[i] + '</div><div class="cen"><h2>' + t + "</h2><p>" + d + "</p></div>";
    const FM = {
      laporan: {
        ic: "bars",
        nav: "Laporan",
        t: "Laporkan Masalah",
        d: "Ceritakan apa yang terjadi, di halaman mana, dan kapan.",
        ph: "Tulis masalahnya di sini...",
        b: "Kirim Laporan",
      },
      saran: {
        ic: "chat",
        nav: "Saran",
        t: "Kirim Saran",
        d: "Sampaikan saran atau masukan Anda untuk kami.",
        ph: "Tulis saran di sini...",
        b: "Kirim",
      },
      rating: {
        ic: "star",
        nav: "Rating",
        t: "Beri Rating",
        d: "Nilai pengalamanmu memakai Anderla AI.",
        ph: "Ulasan (boleh dikosongkan)",
        b: "Kirim Rating",
      },
      bantuan: {
        ic: "head",
        nav: "Bantuan",
        t: "Pusat Bantuan",
        d: "Temukan jawaban dari pertanyaan yang sering muncul.",
        ph: "Belum terjawab? Tulis pertanyaanmu...",
        b: "Kirim Pertanyaan",
      },
      keamanan: {
        ic: "shield",
        nav: "Keamanan",
        t: "Keamanan Akun",
        d: "Jaga akun Anda tetap aman dengan tips berikut.",
        ph: "Temukan celah atau penyalahgunaan? Laporkan tertutup di sini...",
        b: "Kirim Laporan",
      },
    };
    const formHtml = (/** @type {string} */ k) => {
      const m = /** @type {any} */ (FM)[k];
      let top = "";
      if (k === "bantuan")
        top = ANS.map(
          (a) =>
            '<details class="acc"><summary><span>' +
            a[0] +
            "</span>" +
            IC.down +
            "</summary><p>" +
            a[1] +
            "</p></details>",
        ).join("");
      if (k === "keamanan")
        top =
          TIPS.map((t) => '<div class="li">' + IC.check + "<span>" + t + "</span></div>").join("") +
          '<details class="acc"><summary><span>Pelajari Lebih Lanjut</span>' +
          IC.down +
          "</summary><p>" +
          MORE +
          "</p></details>";
      const stars =
        k === "rating"
          ? '<div class="stars" id="stars">' +
            [1, 2, 3, 4, 5]
              .map(
                (n) =>
                  '<button type="button" data-v="' +
                  n +
                  '" aria-label="' +
                  n +
                  ' bintang">' +
                  IC.star +
                  "</button>",
              )
              .join("") +
            "</div>"
          : "";
      const body =
        '<div class="wrap">' +
        hd(m.nav) +
        big(m.ic, m.t, m.d) +
        top +
        '<form id="f" autocomplete="off">' +
        stars +
        '<div class="bx"><textarea id="body" maxlength="2000" placeholder="' +
        m.ph +
        '"></textarea><div class="cn" id="cn">0/2000</div>' +
        (k === "rating"
          ? '<input id="name" maxlength="40" placeholder="Nama yang ditampilkan (boleh kosong)"><label class="li"><input type="checkbox" id="pub" style="width:auto"><span class="sm">Boleh tampilkan ulasan saya di halaman depan</span></label>'
          : "") +
        '<input id="contact" maxlength="100" placeholder="WhatsApp atau email untuk balasan (boleh kosong)" style="margin-top:8px"></div>' +
        '<input class="hp" id="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button class="go" id="send" type="submit">' +
        IC.send +
        "<span>" +
        m.b +
        '</span></button><div class="msg" id="msg"></div>' +
        '<p class="sm">Jangan menulis kata sandi, PIN, atau kode OTP. Jenis perangkatmu ikut tercatat agar masalah mudah dilacak.</p></form></div>';
      const js =
        "var KIND=" +
        JSON.stringify(k) +
        ";" +
        `
(function(){var rating=0;function $(i){return document.getElementById(i)}function gv(i){var e=$(i);return e?e.value:""}
var st=document.querySelectorAll("#stars button");function paint(){for(var i=0;i<st.length;i++)st[i].className=i<rating?"on":""}
for(var j=0;j<st.length;j++)st[j].onclick=function(){rating=Number(this.getAttribute("data-v"));paint()};
$("body").oninput=function(){$("cn").textContent=this.value.length+"/2000"};
$("f").onsubmit=function(e){e.preventDefault();var m=$("msg");m.className="msg";var b=$("send");b.disabled=true;
var dev=(navigator.userAgent||"").slice(0,160)+" | "+screen.width+"x"+screen.height;
fetch("/api/kirim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind:KIND,rating:rating,body:gv("body"),contact:gv("contact"),name:gv("name"),pub:!!($("pub")&&$("pub").checked),website:gv("website"),device:dev,page:document.referrer||""})})
.then(function(r){return r.json().then(function(d){b.disabled=false;if(r.ok&&d.ok){m.className="msg ok";m.textContent="Terima kasih! Sudah terkirim. Nomor tiket: #"+d.id;$("f").reset();rating=0;paint();$("cn").textContent="0/2000"}else{m.className="msg er";m.textContent=d.error||"Gagal mengirim."}})})
.catch(function(){b.disabled=false;m.className="msg er";m.textContent="Tidak ada koneksi. Coba lagi."})}})();`;
      return DOC(m.t + " - Help Center Anderla AI", body, js, false);
    };
    const homeHtml = (/** @type {string} */ site) => {
      const tiles =
        [
          ["laporan", "bars", "Laporan", "Ada masalah"],
          ["saran", "chat", "Saran", "Kirim saran"],
          ["rating", "star", "Rating", "Beri rating"],
          ["bantuan", "head", "Bantuan", "Pusat bantuan"],
          ["keamanan", "shield", "Keamanan", "Keamanan akun"],
        ]
          .map(
            (x) =>
              '<a class="tl" href="/' +
              x[0] +
              '">' +
              IC[x[1]] +
              "<b>" +
              x[2] +
              "</b><small>" +
              x[3] +
              "</small></a>",
          )
          .join("") +
        '<a class="tl" id="wa" href="' +
        site +
        '">' +
        IC.home +
        '<b id="wat">Anderla AI</b><small id="was">Kembali</small></a>';
      const body =
        '<div class="wrap"><div class="top">' +
        PLANET +
        '<div class="nm"><b>Anderla AI</b><span>Help Center</span></div><a class="ib" href="/kelola" aria-label="Pengelola">' +
        IC.user +
        "</a></div>" +
        '<div class="hero"><h1>Ada yang bisa<br>dibantu?</h1><p>Sampaikan masalah, saran, atau penilaianmu. Tim Anderla AI membacanya.</p>' +
        ROBOT +
        "</div>" +
        '<div class="mh"><b>' +
        IC.spark +
        'Menu Utama</b><small>Pilih yang kamu perlukan</small></div><div class="g3">' +
        tiles +
        "</div>" +
        '<div class="info">' +
        IC.info +
        '<div id="rs">Setiap masukan mendapat nomor tiket.</div></div></div>';
      const js = `fetch("/api/rating").then(function(r){return r.json()}).then(function(d){if(d&&d.cs&&d.cs.wa){var a=document.getElementById("wa");a.href="https://wa.me/"+d.cs.wa;document.getElementById("wat").textContent="WhatsApp";document.getElementById("was").textContent="Hubungi CS"}
if(d&&d.count)document.getElementById("rs").textContent="Rating pengguna: "+d.avg+" dari 5 ("+d.count+" penilaian)"}).catch(function(){});`;
      return DOC("Help Center Anderla AI", body, js, false);
    };
    const KELOLA_BARU = DOC("Pengelola - Help Center Anderla AI", KL_BODY, KL_JS, true);

    const H_PAGE0 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      if (typeof KELOLA === "string" && html === KELOLA) return H_PAGE0(KELOLA_BARU);
      if (html.indexOf("Support &amp; Help") >= 0) {
        const m = /src="([^"]*)\/img\/logo\.webp"/.exec(html);
        return H_PAGE0(homeHtml(m ? m[1] : "https://www.anderla-ai.my.id"));
      }
      return H_PAGE0(html);
    };
    if (typeof formPage === "function") {
      // @ts-ignore
      formPage = function (/** @type {string} */ k) {
        return formHtml(k);
      };
    }

    // Data tambahan untuk halaman Pengelola (dilindungi kunci yang sama)
    const H_STAFF0 = handleStaff;
    // @ts-ignore
    handleStaff = async function (
      /** @type {any} */ request,
      /** @type {any} */ env,
      /** @type {any} */ url,
      /** @type {boolean} */ boss,
    ) {
      const act = url.pathname.slice("/api/admin/".length);
      if (boss || (act !== "semua" && act !== "buat")) return H_STAFF0(request, env, url, boss);
      const a = await authedWith(request, env, "HELP_ADMIN_KEY", "p");
      if (a === "off")
        return json({ error: "Kunci belum diatur di Secret HELP_ADMIN_KEY (minimal 8 karakter)." }, 503);
      if (a === "limit") return json({ error: "Terlalu banyak percobaan. Tunggu 15 menit." }, 429);
      if (a !== "ok") return json({ error: "Kunci salah." }, 401);
      if (act === "semua" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT " + COLS + ", ts2 FROM fb WHERE status != 'sembunyi' ORDER BY ts DESC LIMIT 300",
        ).all();
        const cnt = await env.DB.prepare(
          "SELECT stage, COUNT(*) AS n FROM fb WHERE status != 'sembunyi' GROUP BY stage",
        ).all();
        const stat = await env.DB.prepare("SELECT ts FROM fb WHERE status != 'sembunyi' AND ts > ?")
          .bind(Date.now() - 731 * 86400000)
          .all();
        return json({
          rows: rows.results || [],
          counts: cnt.results || [],
          stat: stat.results || [],
          ai: !!env.AI,
        });
      }
      if (act === "buat" && request.method === "POST") {
        /** @type {any} */
        let d = {};
        try {
          d = await request.json();
        } catch (e) {}
        const body = clean(d && d.body, 2000);
        if (body.length < 10) return json({ error: "Prompt terlalu pendek." }, 400);
        const c = classify("bantuan", body);
        const now = Date.now();
        const res = await env.DB.prepare(
          "INSERT INTO fb (ts, kind, auto_kind, prio, title, body, name, status, stage, pr_prompt, ts2) VALUES (?,?,?,?,?,?,?,'baru','di_admin',?,?)",
        )
          .bind(now, c.kind, c.kind, c.prio, "Prompt pengelola", body, "Pengelola", body, now)
          .run();
        return json({ ok: true, id: res && res.meta ? res.meta.last_row_id : 0 });
      }
      return json({ error: "Tidak ditemukan." }, 404);
    };
  }
}

// Kotak masuk admin
if (!globalThis.__h128) {
  globalThis.__h128 = 1;
  {
    const svg = (/** @type {string} */ b, /** @type {string} */ cls) =>
      '<svg class="' + (cls || "i") + '" viewBox="0 0 24 24" aria-hidden="true">' + b + "</svg>";
    const P = {
      spark: '<path d="M12 2c1 6 3.500 9 10 10-6.500 1-9 4-10 10-1-6-3.500-9-10-10 6.500-1 9-4 10-10z"/>',
      send: '<path d="M22 2 2 10.500l7.500 3L13 21z"/>',
      group:
        '<circle cx="12" cy="8" r="3.400"/><path d="M5.500 19c0-4 3-6 6.500-6s6.500 2 6.500 6z"/><circle cx="4.500" cy="9.500" r="2.300"/><circle cx="19.500" cy="9.500" r="2.300"/><path d="M1 17c0-3 1.600-4.500 4.500-4.500-1.200 1.200-1.800 2.700-1.800 4.500zM23 17c0-3-1.600-4.500-4.500-4.500 1.200 1.200 1.800 2.700 1.800 4.500z"/>',
      grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
      bars: '<rect x="3" y="12" width="4.500" height="9" rx="1"/><rect x="9.800" y="7" width="4.500" height="14" rx="1"/><rect x="16.500" y="3" width="4.500" height="18" rx="1"/>',
      chat: '<path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 4v2h10V7zm0 4v2h7v-2z" fill-rule="evenodd"/>',
      star: '<path d="m12 2 3 6.500 7 .800-5.200 4.800 1.400 7-6.200-3.500-6.200 3.500 1.400-7L2 9.300l7-.800z"/>',
      head: '<path d="M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h2v-8H5.200a6.800 6.800 0 0 1 13.600 0H16v8h2.200c-.5 1-1.8 1.300-3.200 1.300h-1.500a1.500 1.300 0 1 0 0 1.700H15c3.800 0 6-1.600 6-5v-5a9 9 0 0 0-9-9z"/>',
      shield:
        '<path d="M12 2 3.500 5.500V11c0 5.500 3.600 9.400 8.500 11 4.900-1.600 8.500-5.500 8.500-11V5.500zm0 5a2.500 2.500 0 0 1 2.500 2.500V11h.500v5H9v-5h.500V9.500A2.500 2.500 0 0 1 12 7zm0 1.600c-.6 0-1 .4-1 1V11h2V9.600c0-.6-.4-1-1-1z" fill-rule="evenodd"/>',
      doc: '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 8v2h8v-2zm0 4v2h8v-2zm0-8v2h4V6z" fill-rule="evenodd"/>',
      mail: '<path d="M3 5h18a1 1 0 0 1 1 1v.400l-10 6.300L2 6.400V6a1 1 0 0 1 1-1zM2 8.700l10 6.300 10-6.300V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/>',
      robot:
        '<path d="M11 2h2v3h3a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5h3zM8.500 10a2 2.300 0 1 0 0 4.600 2 2.300 0 0 0 0-4.600zm7 0a2 2.300 0 1 0 0 4.600 2 2.300 0 0 0 0-4.600z" fill-rule="evenodd"/>',
      image:
        '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm4 3.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4.500 18h15l-5-7-4 5-2-2.500z" fill-rule="evenodd"/>',
      code: '<path class="ln" d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
      video: '<path d="M6 4.500 20 12 6 19.500z"/>',
      web: '<path class="ln" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 2.500 4 5.500 4 9s-1 6.500-4 9c-3-2.500-4-5.500-4-9s1-6.500 4-9z"/>',
      home: '<path d="m12 3 10 8.500h-3V21h-5v-6h-4v6H5v-9.500H2z"/>',
      clock: '<path class="ln" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2"/>',
      bell: '<path d="M12 2a6.500 6.500 0 0 0-6.500 6.500c0 6-2.500 8-2.500 8h18s-2.500-2-2.500-8A6.500 6.500 0 0 0 12 2zm-2.500 16a2.500 2.500 0 0 0 5 0z"/>',
      user: '<path class="ln" d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4.500 3.600-6.500 8-6.500s8 2 8 6.500"/>',
      back: '<path class="ln" d="M20 12H4M10 6l-6 6 6 6"/>',
      house: '<path class="ln" d="m3 11 9-7.500 9 7.500M5.500 9.500V20h13V9.500M10 20v-5h4v5"/>',
      bulb: '<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2zM9 18.500h6V20a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/>',
      info: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.300 8h2.600v7h-2.600zM12 5.800a1.600 1.600 0 1 1 0 3.200 1.600 1.600 0 0 1 0-3.200z" fill-rule="evenodd"/>',
      check:
        '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.500 14.500-4-4 1.600-1.600 2.400 2.400 5.400-5.400 1.600 1.600z" fill-rule="evenodd"/>',
      down: '<path class="ln" d="m6 9 6 6 6-6"/>',
      next: '<path class="ln" d="m9 5 7 7-7 7"/>',
      plus: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.200 5h2.400v3.800H17v2.400h-3.800V17h-2.400v-3.800H7v-2.400h3.800z" fill-rule="evenodd"/>',
    };
    /** @type {any} */
    const IC = {};
    for (const k of Object.keys(P)) IC[k] = svg(/** @type {any} */ (P)[k], "i");

    const PLANET =
      '<svg class="planet" viewBox="0 0 80 64" aria-hidden="true"><defs><radialGradient id="pg1" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#d9d4ff"/><stop offset=".45" stop-color="#7b6cf0"/><stop offset="1" stop-color="#1a1450"/></radialGradient><linearGradient id="pg2" x1="0" x2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#e4e0ff"/></linearGradient></defs><ellipse cx="40" cy="32" rx="37" ry="11" transform="rotate(-24 40 32)" fill="none" stroke="url(#pg2)" stroke-width="3" opacity=".55"/><circle cx="40" cy="32" r="21" fill="url(#pg1)"/><path d="M5 47c6 6 30 1 50-9s26-20 20-23" fill="none" stroke="url(#pg2)" stroke-width="3.500" stroke-linecap="round"/></svg>';

    const ROBOT =
      '<svg class="bot" viewBox="0 0 160 170" aria-hidden="true"><defs><linearGradient id="rb1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f2ff"/><stop offset=".55" stop-color="#9c93d8"/><stop offset="1" stop-color="#2d2670"/></linearGradient><radialGradient id="rb2" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2b2560"/><stop offset="1" stop-color="#05040f"/></radialGradient></defs>' +
      '<path d="M52 170c0-36 16-54 45-54s46 18 48 54z" fill="url(#rb1)"/><path d="M76 130h42l-6 26H82z" fill="#1a1546"/><circle cx="97" cy="143" r="6" fill="#4aa3ff"/>' +
      '<path d="M62 134c-18 2-30-6-34-22l13-5c4 10 11 14 23 13z" fill="url(#rb1)"/><g fill="url(#rb1)" stroke="#2d2670" stroke-width="1.500"><rect x="24" y="88" width="24" height="25" rx="10"/><rect x="26" y="62" width="10" height="34" rx="5" transform="rotate(-8 31 80)"/></g>' +
      '<rect x="50" y="34" width="100" height="84" rx="40" fill="url(#rb1)"/><rect x="61" y="49" width="76" height="54" rx="26" fill="url(#rb2)"/><ellipse cx="85" cy="75" rx="7" ry="10" fill="#dff1ff"/><ellipse cx="114" cy="75" rx="7" ry="10" fill="#dff1ff"/><ellipse cx="85" cy="75" rx="12" ry="15" fill="#4aa3ff" opacity=".22"/><ellipse cx="114" cy="75" rx="12" ry="15" fill="#4aa3ff" opacity=".22"/>' +
      '<rect x="42" y="62" width="12" height="30" rx="6" fill="#8b7bff"/><rect x="146" y="62" width="12" height="30" rx="6" fill="#8b7bff"/><path d="M100 34V20" stroke="#cfc8ff" stroke-width="4"/><circle cx="100" cy="17" r="6" fill="#4aa3ff"/></svg>';

    const CSS = `
:root{--bg:#06051a;--card:rgba(24,19,62,.82);--line:rgba(150,135,255,.30);--tx:#f1efff;--mu:#aaa6d2;--ac:#8b7bff;--ac2:#4aa3ff}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;width:100%;overflow-x:hidden;touch-action:pan-x pan-y}
body{color:var(--tx);font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;min-height:100vh;background-color:var(--bg);background-image:radial-gradient(1px 1px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 78% 9%,#fff7,transparent),radial-gradient(1.5px 1.5px at 62% 42%,#fff5,transparent),radial-gradient(1px 1px at 28% 66%,#fff5,transparent),radial-gradient(1px 1px at 91% 72%,#fff6,transparent),radial-gradient(560px 260px at 95% 4%,#3b2a9a88,transparent 70%),radial-gradient(520px 320px at -15% 35%,#14336e66,transparent 70%)}
.wrap{max-width:520px;margin:0 auto;padding:14px 14px 130px;position:relative;z-index:1}
.arc{position:fixed;left:-40%;right:-40%;bottom:-340px;height:420px;border-radius:50%;background:radial-gradient(ellipse at 50% 0,#2b2383 0,#0b0930 40%,var(--bg) 70%);box-shadow:0 -2px 0 #b9b2ffaa,0 -14px 40px #6f62ff66;pointer-events:none;z-index:0}
svg.i{width:1em;height:1em;fill:currentColor;display:block}
svg .ln{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;cursor:pointer}
.top{display:flex;align-items:center;gap:10px;padding:4px 2px 16px}
.planet{width:74px;height:60px;flex:none}
.nm{flex:1;line-height:1.15}.nm b{display:block;font-size:25px}.nm span{font-size:19px;color:#d8d4ff}
.ib{background:none;border:0;padding:8px;font-size:27px;position:relative;display:flex}
.dot{position:absolute;top:2px;right:1px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ff5d73;color:#fff;font:700 11px/18px system-ui;text-align:center}
.hero{position:relative;overflow:hidden;border-radius:26px;border:1px solid var(--line);background:linear-gradient(135deg,#1c1650,#0c0a2c 60%,#171251);padding:22px 18px;min-height:190px;box-shadow:0 0 34px #6f62ff33}
.hero h1{margin:0 0 12px;font-size:24px;line-height:1.18;max-width:62%}.hero p{margin:0;max-width:60%;color:#d6d2f7;font-size:14.5px}
.bot{position:absolute;right:-6px;bottom:-4px;width:44%;max-width:190px}
.mh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:20px 2px 12px}.mh b{display:flex;align-items:center;gap:8px;font-size:19px}.mh small{color:var(--mu);font-size:12.5px}
.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.tl{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:3px;min-height:112px;padding:12px 6px;border-radius:19px;border:1px solid var(--line);background:linear-gradient(160deg,#211a5acc,#0d0b2ecc);box-shadow:inset 0 1px 0 #ffffff14;position:relative}
.tl:active,.tl.on{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac),0 8px 24px #8b7bff55}
.tl>svg{font-size:34px;margin-bottom:6px;color:#e6e2ff;filter:drop-shadow(0 0 8px #8b7bff99)}
.tl b{font-size:14px;line-height:1.2}.tl small{color:var(--mu);font-size:12px}
.g2 .tl{min-height:104px}
.ct{position:absolute;top:7px;right:8px;font-size:11px;padding:1px 7px;border-radius:9px;background:#8b7bff33;border:1px solid var(--line)}
.info{display:flex;align-items:center;gap:14px;margin-top:16px;padding:16px;border-radius:20px;border:1px solid var(--line);background:var(--card);font-size:14px}.info>svg{font-size:36px;flex:none;color:#d9d4ff}
.nav{position:fixed;left:0;right:0;bottom:0;z-index:5;background:#0b0926f2;border-top:1px solid var(--line);border-radius:22px 22px 0 0;backdrop-filter:blur(10px)}
.nav div{max-width:520px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);padding:8px 6px 10px}
.nav button{background:none;border:0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12.5px;color:var(--mu);position:relative}
.nav button span.w{position:relative;font-size:25px}.nav button.on{color:#fff;font-weight:700}.nav button.on:after{content:"";width:34px;height:3px;border-radius:2px;background:linear-gradient(90deg,var(--ac),var(--ac2))}
.nav .dot{top:-4px;right:-10px}
.hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}.hd b{flex:1;font-size:18px}.hd .ib{font-size:25px}
.big{position:relative;width:122px;height:122px;margin:10px auto 16px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#3a2fa0,#141047 70%);border:1px solid var(--line);box-shadow:0 0 44px #8b7bff66}
.big:before{content:"";position:absolute;width:172px;height:46px;border:1px solid #b9b2ff88;border-radius:50%;transform:rotate(-20deg)}
.big>svg{font-size:60px;position:relative;color:#f4f2ff;filter:drop-shadow(0 2px 10px #4aa3ffaa)}
.cen{text-align:center;margin-bottom:18px}.cen h2{margin:0 0 6px;font-size:21px}.cen p{margin:0 auto;max-width:300px;color:#d0ccf2}
.bx{border:1px solid var(--line);background:var(--card);border-radius:20px;padding:15px;margin:12px 0}
textarea,input{width:100%;background:#090724;border:1px solid var(--line);color:var(--tx);border-radius:16px;padding:14px;font:inherit;outline:0}textarea{min-height:140px;resize:vertical}textarea:focus,input:focus{border-color:var(--ac)}
.cn{text-align:right;color:var(--mu);font-size:12.5px;margin-top:4px}
.go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:13px 0;padding:14px;border-radius:17px;border:0;background:linear-gradient(90deg,#c9c1ff,#9fd0ff);color:#0b0830;font-weight:800;font-size:16px;box-shadow:0 6px 24px #8b7bff55}.go[disabled]{opacity:.5}
.tip{display:flex;gap:13px;align-items:flex-start}.tip>svg{font-size:32px;flex:none;color:#d9d4ff}
.row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:13px 14px;margin:10px 0}
.row>svg{font-size:25px;flex:none}.row .t{flex:1;min-width:0}.row .t b{display:block}.row .t small{display:block;color:var(--mu);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.row .c{font-size:19px;flex:none;transition:transform .15s}.row.on .c{transform:rotate(90deg)}
.det{border:1px solid var(--line);border-radius:18px;background:#0b0928;padding:13px;margin:-4px 0 12px;overflow-wrap:anywhere}
.det .pre{white-space:pre-wrap;margin:0 0 8px}.det small{color:var(--mu);display:block;margin-bottom:6px}.det textarea{min-height:150px;font-size:13.5px}
.bts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.sb{border:1px solid var(--line);background:#1b1650;border-radius:12px;padding:9px 13px;font-size:13.5px}.sb.pr{background:linear-gradient(90deg,var(--ac),var(--ac2));color:#06051a;font-weight:800;border:0}
.sec{margin:22px 2px 4px;font-weight:700;color:#d8d4ff}.no{color:var(--mu);text-align:center;padding:16px 0}
.num{display:flex;align-items:flex-end;justify-content:space-between;gap:8px}.num b{font-size:32px}.up{color:#4ee3a0;font-weight:700}.dn{color:#ff8a9a;font-weight:700}
.ch{width:100%;height:auto;display:block;margin-top:8px}
.seg{display:flex;gap:10px}.seg button{flex:1;padding:11px;border-radius:15px;border:1px solid var(--line);background:var(--card)}.seg button.on{background:linear-gradient(90deg,#c9c1ff,#9fd0ff);color:#0b0830;font-weight:800}
.stars{display:flex;justify-content:center;gap:9px;font-size:41px;margin:8px 0 14px}.stars button,.stars span{background:none;border:0;padding:0;color:#3d3780;display:flex}.stars .on{color:#ffd45c;filter:drop-shadow(0 0 7px #ffd45c88)}
.acc{border:1px solid var(--line);background:var(--card);border-radius:17px;margin:11px 0;padding:0 15px}.acc summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 0;font-weight:700;cursor:pointer}.acc summary::-webkit-details-marker{display:none}.acc summary svg{font-size:20px}.acc[open] summary svg{transform:rotate(180deg)}.acc p{margin:0 0 14px;color:#d0ccf2;font-size:14px}
.li{display:flex;align-items:center;gap:13px;margin:14px 6px}.li>svg{font-size:25px;flex:none;color:#d9d4ff}
.msg{display:none;margin:8px 0;padding:12px;border-radius:14px;text-align:center}.msg.ok{display:block;background:#0c2a1f;border:1px solid #1d6b4b}.msg.er{display:block;background:#2c1020;border:1px solid #7a2a45}
.hp{position:absolute;left:-9999px;opacity:0}.sm{font-size:12.5px;color:var(--mu)}
.av{width:46px;height:46px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#3a2fa0,#141047);border:1px solid var(--line);font-size:26px}
.row .t b.two{white-space:normal;line-height:1.25}
.bd{display:inline-block;margin:4px 0 2px;padding:1px 9px;border-radius:9px;font-size:11.5px;font-weight:700}.bd.w{background:#3d3008;color:#ffd45c}.bd.p{background:#10304f;color:#8fd0ff}.bd.s{background:#0c3324;color:#6ee7ae}.bd.m{background:#241f55;color:#cfc8ff}
.row .nn{font-weight:800;font-size:16px}
.tot{text-align:center;color:#d0ccf2;margin:14px 0}
.donut{display:flex;align-items:center;gap:16px}.donut svg{width:112px;height:112px;flex:none}.lg{flex:1;font-size:13.5px}.lg div{display:flex;align-items:center;gap:8px;margin:6px 0}.lg i{width:10px;height:10px;border-radius:50%;flex:none}.lg b{margin-left:auto}
.avg{text-align:center}.avg>b{font-size:40px}.avg>span{font-size:18px;color:var(--mu)}
.stars.sm2{font-size:24px;gap:4px;margin:2px 0}
.br{display:flex;align-items:center;gap:10px;margin:7px 0;font-size:13px}.br em{font-style:normal;width:28px;color:#ffd45c}.br div{flex:1;height:9px;border-radius:5px;background:#221d55;overflow:hidden}.br div u{display:block;height:100%;background:linear-gradient(90deg,#c9c1ff,#9fd0ff)}.br b{width:40px;text-align:right}
.sh{display:flex;justify-content:space-between;align-items:center;margin:18px 2px 4px}.sh button{background:none;border:0;color:var(--mu);font-size:13px}
.kp2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.kp2 div{border:1px solid var(--line);background:var(--card);border-radius:18px;padding:15px;text-align:center}.kp2 b{display:block;font-size:30px}
.pf{text-align:center;margin:6px 0 18px}.pf h2{margin:4px 0 0}.pf p{margin:0;color:#d0ccf2}.pill{display:inline-block;margin-top:10px;padding:7px 22px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-weight:700}
.go.alt{background:var(--card);color:var(--tx);border:1px solid var(--line);box-shadow:none}
.sheet{position:fixed;left:0;right:0;top:0;bottom:0;z-index:20;background:#000a;display:flex;align-items:flex-end}.sheet>div{width:100%;max-width:520px;margin:0 auto;max-height:82vh;overflow-y:auto;background:#0d0a2e;border:1px solid var(--line);border-radius:24px 24px 0 0;padding:16px}
.row[disabled]{opacity:.4}

.big>svg.cr{position:absolute;top:6px;right:16px;font-size:28px;color:#ffd75e}
`;
    const DOC = (
      /** @type {string} */ title,
      /** @type {string} */ body,
      /** @type {string} */ script,
      /** @type {boolean} */ priv,
    ) =>
      '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>' +
      title +
      '</title><meta name="theme-color" content="#06051a">' +
      (priv
        ? '<meta name="robots" content="noindex,nofollow">'
        : '<meta name="description" content="Pusat Bantuan Anderla AI: laporkan masalah, beri saran, dan beri rating.">') +
      "<style>" +
      CSS +
      "</style></head><body>" +
      body +
      '<div class="arc"></div><script>' +
      script +
      "</script></body></html>";

    const ANS = [
      [
        "Cara menggunakan menu",
        "Masuk dari pengelola: baca masukan, buat solusi, lalu kirim ke grup. Sudah ke grup: riwayat kiriman. Laporan: statistik masukan. Rating: nilai dari pengguna.",
      ],
      [
        "Mengatasi error",
        "Muat ulang halaman. Kalau masih gagal, keluar lalu masuk lagi. Cek juga apakah Deploy terakhir di Cloudflare berhasil, lalu kirim tangkapan layar ke Tim IT.",
      ],
      [
        "Tips keamanan akun",
        "Jangan bagikan kunci admin, kata sandi, atau kode OTP. Keluar dari akun kalau memakai HP orang lain.",
      ],
      [
        "FAQ Umum",
        "Masukan pengguna diperiksa pengelola dulu, baru sampai ke admin. Kirim ke grup dibuka lewat WhatsApp, jadi tombol kirim di WhatsApp tetap kamu tekan sendiri.",
      ],
    ];
    const ADMIN_BODY =
      '<div class="wrap" id="v"></div><div class="nav" id="nv" style="display:none"><div id="nvi"></div></div>';
    const ADMIN_JS =
      "var IC=" +
      JSON.stringify(IC) +
      ",PLANET=" +
      JSON.stringify(PLANET) +
      ",ROBOT=" +
      JSON.stringify(ROBOT) +
      ",ANS=" +
      JSON.stringify(ANS) +
      ";" +
      `
(function(){
var V=document.getElementById("v"),NAV=document.getElementById("nv"),NI=document.getElementById("nvi");
var KEY="",D=null,NL=String.fromCharCode(10),RANGE=7,Q="",SOL={},BUSY=0;
var KL={laporan:"Laporan masalah",saran:"Saran",rating:"Rating",bantuan:"Pertanyaan",keamanan:"Keamanan"};
var GR=[["TIM IT ANDERLA","Perbaikan bug dan fitur",1],["TIM SECURITY ANDERLA","Masalah keamanan",1],["CONTUMER SERVICE","Jawaban untuk pengguna",1],["ANDERLA MEMBER/TIM","Anggota dan tim",0],["General","Obrolan umum komunitas",0],["Pengumuman","Info untuk semua anggota",0]];
var JEN=[["tanya","chat","Pertanyaan"],["saran","doc","Saran"],["lapor","bars","Laporan"],["fitur","spark","Permintaan Fitur"],["teknis","code","Masalah Teknis"],["lain","grid","Lainnya"]];
IC.kirim='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h7l2 2h9v5h-2V9H4v9h8v2H2zM6 13h7v2H6z"/><path d="M18 12l4.500 5H20v5h-4v-5h-2.500z"/></svg>';
IC.crown='<svg class="i cr" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l4.500 4L12 4l4.500 7L21 7l-2 12H5z"/></svg>';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ic(n){var s=document.createElement("span");s.innerHTML=IC[n];return s.firstChild}
function add(p){for(var i=1;i<arguments.length;i++){if(arguments[i])p.appendChild(arguments[i])}return p}
function btn(c,fn){var b=el("button",c);b.type="button";b.onclick=fn;return b}
function p2(n){return n<10?"0"+n:""+n}
function wkt(t){var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+"/"+d.getUTCFullYear()+", "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}
function api(a,body){var o={headers:{authorization:"Bearer "+KEY,"content-type":"application/json"}};if(body){o.method="POST";o.body=JSON.stringify(body)}return fetch("/api/boss/"+a,o).then(function(r){return r.json().then(function(d){if(!r.ok){var e=new Error(d.error||"Gagal");e.s=r.status;throw e}return d})})}
function load(){return api("semua").then(function(d){D=d;draw()}).catch(function(e){if(e.s){try{localStorage.removeItem("hkb")}catch(x){}KEY="";D=null}login(e.message)})}
function rows(f){return D.rows.filter(f)}
function masuk(){return rows(function(r){return r.stage==="di_admin"&&r.status!=="selesai"})}
function grup(){return rows(function(r){return r.stage==="di_grup"})}
function kat(k,t){t=(t||"").toLowerCase();function h(a){for(var i=0;i<a.length;i++){if(t.indexOf(a[i])>=0)return true}return false}
if(k==="bantuan")return "tanya";if(k==="saran")return h(["tambah","fitur","buatkan","bikin"])?"fitur":"saran";if(k==="laporan")return h(["error","crash","lambat","blank","macet","gagal","tidak bisa","gak bisa","bug"])?"teknis":"lapor";return "lain"}
function katr(r){return kat(r.auto_kind,(r.title||"")+" "+(r.body||""))}
function judul(r){var t=r.title&&r.title!=="Prompt pengelola"?r.title:(r.body||KL[r.auto_kind]||"Masukan");return t.length>48?t.slice(0,48)+"...":t}
function badge(r){if(r.status==="selesai")return el("span","bd s","Selesai");if(r.stage==="di_grup")return el("span","bd s","Terkirim");if(r.stage==="baru")return el("span","bd m","Di pengelola");return r.sol_prompt?el("span","bd p","Diproses"):el("span","bd w","Menunggu")}
function view(){return (location.hash||"#beranda").slice(1)}
function go(h){if(view()===h)draw();else location.hash=h}
window.onhashchange=function(){tutup();if(D){draw();window.scrollTo(0,0)}};
function chev(){var c=ic("next");c.setAttribute("class","i c");return c}
function head(t){var h=el("div","hd");var a=btn("ib",function(){if(history.length>1)history.back();else go("beranda")});a.appendChild(ic("back"));a.setAttribute("aria-label","Kembali");var b=btn("ib",function(){go("beranda")});b.appendChild(ic("house"));b.setAttribute("aria-label","Beranda");return add(h,a,el("b","",t),b)}
function hero(icon,t,d){var w=el("div","");var g=el("div","big");g.appendChild(ic(icon));var c=el("div","cen");add(c,el("h2","",t),el("p","",d));return add(w,g,c)}
function goBtn(icon,t,fn,cls){var b=btn("go"+(cls?" "+cls:""),fn);add(b,ic(icon),el("span","",t));return b}
function item(r){var b=btn("row",function(){go("t"+r.id)});var av=el("div","av");av.appendChild(ic("user"));var t=el("div","t");add(t,el("b","two",judul(r)),badge(r),el("small","",wkt(r.ts2||r.ts)+(r.grp?" - "+r.grp:"")));return add(b,av,t,chev())}
function list(arr,kosong){if(!arr.length){V.appendChild(el("div","no",kosong));return}arr.forEach(function(r){V.appendChild(item(r))})}
function copy(t,ok,no){try{navigator.clipboard.writeText(t).then(ok||function(){},no||function(){})}catch(e){if(no)no()}}
function tutup(){var s=document.getElementById("sh");if(s)s.remove()}
function teruskan(r,teks){tutup();var o=el("div","sheet");o.id="sh";var w=el("div","");o.onclick=function(e){if(e.target===o)tutup()};
w.appendChild(el("b","","Kirim ke grup mana?"));w.appendChild(el("div","sm","WhatsApp akan terbuka. Pilih grup yang sama di daftar, lalu tekan kirim. Teksnya juga disalin."));
var saran=r.auto_kind==="keamanan"?1:(r.auto_kind==="bantuan"||r.auto_kind==="rating"?2:0);
GR.forEach(function(g,i){var b=btn("row",function(){var msg=teks.split("[UNTUK TIM IT ANDERLA AI]").join("[UNTUK "+g[0].toUpperCase()+"]");copy(msg);window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener");tutup();api("teruskan",{id:r.id,sol_prompt:teks,grup:g[0]}).then(load).catch(function(e){alert(e.message)})});
var av=el("div","av");av.appendChild(ic(i===1?"shield":(i===2?"head":(i===0?"code":"group"))));var t=el("div","t");add(t,el("b","",g[0]),el("small","",g[1]));add(b,av,t);
if(i===saran)b.appendChild(el("span","bd p","Disarankan"));
if(r.auto_kind==="keamanan"&&!g[2]){b.disabled=true;t.lastChild.textContent="Laporan keamanan hanya untuk tim"}w.appendChild(b)});
w.appendChild(goBtn("back","Batal",tutup,"alt"));o.appendChild(w);document.body.appendChild(o)}
function tiket(id){var r=rows(function(x){return x.id===id})[0];V.appendChild(head("Detail Masukan"));if(!r){V.appendChild(el("div","no","Tiket tidak ditemukan."));return}
var bx=el("div","bx");add(bx,badge(r),el("div","sm","#"+r.id+" - "+(KL[r.auto_kind]||r.auto_kind)+" - prioritas "+r.prio+" - "+wkt(r.ts)));if(r.rating)bx.appendChild(el("div","","Nilai: "+r.rating+"/5"));var h=el("b","",judul(r));bx.appendChild(h);var p=el("p","",r.body||"(tanpa isi)");p.style.whiteSpace="pre-wrap";p.style.overflowWrap="anywhere";bx.appendChild(p);
var m=[r.name?"Nama: "+r.name:"",r.contact?"Kontak: "+r.contact:""].filter(Boolean).join(" - ");if(m)bx.appendChild(el("div","sm",m));V.appendChild(bx);
if(r.stage==="baru"){V.appendChild(el("div","no","Masih diperiksa pengelola. Belum bisa diteruskan."));return}
V.appendChild(el("div","sec","Prompt dari pengelola"));var a=el("textarea","");a.readOnly=true;a.value=r.pr_prompt||"";V.appendChild(a);
V.appendChild(el("div","sec","Solusi untuk tim"));var s=el("textarea","");s.value=SOL[r.id]!=null?SOL[r.id]:(r.sol_prompt||"");s.placeholder="Tekan Buat Solusi, atau tulis sendiri";s.oninput=function(){SOL[r.id]=s.value};V.appendChild(s);
V.appendChild(goBtn("spark","Buat Solusi",function(){var self=this;self.disabled=true;api("solusi",{id:r.id}).then(function(x){SOL[r.id]=x.sol_prompt;r.sol_prompt=x.sol_prompt;draw()}).catch(function(e){self.disabled=false;alert(e.message)})},"alt"));
V.appendChild(goBtn("send",r.stage==="di_grup"?"Kirim Lagi ke Grup":"Kirim ke Grup",function(){var t=s.value.trim();if(t.length<10){alert("Buat atau tulis solusinya dulu");return}teruskan(r,t)}));
var bs=el("div","bts");function sb(t,fn){var b=btn("sb",fn);b.textContent=t;bs.appendChild(b)}
sb("Salin",function(){var self=this;copy(s.value,function(){self.textContent="Tersalin"},function(){s.focus();s.select();self.textContent="Salin manual"})});
if(r.stage==="di_grup")sb("Batal terkirim",function(){api("batal",{id:r.id}).then(load)});
if(r.stage==="di_admin")sb("Kembalikan ke pengelola",function(){if(confirm("Kembalikan tiket ini ke pengelola?"))api("balik",{id:r.id}).then(function(){go("masuk");load()})});
sb(r.status==="selesai"?"Aktifkan lagi":"Tandai selesai",function(){api("selesai",{id:r.id,aktif:r.status==="selesai"}).then(load)});V.appendChild(bs)}
function home(){
var t=el("div","top");var p=el("div","");p.innerHTML=PLANET;var n=el("div","nm");add(n,el("b","","Anderla AI"),el("span","","Help Center"));var bl=btn("ib",function(){go("notif")});bl.appendChild(ic("bell"));var w=masuk().length;if(w)bl.appendChild(el("span","dot",w>99?"99+":w));add(t,p.firstChild,n,bl);V.appendChild(t);
var h=el("div","hero");add(h,el("h1","","Admin - Terima dan Teruskan ke Tim IT"),el("p","","Kelola setiap masukan dengan bijak dan cepat."));var r=el("div","");r.innerHTML=ROBOT;h.appendChild(r.firstChild);V.appendChild(h);
var mh=el("div","mh");var mb=el("b","");add(mb,document.createTextNode("Menu Utama"),ic("next"));mh.appendChild(mb);V.appendChild(mh);
var g=el("div","g3");[["masuk","group","Masuk dari pengelola"],["grup","group","Sudah ke grup"],["jenis","doc","Semua jenis"],["laporan","bars","Laporan"],["rating","star","Rating"],["bantuan","head","Bantuan"],["keamanan","shield","Keamanan"]].forEach(function(x){var b=btn("tl",function(){go(x[0])});add(b,ic(x[1]),el("b","",x[2]));if(x[0]==="masuk"&&w)b.appendChild(el("span","ct",w));g.appendChild(b)});V.appendChild(g);
var day=Math.floor((Date.now()+8*3600000)/86400000),hari=D.stat.filter(function(x){return Math.floor((x.ts+8*3600000)/86400000)===day}).length;
var i=el("div","info");var s=el("div","");add(s,el("div","","Total Masukan Hari Ini"),el("b","",hari+" masukan"));add(i,ic("info"),s);V.appendChild(i)}
function periode(){var day=86400000,span=RANGE*day,now=Date.now(),nb=RANGE===7?7:(RANGE===30?10:12),vals=[],i,cur=[],prev=0;for(i=0;i<nb;i++)vals.push(0);
D.stat.forEach(function(x){var a=now-x.ts;if(a<span){cur.push(x);var k=nb-1-Math.floor(a/(span/nb));if(k>=0&&k<nb)vals[k]++}else if(a<2*span)prev++});
return {cur:cur,vals:vals,prev:prev,pct:prev?Math.round((cur.length-prev)/prev*100):null}}
function chart(vals){var W=300,H=110,m=Math.max.apply(null,vals.concat([1])),pts=vals.map(function(v,i){return [8+i*(W-16)/(vals.length-1),H-12-v/m*(H-28)]});
var s='<svg class="ch" viewBox="0 0 '+W+' '+H+'">';pts.forEach(function(p){s+='<path d="M'+p[0]+' '+p[1]+'V'+(H-6)+'" stroke="#8b7bff44" stroke-width="1"/>'});
s+='<polyline fill="none" stroke="#cfc8ff" stroke-width="2" points="'+pts.map(function(p){return p[0]+","+p[1]}).join(" ")+'"/>';pts.forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.500" fill="#fff" stroke="#8b7bff" stroke-width="2"/>'});return s+"</svg>"}
function seg(){var sg=el("div","seg");[[7,"7 Hari"],[30,"30 Hari"],[365,"1 Tahun"]].forEach(function(o){var b=btn(RANGE===o[0]?"on":"",function(){RANGE=o[0];draw()});b.textContent=o[1];sg.appendChild(b)});return sg}
function pct(p){return p===null?null:el("span",p<0?"dn":"up",(p>0?"+":"")+p+"%")}
function golong(cur){var a=[["Pertanyaan","#c9c1ff",0],["Saran & fitur","#9fd0ff",0],["Laporan & teknis","#8b7bff",0],["Lainnya","#5b539f",0]];var peta={tanya:0,saran:1,fitur:1,lapor:2,teknis:2,lain:3};cur.forEach(function(x){a[peta[kat(x.k,x.t)]][2]++});return a}
function laporan(){V.appendChild(head("Laporan"));V.appendChild(hero("bars","Laporan & Statistik","Analisis data masukan pengguna."));V.appendChild(seg());var q=periode();
var bx=btn("bx",function(){go("rinci")});bx.style.display="block";bx.style.width="100%";bx.style.textAlign="left";bx.appendChild(el("b","","Total Masukan"));var n=el("div","num");add(n,el("b","",q.cur.length),pct(q.pct));bx.appendChild(n);var ch=el("div","");ch.innerHTML=chart(q.vals);bx.appendChild(ch);bx.appendChild(el("div","sm","Ketuk untuk detail"));V.appendChild(bx);
var d=el("div","bx");d.appendChild(el("b","","Jenis Masukan"));var w=el("div","donut"),a=golong(q.cur),tot=q.cur.length||1,off=25,s='<svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.915" fill="none" stroke="#221d55" stroke-width="7"/>';
a.forEach(function(x){var v=x[2]*100/tot;if(v)s+='<circle cx="21" cy="21" r="15.915" fill="none" stroke="'+x[1]+'" stroke-width="7" stroke-dasharray="'+v+' '+(100-v)+'" stroke-dashoffset="'+off+'"/>';off-=v});
var sv=el("div","");sv.innerHTML=s+"</svg>";var lg=el("div","lg");a.forEach(function(x){var r=el("div","");var i=el("i","");i.style.background=x[1];add(r,i,el("span","",x[0]),el("b","",Math.round(x[2]*100/tot)+"%"));lg.appendChild(r)});add(w,sv.firstChild,lg);d.appendChild(w);V.appendChild(d)}
function rinci(){V.appendChild(head("Detail Laporan"));V.appendChild(hero("bars","Detail Laporan","Statistik lengkap masukan pengguna."));V.appendChild(seg());var q=periode();
var k=el("div","kp2");k.style.marginTop="12px";var a=el("div","");add(a,el("b","",q.cur.length),el("span","","Total"));var b=el("div","");add(b,el("b",q.pct<0?"dn":"up",q.pct===null?"-":(q.pct>0?"+":"")+q.pct+"%"),el("span","","Dari periode lalu"));add(k,a,b);V.appendChild(k);
var c=el("div","bx");c.innerHTML=chart(q.vals);V.appendChild(c);V.appendChild(el("div","sec","Rincian"));var tot=q.cur.length||1;
golong(q.cur).forEach(function(x){var r=el("div","row");var t=el("div","t");t.appendChild(el("b","",x[0]));add(r,ic("info"),t,el("span","nn",x[2]+" ("+Math.round(x[2]*100/tot)+"%)"));V.appendChild(r)})}
function bintang(n,cls){var st=el("div","stars"+(cls?" "+cls:""));for(var i=1;i<=5;i++){var x=el("span",i<=Math.round(n)?"on":"");x.appendChild(ic("star"));st.appendChild(x)}return st}
function ulasan(r){var b=btn("row",function(){go("t"+r.id)});var av=el("div","av");av.appendChild(ic("user"));var t=el("div","t");add(t,el("b","",r.name||"Pengguna"),bintang(r.rating,"sm2"),el("small","",(r.body||"(tanpa ulasan)")),el("small","",wkt(r.ts)));t.children[1].style.justifyContent="flex-start";t.children[1].style.fontSize="15px";return add(b,av,t)}
function rating(semua){V.appendChild(head("Rating"));var a=rows(function(r){return r.auto_kind==="rating"&&r.rating});
if(!semua){V.appendChild(hero("star","Penilaian Pengguna","Rating dan ulasan dari pengguna Anderla AI."));var s=0,n=[0,0,0,0,0,0];a.forEach(function(r){s+=r.rating;n[r.rating]++});var av=a.length?(s/a.length).toFixed(1):"0";
var bx=el("div","bx");var h=el("div","avg");add(h,el("b","",av),el("span",""," / 5"),bintang(Number(av),"sm2"),el("div","sm","Dari "+a.length+" penilaian"));bx.appendChild(h);
for(var i=5;i>=1;i--){var p=a.length?Math.round(n[i]*100/a.length):0;var br=el("div","br");var d=el("div","");var u=el("u","");u.style.width=p+"%";d.appendChild(u);add(br,el("em","",i+" "+String.fromCharCode(9733)),d,el("b","",p+"%"));bx.appendChild(br)}V.appendChild(bx)}
var sh=el("div","sh");sh.appendChild(el("b","",semua?"Semua Ulasan":"Ulasan Terbaru"));if(!semua&&a.length>3){var l=btn("",function(){go("ulasan")});l.textContent="Lihat Semua";sh.appendChild(l)}V.appendChild(sh);
if(!a.length)V.appendChild(el("div","no","Belum ada ulasan."));(semua?a:a.slice(0,3)).forEach(function(r){V.appendChild(ulasan(r))})}
function bantuan(){V.appendChild(head("Bantuan"));V.appendChild(hero("head","Pusat Bantuan","Temukan jawaban dari pertanyaan yang sering muncul."));
var i=el("input","");i.placeholder="Cari bantuan...";i.value=Q;V.appendChild(i);var box=el("div","");V.appendChild(box);
function isi(){box.textContent="";var ada=0;ANS.forEach(function(a){if(Q&&(a[0]+" "+a[1]).toLowerCase().indexOf(Q.toLowerCase())<0)return;ada++;var d=el("details","acc");var s=el("summary","");add(s,el("span","",a[0]),ic("down"));add(d,s,el("p","",a[1]));box.appendChild(d)});if(!ada)box.appendChild(el("div","no","Tidak ada yang cocok."))}
i.oninput=function(){Q=i.value;isi()};isi();
var h=el("div","bx");h.style.textAlign="center";add(h,el("div","","Butuh bantuan lebih lanjut?"),el("div","sm","Hubungi tim lewat grup WhatsApp."));h.appendChild(goBtn("send","Hubungi Tim",function(){window.open("https://wa.me/?text="+encodeURIComponent("Halo tim Anderla AI, admin butuh bantuan."),"_blank","noopener")}));V.appendChild(h);
V.appendChild(el("div","sec","Pertanyaan dari pengguna"));list(rows(function(r){return r.auto_kind==="bantuan"&&r.title!=="Prompt pengelola"}),"Belum ada pertanyaan.")}
function keamanan(){V.appendChild(head("Keamanan"));V.appendChild(hero("shield","Keamanan Akun","Jaga akun Anda tetap aman dengan tips berikut."));["Gunakan password kuat","Jangan bagikan akun atau kunci admin","Aktifkan verifikasi 2 langkah di email dan Cloudflare"].forEach(function(t){var l=el("div","li");add(l,ic("check"),el("span","",t));V.appendChild(l)});
var bx=el("div","bx");bx.appendChild(el("b","","Aktivitas Terakhir"));if(!D.log.length)bx.appendChild(el("div","sm","Belum ada catatan masuk."));D.log.slice(0,3).forEach(function(x,i){var t=el("div","tip");t.style.marginTop="10px";var s=el("div","");add(s,el("div","",i===0?"Login terakhir:":"Sebelumnya:"),el("div","sm",wkt(x.ts)+" WITA"),el("div","sm","IP: "+x.ip));s.style.overflowWrap="anywhere";add(t,ic("user"),s);bx.appendChild(t)});V.appendChild(bx);
V.appendChild(goBtn("shield","Kelola Keamanan",function(){window.open("https://admin.contoh.my.id","_blank","noopener")},"alt"));
V.appendChild(el("div","sec","Laporan keamanan dari pengguna"));list(rows(function(r){return r.auto_kind==="keamanan"}),"Tidak ada laporan keamanan.")}
function profil(){V.appendChild(head("Profil"));var g=el("div","big");g.appendChild(ic("user"));g.appendChild(ic("crown"));V.appendChild(g);var p=el("div","pf");add(p,el("h2","",D.me.nama),el("p","","Admin Anderla AI"),el("span","pill","Administrator"));V.appendChild(p);
function info(i,a,b){var r=el("div","li");var s=el("div","");add(s,el("div","",a),el("div","sm",b));add(r,ic(i),s);V.appendChild(r)}
if(D.me.email)info("mail","Email",D.me.email);if(D.me.sejak)info("clock","Bergabung",D.me.sejak);info("doc","Hak Akses","Penuh");
var more=el("div","bx","Kunci admin diganti lewat Cloudflare, di Secret HELP_BOSS_KEY pada worker bantuan. Jangan pernah mengirim kunci lewat chat.");more.style.display="none";
V.appendChild(goBtn("shield","Pengaturan Akun",function(){more.style.display=more.style.display==="none"?"block":"none"}));V.appendChild(more);
V.appendChild(goBtn("next","Keluar",function(){try{localStorage.removeItem("hkb")}catch(e){}location.hash="";location.reload()},"alt"))}
function draw(){
tutup();V.textContent="";NAV.style.display="block";var v=view();
if(v==="masuk"){V.appendChild(head("Masuk dari Pengelola"));V.appendChild(hero("kirim","Masukan dari Pengelola","Daftar masukan yang dikirim langsung oleh pengelola."));var a=masuk();list(a,"Belum ada masukan dari pengelola.");V.appendChild(el("div","tot","Total: "+a.length+" masukan"))}
else if(v==="grup"){V.appendChild(head("Sudah ke Grup"));V.appendChild(hero("group","Kiriman ke Grup","Riwayat kiriman yang sudah diteruskan ke grup."));var b=grup();list(b,"Belum ada kiriman ke grup.");V.appendChild(el("div","tot","Total: "+b.length+" kiriman"))}
else if(v==="jenis"){V.appendChild(head("Semua Jenis"));V.appendChild(hero("doc","Semua Jenis Masukan","Lihat semua jenis masukan dari pengguna."));JEN.forEach(function(j){var n=rows(function(r){return katr(r)===j[0]}).length;var r=btn("row",function(){go("j-"+j[0])});var t=el("div","t");t.appendChild(el("b","",j[2]));add(r,ic(j[1]),t,el("span","nn",n),chev());V.appendChild(r)})}
else if(v.indexOf("j-")===0){var k=v.slice(2),jj=JEN.filter(function(j){return j[0]===k})[0]||JEN[5];V.appendChild(head(jj[2]));list(rows(function(r){return katr(r)===jj[0]}),"Belum ada masukan jenis ini.")}
else if(v==="laporan")laporan();else if(v==="rinci")rinci();else if(v==="rating")rating(false);else if(v==="ulasan")rating(true);
else if(v==="bantuan")bantuan();else if(v==="keamanan")keamanan();else if(v==="profil")profil();
else if(v==="riwayat"){V.appendChild(head("Riwayat"));V.appendChild(hero("clock","Riwayat","Yang sudah diteruskan atau ditandai selesai."));list(rows(function(r){return r.stage==="di_grup"||r.status==="selesai"}),"Riwayat masih kosong.")}
else if(v==="notif"){V.appendChild(head("Notifikasi"));V.appendChild(hero("bell","Notifikasi","Masukan yang menunggu diteruskan."));list(masuk(),"Tidak ada notifikasi baru.")}
else if(v.charAt(0)==="t"&&Number(v.slice(1)))tiket(Number(v.slice(1)));
else home();
NI.textContent="";var w=masuk().length,c=view();[["beranda","home","Beranda"],["riwayat","clock","Riwayat"],["notif","bell","Notifikasi"],["profil","user","Profil"]].forEach(function(x){var on=c===x[0]||(x[0]==="beranda"&&["riwayat","notif","profil"].indexOf(c)<0);var b=btn(on?"on":"",function(){go(x[0])});var s=el("span","w");s.appendChild(ic(x[1]));if(x[0]==="notif"&&w)s.appendChild(el("span","dot",w>99?"99+":w));add(b,s,el("span","",x[2]));NI.appendChild(b)})}
function login(err){tutup();V.textContent="";NAV.style.display="none";V.appendChild(hero("shield","Masuk Admin","Masukkan kunci akses untuk melanjutkan."));var i=el("input","");i.type="password";i.placeholder="Kunci admin";i.autocomplete="off";V.appendChild(i);var g=btn("go",function(){KEY=i.value.trim();if(!KEY)return;g.disabled=true;api("masuk",{dev:(navigator.userAgent||"").slice(0,120)}).then(function(){try{localStorage.setItem("hkb",KEY)}catch(e){}location.hash="";return load()}).catch(function(e){login(e.message)})});g.textContent="Masuk";V.appendChild(g);if(err)V.appendChild(el("div","msg er",err))}
try{KEY=localStorage.getItem("hkb")||""}catch(e){}
if(KEY){V.appendChild(el("div","no","Memuat..."));load()}else login("");
})();
`;
    const ADMIN_BARU = DOC("Admin - Help Center Anderla AI", ADMIN_BODY, ADMIN_JS, true);

    const H_PAGE1 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      if (typeof ADMINPG === "string" && html === ADMINPG) return H_PAGE1(ADMIN_BARU);
      return H_PAGE1(html);
    };

    const init8 = async (/** @type {any} */ env) => {
      try {
        await env.DB.prepare("ALTER TABLE fb ADD COLUMN grp TEXT").run();
      } catch (e) {}
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS hlog (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, ip TEXT, dev TEXT)",
      ).run();
    };
    const H_STAFF1 = handleStaff;
    // @ts-ignore
    handleStaff = async function (
      /** @type {any} */ request,
      /** @type {any} */ env,
      /** @type {any} */ url,
      /** @type {boolean} */ boss,
    ) {
      const act = url.pathname.slice("/api/boss/".length);
      if (!boss || ["semua", "masuk", "teruskan", "batal", "selesai"].indexOf(act) < 0)
        return H_STAFF1(request, env, url, boss);
      const a = await authedWith(request, env, "HELP_BOSS_KEY", "b");
      if (a === "off")
        return json({ error: "Kunci belum diatur di Secret HELP_BOSS_KEY (minimal 8 karakter)." }, 503);
      if (a === "limit") return json({ error: "Terlalu banyak percobaan. Tunggu 15 menit." }, 429);
      if (a !== "ok") return json({ error: "Kunci salah." }, 401);
      await init8(env);
      if (act === "semua" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT " + COLS + ", ts2, grp FROM fb WHERE status != 'sembunyi' ORDER BY ts DESC LIMIT 500",
        ).all();
        const stat = await env.DB.prepare(
          "SELECT ts, auto_kind, body, title FROM fb WHERE status != 'sembunyi' AND ts > ? ORDER BY ts DESC LIMIT 5000",
        )
          .bind(Date.now() - 731 * 86400000)
          .all();
        const log = await env.DB.prepare("SELECT ts, ip, dev FROM hlog ORDER BY id DESC LIMIT 5").all();
        return json({
          rows: rows.results || [],
          stat: (stat.results || []).map((/** @type {any} */ r) => ({
            ts: r.ts,
            k: r.auto_kind,
            t: ((r.title || "") + " " + (r.body || "")).slice(0, 160),
          })),
          log: log.results || [],
          me: {
            nama: String(env.ADMIN_NAME || "Andi Erlangga"),
            email: String(env.ADMIN_EMAIL || ""),
            sejak: String(env.ADMIN_SINCE || ""),
          },
        });
      }
      if (request.method !== "POST") return json({ error: "Tidak ditemukan." }, 404);
      /** @type {any} */
      let d = {};
      try {
        d = (await request.json()) || {};
      } catch (e) {}
      if (act === "masuk") {
        await env.DB.prepare("INSERT INTO hlog (ts, ip, dev) VALUES (?,?,?)")
          .bind(
            Date.now(),
            String(request.headers.get("cf-connecting-ip") || "").slice(0, 60),
            clean(d.dev, 120),
          )
          .run();
        await env.DB.prepare(
          "DELETE FROM hlog WHERE id NOT IN (SELECT id FROM hlog ORDER BY id DESC LIMIT 20)",
        ).run();
        return json({ ok: true });
      }
      const id = parseInt(d.id, 10);
      if (!id) return json({ error: "Data tidak valid." }, 400);
      if (act === "teruskan") {
        const p = clean(d.sol_prompt, 6000);
        if (p.length < 10) return json({ error: "Prompt terlalu pendek." }, 400);
        await env.DB.prepare("UPDATE fb SET sol_prompt = ?, grp = ?, stage = 'di_grup', ts2 = ? WHERE id = ?")
          .bind(p, clean(d.grup, 40), Date.now(), id)
          .run();
      } else if (act === "batal") {
        await env.DB.prepare("UPDATE fb SET stage = 'di_admin', grp = NULL WHERE id = ?").bind(id).run();
      } else {
        await env.DB.prepare("UPDATE fb SET status = ? WHERE id = ?")
          .bind(d.aktif ? "baru" : "selesai", id)
          .run();
      }
      return json({ ok: true });
    };
  }
}

// Tombol grup
// Link grup disimpan sebagai Secret: WA_IT, WA_SECURITY, WA_CS, WA_MEMBER, WA_GENERAL, WA_PENGUMUMAN
if (!globalThis.__h129) {
  globalThis.__h129 = 1;
  {
    const G129 = [
      ["TIM IT ANDERLA", "WA_IT"],
      ["TIM SECURITY ANDERLA", "WA_SECURITY"],
      ["CONTUMER SERVICE", "WA_CS"],
      ["ANDERLA MEMBER/TIM", "WA_MEMBER"],
      ["General", "WA_GENERAL"],
      ["Pengumuman", "WA_PENGUMUMAN"],
    ];

    const H_STAFF9 = handleStaff;
    // @ts-ignore
    handleStaff = async function (
      /** @type {any} */ request,
      /** @type {any} */ env,
      /** @type {any} */ url,
      /** @type {boolean} */ boss,
    ) {
      const res = await H_STAFF9(request, env, url, boss);
      // Link hanya dikirim setelah kunci admin lolos (status 200)
      if (!boss || url.pathname !== "/api/boss/semua" || res.status !== 200) return res;
      const d = await res.json();
      /** @type {any} */
      const wa = {};
      for (const [nama, v] of G129) {
        const link = String(env[v] || "").trim();
        if (/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{10,80}\/?(\?[A-Za-z0-9=&_.-]*)?$/.test(link))
          wa[nama] = link;
      }
      d.wa = wa;
      return json(d);
    };

    const JS129 =
      "(function(){var L={},P='';var f=window.fetch.bind(window);" +
      "window.fetch=function(u,o){return f(u,o).then(function(r){if(String(u).indexOf('/api/boss/semua')<0||!r.ok)return r;return r.clone().json().then(function(d){L=d.wa||{};return r},function(){return r})})};" +
      "var op=window.open.bind(window);window.open=function(u,t,x){if(P&&L[P]&&String(u).indexOf('https://wa.me/?text=')===0)u=L[P];P='';return op(u,t,x)};" +
      "document.addEventListener('click',function(e){var row=e.target.closest?e.target.closest('#sh .row'):null;var b=row?row.querySelector('b'):null;P=b?b.textContent:''},true);" +
      "new MutationObserver(function(){var s=document.getElementById('sh');if(!s||s.getAttribute('data-l'))return;s.setAttribute('data-l','1');var ada=0;" +
      "s.querySelectorAll('.row').forEach(function(row){var b=row.querySelector('b');if(!b||!L[b.textContent]||row.disabled)return;ada++;var m=document.createElement('span');m.className='bd s';m.textContent='Langsung ke grup';b.parentNode.appendChild(m)});" +
      "var k=s.querySelector('.sm');if(ada&&k)k.textContent='Teks otomatis disalin. Setelah grup terbuka: tekan lama di kolom ketik, pilih Tempel, lalu kirim.'" +
      "}).observe(document.body,{childList:true,subtree:true})})();";

    const H_PAGE9 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      const res = H_PAGE9(html);
      if (typeof ADMINPG !== "string" || html !== ADMINPG) return res;
      // @ts-ignore
      return res.text().then(
        (/** @type {string} */ t) =>
          new Response(
            t.replace("<script>", () => "<script>" + JS129 + "</script><script>"),
            { status: res.status, headers: res.headers },
          ),
      );
    };
  }
}

// Tombol grup
// Link grup disimpan sebagai Secret: WA_IT, WA_SECURITY, WA_CS, WA_MEMBER, WA_GENERAL, WA_PENGUMUMAN
if (!globalThis.__h129) {
  globalThis.__h129 = 1;
  {
    const G129 = [
      ["TIM IT ANDERLA", "WA_IT"],
      ["TIM SECURITY ANDERLA", "WA_SECURITY"],
      ["CONTUMER SERVICE", "WA_CS"],
      ["ANDERLA MEMBER/TIM", "WA_MEMBER"],
      ["General", "WA_GENERAL"],
      ["Pengumuman", "WA_PENGUMUMAN"],
    ];

    const H_STAFF9 = handleStaff;
    // @ts-ignore
    handleStaff = async function (
      /** @type {any} */ request,
      /** @type {any} */ env,
      /** @type {any} */ url,
      /** @type {boolean} */ boss,
    ) {
      const res = await H_STAFF9(request, env, url, boss);
      // Link hanya dikirim setelah kunci admin lolos (status 200)
      if (!boss || url.pathname !== "/api/boss/semua" || res.status !== 200) return res;
      const d = await res.json();
      /** @type {any} */
      const wa = {};
      for (const [nama, v] of G129) {
        const link = String(env[v] || "").trim();
        if (/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{10,80}\/?(\?[A-Za-z0-9=&_.-]*)?$/.test(link))
          wa[nama] = link;
      }
      d.wa = wa;
      return json(d);
    };

    const JS129 =
      "(function(){var L={},P='';var f=window.fetch.bind(window);" +
      "window.fetch=function(u,o){return f(u,o).then(function(r){if(String(u).indexOf('/api/boss/semua')<0||!r.ok)return r;return r.clone().json().then(function(d){L=d.wa||{};return r},function(){return r})})};" +
      "var op=window.open.bind(window);window.open=function(u,t,x){if(P&&L[P]&&String(u).indexOf('https://wa.me/?text=')===0)u=L[P];P='';return op(u,t,x)};" +
      "document.addEventListener('click',function(e){var row=e.target.closest?e.target.closest('#sh .row'):null;var b=row?row.querySelector('b'):null;P=b?b.textContent:''},true);" +
      "new MutationObserver(function(){var s=document.getElementById('sh');if(!s||s.getAttribute('data-l'))return;s.setAttribute('data-l','1');var ada=0;" +
      "s.querySelectorAll('.row').forEach(function(row){var b=row.querySelector('b');if(!b||!L[b.textContent]||row.disabled)return;ada++;var m=document.createElement('span');m.className='bd s';m.textContent='Langsung ke grup';b.parentNode.appendChild(m)});" +
      "var k=s.querySelector('.sm');if(ada&&k)k.textContent='Teks otomatis disalin. Setelah grup terbuka: tekan lama di kolom ketik, pilih Tempel, lalu kirim.'" +
      "}).observe(document.body,{childList:true,subtree:true})})();";

    const H_PAGE9 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      const res = H_PAGE9(html);
      if (typeof ADMINPG !== "string" || html !== ADMINPG) return res;
      // @ts-ignore
      return res.text().then(
        (/** @type {string} */ t) =>
          new Response(
            t.replace("<script>", () => "<script>" + JS129 + "</script><script>"),
            { status: res.status, headers: res.headers },
          ),
      );
    };
  }
}

// Desain semua halaman
// Isi: gaya SaaS modern, tombol Terang/Gelap. Fungsi, kunci, dan data tidak diubah.
if (!globalThis.__h137 && typeof page === "function") {
  globalThis.__h137 = 1;
  {
    const HEAD137 =
      "<scr" +
      'ipt>(function(){var t="";try{t=localStorage.getItem("anderla_tema")||""}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-tema",t)})()</scr' +
      "ipt>";

    const CSS137 = `
html[data-tema="light"]{color-scheme:light;--bg:#ffffff;--sf:#fafafa;--card:#ffffff;--line:#e5e7eb;--tx:#09090b;--mu:#52525b;--ac:#2563eb;--ac2:#1d4ed8;--acx:#1d4ed8;--acbg:#eff6ff;--dot:#d4d4d8;--hdr:rgba(255,255,255,.94);--off:#d4d4d8}
html[data-tema="dark"]{color-scheme:dark;--bg:#09090b;--sf:#0e0e10;--card:#121214;--line:#27272a;--tx:#fafafa;--mu:#a1a1aa;--ac:#2563eb;--ac2:#1e40af;--acx:#93c5fd;--acbg:#101c33;--dot:#2a2a30;--hdr:rgba(9,9,11,.94);--off:#3f3f46}
@@ body{background:var(--bg);background-image:none;color:var(--tx);font-family:Geist,Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
@@ .arc{display:none}
@@ a:focus-visible,@@ button:focus-visible,@@ summary:focus-visible{outline:2px solid var(--ac);outline-offset:2px}

@@ .ib,@@ .tm137{width:42px;height:42px;flex:none;padding:0;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--line);display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer}
@@ .tm137 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@@ .tm137.fx{position:fixed;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;z-index:8}
@@ .ib .dot{top:-6px;right:-6px}
@@ .top{gap:10px;padding:2px 0 16px}
@@ svg.planet{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:url(https://www.anderla-ai.my.id/img/logo.webp) center/cover}
@@ svg.planet>*{display:none}
@@ .nm b{font-size:18px;letter-spacing:-.02em}
@@ .nm span{font-size:13px;color:var(--mu)}
@@ .hd{gap:10px;margin-bottom:14px}
@@ .hd b{font-size:16px;letter-spacing:-.01em}

@@ .hero{border-radius:16px;border:1px solid var(--line);background-color:var(--sf);background-image:radial-gradient(var(--dot) 1px,transparent 1.6px);background-size:22px 22px;box-shadow:none;padding:24px 20px}
@@ .hero h1{font-size:28px;letter-spacing:-.04em;line-height:1.1}
@@ .hero p{color:var(--mu)}
@@ .mh b{font-size:16px;letter-spacing:-.02em}
@@ .mh b>svg{color:var(--acx)}
@@ .mh small,@@ .sm{color:var(--mu)}
@@ .sec{color:var(--tx);letter-spacing:-.01em}

@@ .g3{gap:10px}
@@ .tl{border-radius:14px;border:1px solid var(--line);background:var(--card);box-shadow:none;color:var(--tx);min-width:0}
@@ .tl:active,@@ .tl.on,@@ .tl:hover{border-color:var(--ac);box-shadow:none}
@@ .tl>svg{width:42px;height:42px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--sf);color:var(--tx);filter:none;margin-bottom:8px}
@@ .tl b{font-size:13.5px;letter-spacing:-.01em;overflow-wrap:anywhere}
@@ .tl small{color:var(--mu);font-size:11.5px}
@@ .ct{background:var(--acbg);color:var(--acx);border-color:transparent;font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace}

@@ .info,@@ .bx,@@ .row,@@ .acc,@@ .det,@@ .kp2 div,@@ .pill{border:1px solid var(--line);background:var(--card);border-radius:14px;color:var(--tx)}
@@ .info>svg,@@ .tip>svg{color:var(--mu);font-size:26px}
@@ .row:hover{border-color:var(--ac)}
@@ .av{background:var(--sf);border:1px solid var(--line);border-radius:10px;width:42px;height:42px;font-size:22px}
@@ .row .t small{color:var(--mu)}
@@ .acc p,@@ .cen p,@@ .tot,@@ .pf p,@@ .avg>span{color:var(--mu)}
@@ .acc[open]{border-color:var(--ac)}
@@ .li>svg{color:var(--acx);font-size:21px}

@@ .big{width:72px;height:72px;margin:8px auto 16px;border-radius:16px;border:1px solid var(--line);background:var(--card);box-shadow:0 3px 0 var(--line)}
@@ .big:before{display:none}
@@ .big>svg{font-size:32px;color:var(--tx);filter:none}
@@ .big>svg.cr{font-size:20px;top:-10px;right:-8px;color:#f59e0b}
@@ .cen h2,@@ .pf h2{font-size:24px;letter-spacing:-.035em}

@@ textarea,@@ input{background:var(--sf);border:1px solid var(--line);color:var(--tx);border-radius:10px;font-size:16px}
@@ .det textarea{font-size:13.5px}
@@ textarea:focus,@@ input:focus{border-color:var(--ac);box-shadow:0 0 0 3px var(--acbg)}
@@ .cn{color:var(--mu);font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;font-size:11.5px}

@@ .go{border-radius:10px;border:1px solid var(--ac);background:var(--ac);color:#fff;box-shadow:0 3px 0 var(--ac2);font-size:15px;font-weight:700}
@@ .go:active,@@ .sb.pr:active{transform:translateY(2px);box-shadow:none}
@@ .go.alt{background:var(--card);color:var(--tx);border:1px solid var(--line);box-shadow:0 3px 0 var(--line)}
@@ .sb{border:1px solid var(--line);background:var(--card);color:var(--tx);border-radius:8px;box-shadow:0 2px 0 var(--line);font-weight:600}
@@ .sb.pr{background:var(--ac);color:#fff;border:1px solid var(--ac);box-shadow:0 2px 0 var(--ac2)}
@@ .seg{gap:8px}
@@ .seg button{border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--tx)}
@@ .seg button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}
@@ .sh button{color:var(--acx)}

@@ .nav{background:var(--hdr);border-top:1px solid var(--line);border-radius:0}
@@ .nav button{color:var(--mu);font-size:12px}
@@ .nav button span.w{font-size:21px}
@@ .nav button.on{color:var(--acx)}
@@ .nav button.on:after{background:var(--ac)}
@@ .nav .dot{top:-6px;right:-12px}

@@ .bd{border-radius:6px}
@@[data-tema="light"] .bd.w{background:#fef3c7;color:#92400e}
@@[data-tema="light"] .bd.p{background:#dbeafe;color:#1e40af}
@@[data-tema="light"] .bd.s{background:#dcfce7;color:#166534}
@@[data-tema="light"] .bd.m{background:#f4f4f5;color:#3f3f46}
@@[data-tema="dark"] .bd.m{background:#27272a;color:#e4e4e7}
@@[data-tema="light"] .msg.ok{background:#f0fdf4;border-color:#86efac;color:#166534}
@@[data-tema="light"] .msg.er{background:#fef2f2;border-color:#fca5a5;color:#991b1b}
@@[data-tema="light"] .up{color:#15803d}
@@[data-tema="light"] .dn{color:#b91c1c}

@@ .num b,@@ .kp2 b,@@ .avg>b,@@ .row .nn,@@ .lg b,@@ .br b{font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;letter-spacing:-.04em}
@@ .stars button,@@ .stars span{color:var(--off)}
@@ .stars .on{color:#f59e0b;filter:none}
@@ .br em{color:var(--mu)}
@@ .br div{background:var(--line)}
@@ .br div u{background:var(--ac)}
@@ .ch path{stroke:var(--line)}
@@ .ch polyline{stroke:var(--ac)}
@@ .ch circle{fill:var(--card);stroke:var(--ac)}
@@ .donut svg circle:first-child{stroke:var(--line)}
@@ .donut svg circle[stroke="#c9c1ff"]{stroke:#2563eb}
@@ .donut svg circle[stroke="#9fd0ff"]{stroke:#60a5fa}
@@ .donut svg circle[stroke="#8b7bff"]{stroke:#93c5fd}
@@ .donut svg circle[stroke="#5b539f"]{stroke:#a1a1aa}
@@ .lg div:nth-child(1) i{background:#2563eb!important}
@@ .lg div:nth-child(2) i{background:#60a5fa!important}
@@ .lg div:nth-child(3) i{background:#93c5fd!important}
@@ .lg div:nth-child(4) i{background:#a1a1aa!important}
@@ .sheet>div{background:var(--card);border:1px solid var(--line);color:var(--tx)}

@media(max-width:360px){
@@ .hero h1{font-size:22px}
@@ .mh small{display:none}
}
@media(min-width:900px){
@@ .wrap{max-width:640px;padding-top:28px}
@@ .wrap:has(.top){max-width:920px}
@@ .hero{padding:36px 32px;min-height:220px}
@@ .hero h1{font-size:40px}
@@ .g3:has(#wa){grid-template-columns:repeat(6,minmax(0,1fr))}
}
`
      .split("@@[")
      .join("html[")
      .split("@@ ")
      .join("html[data-tema] ");

    const JS137 =
      "<scr" +
      "ipt>" +
      `(function(){
if(window.__t137)return;window.__t137=1;
var D=document,R=D.documentElement;
var SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var b=D.createElement("button");b.type="button";
function paint(){var d=R.getAttribute("data-tema")==="dark";b.innerHTML=d?SUN:MOON;b.setAttribute("aria-label",d?"Pakai tema terang":"Pakai tema gelap");var m=D.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?"#09090b":"#ffffff")}
b.addEventListener("click",function(){var n=R.getAttribute("data-tema")==="dark"?"light":"dark";R.setAttribute("data-tema",n);try{localStorage.setItem("anderla_tema",n)}catch(e){}paint()});
function taruh(){var h=D.querySelector(".top,.hd");
if(h){if(b.parentNode!==h){b.className="tm137";h.insertBefore(b,h.lastElementChild)}}
else if(b.parentNode!==D.body){b.className="tm137 fx";D.body.appendChild(b)}}
paint();taruh();
new MutationObserver(taruh).observe(D.body,{childList:true,subtree:true});
})();` +
      "</scr" +
      "ipt>";

    const H_PAGE137 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      return Promise.resolve(H_PAGE137(html)).then((/** @type {any} */ r) =>
        r.text().then((/** @type {string} */ t) => {
          if (t.indexOf('id="s137"') < 0 && t.indexOf("</head>") >= 0) {
            t = t
              .replace("<head>", () => "<head>" + HEAD137)
              .replace("</head>", () => '<style id="s137">' + CSS137 + "</style></head>");
            const i = t.lastIndexOf("</body>");
            t = i >= 0 ? t.slice(0, i) + JS137 + t.slice(i) : t + JS137;
          }
          return new Response(t, { status: r.status, headers: r.headers });
        }),
      );
    };
  }
}

// Garis tipis
if (!globalThis.__h140 && typeof page === "function") {
  globalThis.__h140 = 1;
  {
    const TITIK140 = (() => {
      const S = 14,
        N = 420;
      let c = "";
      for (let j = 0, y = 4; y < N; j++, y += S) {
        for (let x = 4 + (j % 2) * (S / 2); x < N; x += S) {
          const d = Math.sqrt(x * x + y * y) / 400;
          const r = (1 - d) * 4.4;
          if (r >= 0.6) c += "<circle cx='" + x + "' cy='" + y + "' r='" + r.toFixed(1) + "'/>";
        }
      }
      const svg =
        "<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><g fill='#3b82f6' fill-opacity='.3'>" +
        c +
        "</g></svg>";
      return (
        ':root{--bg140:url("data:image/svg+xml,' +
        encodeURIComponent(svg) +
        '"),radial-gradient(circle at 0 0,rgba(37,99,235,.2),rgba(37,99,235,0) 440px)}'
      );
    })();

    const CSS140 =
      "html[data-tema] body{background-image:var(--bg140)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important}html[data-tema] a,html[data-tema] button{box-shadow:none!important}";
    const H_PAGE140 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      return Promise.resolve(H_PAGE140(html)).then((/** @type {any} */ r) =>
        r.text().then((/** @type {string} */ t) => {
          if (t.indexOf('id="s140"') < 0 && t.indexOf("</head>") >= 0) {
            t = t
              .replace(/box-shadow:0 [2-5]px 0 var\(--(?:ln|line|ac|ac2)\)/g, "box-shadow:none")
              .replace(/#e5e7eb/g, "rgba(9,9,11,.075)")
              .replace(/#27272a/g, "rgba(255,255,255,.085)")
              .replace("</head>", () => '<style id="s140">' + TITIK140 + CSS140 + "</style></head>");
          }
          return new Response(t, { status: r.status, headers: r.headers });
        }),
      );
    };
  }
}

// Penyamaran alamat IP
// Dulu, kalau HASH_SALT kosong, garamnya kata yang gampang ditebak. Sekarang dibuat dari kunci rahasia yang sudah ada.
if (!globalThis.__h144) {
globalThis.__h144 = true;
const IPHASH144 = ipHash;
ipHash = async function (request, env) {
  if (env.HASH_SALT) return IPHASH144(request, env);
  const rahasia = String(env.HELP_BOSS_KEY || "") + "|" + String(env.HELP_ADMIN_KEY || "");
  if (rahasia === "|") return IPHASH144(request, env);
  const garam = await sha("garam|" + rahasia);
  return IPHASH144(request, { HASH_SALT: garam });
};
}

// Warna dan latar
if (!globalThis.__h149) {
globalThis.__h149 = true;
const JS149 = `(function(){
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
`;
const PAGE149 = page;
page = function (html) {
  return Promise.resolve(PAGE149(html)).then(async (res) => {
    if (!res || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
    let isi = await res.text();
    const hd = new Headers(res.headers);
    hd.delete("content-length");
    const i = isi.lastIndexOf("</body>");
    if (i >= 0 && isi.indexOf("__g148") < 0) isi = isi.slice(0, i) + "<script>" + JS149 + "</scr" + "ipt>" + isi.slice(i);
    return new Response(isi, { status: res.status, headers: hd });
  });
};
}

// Tombol biru dan latar polos
if (!globalThis.__h155) {
globalThis.__h155 = true;
const POLOS155 = [
  ['":root{--galg:"+svg(false)+";--galt:"+svg(true)+"}"', '":root{--galg:none;--galt:none}"'],
  ['"{--gal:var(--galt);--bg:#f5ecdf;--sf:#f1e6d4;--card:#fbf5ea;--card2:#efe3d0;--field:#efe3d0;--capbg:#fbf5ea;--ba:#fbf5ea;--dr:#f8f0e2;--gl:#fbf5ea;--code:#efe3d0;--hov:#eee1cc;--hdr:rgba(245,236,223,.92);--side:#f8f0e2;--line:rgba(86,54,30,.16);--ln:rgba(86,54,30,.18);--fg:#2b1d12;--tx:#2b1d12;--mu:#6b5644;--mut:#6b5644;--muted:#6b5644}"', '"{--gal:none}"'],
  ['if(tema()!=="light"){tm.textContent="";return}', 'if(true){tm.textContent="";return}'],
  ['linear-gradient(120deg,#1f6bff,#8b3bd6 52%,#ff2d55)', '#2563eb'],
  ['0 0 18px -4px rgba(31,107,255,.75),0 0 22px -6px rgba(255,45,85,.75)', 'none'],
  ['0 0 12px -5px #1f6bff,0 0 14px -7px #ff2d55', 'none'],
];
const polos155 = (t) => { for (const u of POLOS155) t = t.split(u[0]).join(u[1]); return t; };
const JS155 = `(function(){if(window.__g154)return;window.__g154=1;var s=document.createElement('style');s.id='g154';s.textContent='html[data-theme=dark][data-theme][data-theme],html[data-tema=dark][data-tema][data-tema]{--bg:#000000;--dr:#000000;--side:#000000;--hdr:rgba(0,0,0,.95);--gal:none}html[data-theme=light][data-theme][data-theme],html[data-tema=light][data-tema][data-tema]{--bg:#ffffff;--dr:#ffffff;--side:#ffffff;--hdr:rgba(255,255,255,.95);--gal:none}html[data-theme] #bg,html[data-tema] #bg,#sky,.neb{display:none!important}html[data-theme][data-theme][data-theme][data-theme] body,html[data-tema][data-tema][data-tema][data-tema] body,html[data-theme][data-theme][data-theme][data-theme] #drawer,html[data-tema][data-tema][data-tema][data-tema] #drawer,html[data-theme][data-theme][data-theme][data-theme] #upg,html[data-tema][data-tema][data-tema][data-tema] #upg,html[data-theme][data-theme][data-theme][data-theme] #bl114,html[data-tema][data-tema][data-tema][data-tema] #bl114,html[data-theme][data-theme][data-theme][data-theme] #ngb,html[data-tema][data-tema][data-tema][data-tema] #ngb,html[data-theme][data-theme][data-theme][data-theme] #ms83 #v83l,html[data-tema][data-tema][data-tema][data-tema] #ms83 #v83l,html[data-theme][data-theme][data-theme][data-theme] #ms83 #v83c,html[data-tema][data-tema][data-tema][data-tema] #ms83 #v83c,html[data-theme][data-theme][data-theme][data-theme] #ms83 #rw94,html[data-tema][data-tema][data-tema][data-tema] #ms83 #rw94,html[data-theme][data-theme][data-theme][data-theme] #ms83 #sw94,html[data-tema][data-tema][data-tema][data-tema] #ms83 #sw94,html[data-theme][data-theme][data-theme][data-theme] #prf,html[data-tema][data-tema][data-tema][data-tema] #prf,html[data-theme][data-theme][data-theme][data-theme] #pd123,html[data-tema][data-tema][data-tema][data-tema] #pd123,html[data-theme][data-theme][data-theme][data-theme] #bj,html[data-tema][data-tema][data-tema][data-tema] #bj,html[data-theme][data-theme][data-theme][data-theme] .end,html[data-tema][data-tema][data-tema][data-tema] .end{background-image:none!important;background-color:var(--bg)!important}html[data-theme][data-theme][data-theme][data-theme] .hero2.top::before,html[data-tema][data-tema][data-tema][data-tema] .hero2.top::before,html[data-theme][data-theme][data-theme][data-theme] .hero::before,html[data-tema][data-tema][data-tema][data-tema] .hero::before,html[data-theme][data-theme][data-theme][data-theme] body::before,html[data-tema][data-tema][data-tema][data-tema] body::before,html[data-theme][data-theme][data-theme][data-theme] body::after,html[data-tema][data-tema][data-tema][data-tema] body::after,html[data-theme][data-theme][data-theme][data-theme] #drawer::before,html[data-tema][data-tema][data-tema][data-tema] #drawer::before{background:none!important}';function p(){document.body.appendChild(s)}p();setTimeout(p,1500);setTimeout(p,4000)})();`;
const PAGE155 = page;
page = function (html) {
  return Promise.resolve(PAGE155(html)).then(async (res) => {
    if (!res || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
    let isi = polos155(await res.text());
    const hd = new Headers(res.headers);
    hd.delete("content-length");
    const i = isi.lastIndexOf("</body>");
    if (i >= 0 && isi.indexOf("__g154") < 0) isi = isi.slice(0, i) + "<script>" + JS155 + "</scr" + "ipt>" + isi.slice(i);
    return new Response(isi, { status: res.status, headers: hd });
  });
};
}
