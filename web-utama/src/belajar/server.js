// Anderla Belajar (server)
// Butuh binding D1 bernama DB (sudah ada). Tabel dibuat otomatis. Login, Supabase, dan kuota tidak diubah.
// Isi: buku materi mingguan per jenjang, kuis harian, syarat nilai rata-rata, ujian Minggu, peringkat, nomor sertifikat.
const BL_LVL = {
  sd: { n: "SD", t: ["IPA: Makhluk hidup", "IPS: Indonesiaku", "Matematika dasar"] },
  smp: { n: "SMP", t: ["IPA: Energi dan gaya", "Bahasa Indonesia", "Matematika"] },
  sma: { n: "SMA", t: ["Matematika", "Fisika", "Biologi"] },
  tkj: { n: "SMK TKJ", t: ["Jaringan komputer", "Keamanan jaringan", "Sistem operasi"] },
  kuliah: { n: "Kuliah", t: ["Dasar pemrograman", "Basis data", "Keamanan informasi"] },
  umum: { n: "Umum", t: ["Literasi digital", "Keamanan akun dan privasi", "Pengetahuan umum"] },
};
const BL_DAY = 86400000;
const BL_WITA = 8 * 3600000;
let BL_READY = false;
let BL_CFGC = { t: 0, v: null };
async function blDb(env) {
  if (!env || !env.DB) throw new Error("Database belum terpasang");
  if (!BL_READY) {
    const q = [
      "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
      "CREATE TABLE IF NOT EXISTS bl_mat (wk TEXT, lvl TEXT, topic INTEGER, j TEXT, ts INTEGER, PRIMARY KEY (wk, lvl, topic))",
      "CREATE TABLE IF NOT EXISTS bl_quiz (uid TEXT, day TEXT, wk TEXT, lvl TEXT, topic INTEGER, score INTEGER, ts INTEGER, PRIMARY KEY (uid, day, topic))",
      "CREATE TABLE IF NOT EXISTS bl_ex (uid TEXT, wk TEXT, lvl TEXT, name TEXT, email TEXT, dob TEXT, status TEXT, warns INTEGER, started INTEGER, finished INTEGER, score INTEGER, cert TEXT, PRIMARY KEY (uid, wk))",
    ];
    for (const s of q) await env.DB.prepare(s).run();
    BL_READY = true;
  }
  return env.DB;
}
async function blCfg(env) {
  const now = Date.now();
  if (BL_CFGC.v && now - BL_CFGC.t < 10000) return BL_CFGC.v;
  const c = { minAvg: 85, minQuiz: 3, examMin: 90, force: null };
  try {
    const db = await blDb(env);
    const r = await db.prepare("SELECT v FROM kv WHERE k = 'bl_cfg'").first();
    if (r && r.v) {
      const o = JSON.parse(r.v);
      if (o.minAvg >= 0 && o.minAvg <= 100) c.minAvg = Number(o.minAvg);
      if (o.minQuiz >= 0 && o.minQuiz <= 30) c.minQuiz = parseInt(o.minQuiz, 10);
      if (o.examMin >= 5 && o.examMin <= 300) c.examMin = parseInt(o.examMin, 10);
      if (o.force && o.force.wk && o.force.start && o.force.end && o.force.announce)
        c.force = {
          wk: String(o.force.wk),
          start: Number(o.force.start),
          end: Number(o.force.end),
          announce: Number(o.force.announce),
        };
    }
  } catch (e) {}
  BL_CFGC = { t: now, v: c };
  return c;
}
function blIso(ms) {
  return new Date(ms + BL_WITA).toISOString().slice(0, 10);
}
function blMonday(ms) {
  const d = new Date(ms + BL_WITA);
  const dow = (d.getUTCDay() + 6) % 7;
  return blIso(ms - dow * BL_DAY);
}
function blSched(wk) {
  const m = Date.parse(wk + "T00:00:00Z") - BL_WITA;
  return {
    wk,
    start: m + 6 * BL_DAY + 9 * 3600000,
    end: m + 7 * BL_DAY,
    announce: m + 7 * BL_DAY + 9 * 3600000,
  };
}
function blNow(cfg, now) {
  if (cfg.force)
    return { wk: cfg.force.wk, start: cfg.force.start, end: cfg.force.end, announce: cfg.force.announce };
  const cur = blMonday(now);
  const prev = blSched(blIso(Date.parse(cur + "T00:00:00Z") - 7 * BL_DAY));
  // sampai pengumuman Senin 09.00, konteks ujian masih minggu sebelumnya
  if (now < prev.announce) return prev;
  return blSched(cur);
}
function blCal(cfg, now) {
  return cfg.force ? cfg.force.wk : blMonday(now);
}
function blPhase(s, now) {
  if (now < s.start) return { p: "before", at: s.start };
  if (now < s.end) return { p: "open", at: s.end };
  if (now < s.announce) return { p: "wait", at: s.announce };
  return { p: "done", at: 0 };
}
function blHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function blRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function blPick(n, k, seed) {
  const idx = [];
  for (let i = 0; i < n; i++) idx.push(i);
  const r = blRng(seed);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = idx[i];
    idx[i] = idx[j];
    idx[j] = t;
  }
  return idx.slice(0, k);
}
function blNorm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}
function blSim(a, b) {
  const x = blNorm(a),
    y = blNorm(b);
  if (!x.length || !y.length) return 0;
  const m = x.length,
    n = y.length;
  let prev = [];
  for (let j = 0; j <= n; j++) prev.push(j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}
function blShort(name) {
  const p = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!p.length) return "Peserta";
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  if (p.length === 1) return cap(p[0]).slice(0, 14);
  return cap(p[0]).slice(0, 12) + " " + p[p.length - 1].charAt(0).toUpperCase() + ".";
}
function blJson(d, st) {
  return new Response(JSON.stringify(d), {
    status: st || 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
function blParseBook(txt) {
  const a = String(txt || "");
  const i = a.indexOf("{"),
    j = a.lastIndexOf("}");
  if (i < 0 || j <= i) return null;
  let o;
  try {
    o = JSON.parse(a.slice(i, j + 1));
  } catch (e) {
    return null;
  }
  if (!o || !Array.isArray(o.paras)) return null;
  const paras = o.paras
    .map((p) => ({
      q: String((p && p.q) || "")
        .trim()
        .slice(0, 200),
      t: String((p && p.t) || "")
        .trim()
        .slice(0, 500),
    }))
    .filter((p) => p.q && p.t.length > 40);
  if (paras.length < 8) return null;
  return { title: String(o.title || "Materi").slice(0, 80), paras: paras.slice(0, 12) };
}
async function blBook(env, wk, lvl, topic) {
  const db = await blDb(env);
  const r = await db
    .prepare("SELECT j FROM bl_mat WHERE wk = ?1 AND lvl = ?2 AND topic = ?3")
    .bind(wk, lvl, topic)
    .first();
  if (r && r.j) {
    try {
      return JSON.parse(r.j);
    } catch (e) {}
  }
  const L = BL_LVL[lvl];
  const prompt =
    "Buat materi belajar singkat untuk tingkat " +
    L.n +
    ' dengan tema "' +
    L.t[topic] +
    '" (variasi sub-topik minggu ' +
    wk +
    "). " +
    "Tulis TEPAT 12 paragraf, tiap paragraf 2 sampai 3 kalimat dan maksimal 320 karakter, isinya fakta yang benar, netral, dan mandiri (tidak merujuk paragraf lain). " +
    "Untuk setiap paragraf buat 1 pertanyaan singkat yang jawabannya adalah isi paragraf itu. " +
    'Balas HANYA JSON valid: {"title":"...","paras":[{"q":"pertanyaan","t":"isi paragraf"}]} tanpa teks lain.';
  let book = null,
    err = "";
  for (let k = 0; k < 2 && !book; k++) {
    try {
      const a = await askAIBase(env, [{ role: "user", content: prompt }], []);
      book = blParseBook(a && a.reply);
    } catch (e) {
      err = String((e && e.message) || e).slice(0, 80);
    }
  }
  if (!book) throw new Error("Materi belum siap, coba lagi sebentar. " + err);
  await db
    .prepare("INSERT OR IGNORE INTO bl_mat (wk, lvl, topic, j, ts) VALUES (?1,?2,?3,?4,?5)")
    .bind(wk, lvl, topic, JSON.stringify(book), Date.now())
    .run();
  const r2 = await db
    .prepare("SELECT j FROM bl_mat WHERE wk = ?1 AND lvl = ?2 AND topic = ?3")
    .bind(wk, lvl, topic)
    .first();
  try {
    return JSON.parse(r2.j);
  } catch (e) {
    return book;
  }
}
function blClue(i, total) {
  const pages = Math.ceil(total / 3);
  const pg = Math.floor(i / 3) + 1;
  const a = Math.max(1, pg - 1),
    b = Math.min(pages, pg + 1);
  return "Cari di halaman " + a + " sampai " + b + ", paragraf ke-" + (i + 1);
}
function blPages(book) {
  const out = [];
  for (let i = 0; i < book.paras.length; i += 3)
    out.push(book.paras.slice(i, i + 3).map((p, k) => ({ n: i + k + 1, t: p.t })));
  return out;
}
async function blWeekStats(env, uid, wk) {
  const db = await blDb(env);
  const r = await db
    .prepare("SELECT COUNT(*) AS n, AVG(score) AS a FROM bl_quiz WHERE uid = ?1 AND wk = ?2")
    .bind(uid, wk)
    .first();
  const n = (r && r.n) || 0,
    a = n ? Math.round((r.a || 0) * 10) / 10 : 0;
  return { n, avg: a };
}
async function blExamQs(env, wk, lvl) {
  const books = [];
  for (let t = 0; t < 3; t++) books.push(await blBook(env, wk, lvl, t));
  const pool = [];
  books.forEach((b, t) => b.paras.forEach((p, i) => pool.push({ t, i })));
  const pick = blPick(pool.length, 10, blHash("ex|" + wk + "|" + lvl));
  return pick.map((x) => {
    const c = pool[x],
      b = books[c.t];
    return { id: c.t + "." + c.i, q: b.paras[c.i].q, clue: blClue(c.i, b.paras.length), ans: b.paras[c.i].t };
  });
}
function blGrade(qs, answers, per) {
  let ok = 0;
  const det = qs.map((q, i) => {
    const s = blSim(String((answers && answers[i]) || "").slice(0, 700), q.ans);
    const good = s >= 0.9;
    if (good) ok++;
    return { ok: good, sim: Math.round(s * 100) / 100, ans: q.ans };
  });
  return { score: Math.round((ok * 100) / qs.length), det, ok };
}
async function blBoard(env, wk, lvl) {
  const db = await blDb(env);
  const rows =
    (
      await db
        .prepare(
          "SELECT uid, name, score, started, finished, cert FROM bl_ex WHERE wk = ?1 AND lvl = ?2 AND status = 'done' ORDER BY score DESC, (finished - started) ASC, started ASC LIMIT 100",
        )
        .bind(wk, lvl)
        .all()
    ).results || [];
  return rows.map((r, i) => ({
    rank: i + 1,
    uid: r.uid,
    name: blShort(r.name),
    score: r.score,
    sec: Math.max(0, Math.round((r.finished - r.started) / 1000)),
    cert: i < 3 ? r.cert : null,
  }));
}
function blCertNo(wk, lvl, rank, uid) {
  const h = blHash("cert|" + wk + "|" + lvl + "|" + rank + "|" + uid)
    .toString(36)
    .toUpperCase()
    .padStart(6, "0")
    .slice(0, 6);
  return "AA-" + wk.replace(/-/g, "") + "-" + lvl.toUpperCase().slice(0, 3) + "-" + rank + "-" + h;
}
async function blFinalize(env, wk, lvl) {
  // beri nomor sertifikat ke 3 besar (sekali), dipanggil saat pengumuman sudah terbuka
  const db = await blDb(env);
  const rows =
    (
      await db
        .prepare(
          "SELECT uid, cert FROM bl_ex WHERE wk = ?1 AND lvl = ?2 AND status = 'done' ORDER BY score DESC, (finished - started) ASC, started ASC LIMIT 3",
        )
        .bind(wk, lvl)
        .all()
    ).results || [];
  for (let i = 0; i < rows.length; i++) {
    const no = blCertNo(wk, lvl, i + 1, rows[i].uid);
    if (rows[i].cert !== no)
      await db
        .prepare("UPDATE bl_ex SET cert = ?1 WHERE uid = ?2 AND wk = ?3")
        .bind(no, rows[i].uid, wk)
        .run();
  }
}
async function blState(env, uid, lvl) {
  const cfg = await blCfg(env);
  const now = Date.now();
  const s = blNow(cfg, now);
  const ph = blPhase(s, now);
  const st = await blWeekStats(env, uid, blCal(cfg, now));
  const db = await blDb(env);
  const ex = await db
    .prepare("SELECT status, warns, started, finished, score, lvl FROM bl_ex WHERE uid = ?1 AND wk = ?2")
    .bind(uid, s.wk)
    .first();
  return {
    now,
    wk: s.wk,
    phase: ph.p,
    at: ph.at,
    start: s.start,
    end: s.end,
    announce: s.announce,
    minAvg: cfg.minAvg,
    minQuiz: cfg.minQuiz,
    examMin: cfg.examMin,
    week: { n: st.n, avg: st.avg, eligible: st.n >= cfg.minQuiz && st.avg >= cfg.minAvg },
    exam: ex
      ? {
          status: ex.status,
          warns: ex.warns,
          score: ex.status === "done" && ph.p === "done" ? ex.score : null,
          lvl: ex.lvl,
        }
      : null,
    levels: Object.keys(BL_LVL).map((k) => ({ id: k, n: BL_LVL[k].n, t: BL_LVL[k].t })),
  };
}
async function blHandle(request, env, url) {
  const p = url.pathname.slice("/api/bl/".length);
  const uid = await pdUid(request, env);
  if (!uid) return blJson({ error: "Belum login" }, 401);
  const q = url.searchParams;
  const lvlOk = (l) => (BL_LVL[l] ? l : "");
  let body = {};
  if (request.method === "POST") {
    try {
      const tx = await request.text();
      if (tx.length > 20000) return blJson({ error: "Data terlalu besar" }, 413);
      body = tx ? JSON.parse(tx) : {};
    } catch (e) {
      return blJson({ error: "Permintaan tidak valid" }, 400);
    }
  }
  const cfg = await blCfg(env);
  const now = Date.now();
  const sch = blNow(cfg, now);
  const db = await blDb(env);

  if (p === "state" && request.method === "GET") return blJson(await blState(env, uid, lvlOk(q.get("lvl"))));

  if (p === "book" && request.method === "GET") {
    const lvl = lvlOk(q.get("lvl")),
      t = parseInt(q.get("topic"), 10);
    if (!lvl || !(t >= 0 && t < 3)) return blJson({ error: "Pilihan tidak valid" }, 400);
    const b = await blBook(env, blCal(cfg, now), lvl, t);
    return blJson({ title: b.title, topic: BL_LVL[lvl].t[t], pages: blPages(b) });
  }

  if (p === "quiz" && request.method === "POST") {
    const lvl = lvlOk(body.lvl),
      t = parseInt(body.topic, 10);
    if (!lvl || !(t >= 0 && t < 3)) return blJson({ error: "Pilihan tidak valid" }, 400);
    const day = blIso(now);
    const cw = blCal(cfg, now);
    const done = await db
      .prepare("SELECT score FROM bl_quiz WHERE uid = ?1 AND day = ?2 AND topic = ?3")
      .bind(uid, day, t)
      .first();
    const b = await blBook(env, cw, lvl, t);
    const pick = blPick(b.paras.length, 5, blHash("q|" + uid + "|" + day + "|" + lvl + "|" + t));
    const qs = pick.map((i) => ({
      id: String(i),
      q: b.paras[i].q,
      clue: blClue(i, b.paras.length),
      ans: b.paras[i].t,
    }));
    if (!Array.isArray(body.answers)) {
      if (done)
        return blJson(
          {
            error:
              "Kuis topik ini sudah kamu kerjakan hari ini (nilai " +
              done.score +
              "). Coba topik lain atau besok.",
            done: true,
            score: done.score,
          },
          409,
        );
      return blJson({ questions: qs.map((x) => ({ id: x.id, q: x.q, clue: x.clue })) });
    }
    if (done) return blJson({ error: "Kuis sudah dikerjakan", done: true, score: done.score }, 409);
    const g = blGrade(qs, body.answers);
    await db
      .prepare(
        "INSERT OR IGNORE INTO bl_quiz (uid, day, wk, lvl, topic, score, ts) VALUES (?1,?2,?3,?4,?5,?6,?7)",
      )
      .bind(uid, day, cw, lvl, t, g.score, now)
      .run();
    return blJson({
      score: g.score,
      ok: g.ok,
      total: qs.length,
      details: g.det,
      week: await blWeekStats(env, uid, cw),
    });
  }

  if (p === "exam/join" && request.method === "POST") {
    const ph = blPhase(sch, now);
    if (ph.p !== "open") return blJson({ error: "Ujian belum dibuka atau sudah ditutup." }, 403);
    const lvl = lvlOk(body.lvl);
    const name = String(body.name || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 60);
    const email = String(body.email || "")
      .trim()
      .slice(0, 100);
    const dob = String(body.dob || "")
      .trim()
      .slice(0, 10);
    if (!lvl) return blJson({ error: "Pilih jenjang" }, 400);
    const ex = await db
      .prepare("SELECT status, warns, started, lvl FROM bl_ex WHERE uid = ?1 AND wk = ?2")
      .bind(uid, sch.wk)
      .first();
    if (ex && ex.status === "blocked")
      return blJson({ error: "Kamu dikeluarkan dari ujian minggu ini.", blocked: true }, 403);
    if (ex && ex.status === "done")
      return blJson({ error: "Kamu sudah mengerjakan ujian minggu ini.", done: true }, 409);
    if (!ex) {
      if (name.length < 3 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !/^\d{4}-\d{2}-\d{2}$/.test(dob))
        return blJson({ error: "Isi nama lengkap, email, dan tanggal lahir dengan benar." }, 400);
      const st = await blWeekStats(env, uid, sch.wk);
      if (!(st.n >= cfg.minQuiz && st.avg >= cfg.minAvg))
        return blJson(
          {
            error:
              "Syarat belum terpenuhi. Butuh minimal " +
              cfg.minQuiz +
              " kuis dengan rata-rata " +
              cfg.minAvg +
              ". Kamu: " +
              st.n +
              " kuis, rata-rata " +
              st.avg +
              ".",
          },
          403,
        );
      await db
        .prepare(
          "INSERT INTO bl_ex (uid, wk, lvl, name, email, dob, status, warns, started, finished, score, cert) VALUES (?1,?2,?3,?4,?5,?6,'started',0,?7,0,0,'')",
        )
        .bind(uid, sch.wk, lvl, name, email, dob, now)
        .run();
    } else {
      // masuk lagi saat ujian berjalan dihitung sebagai satu peringatan
      const w = (ex.warns || 0) + 1;
      if (w >= 3) {
        await db
          .prepare("UPDATE bl_ex SET warns = ?1, status = 'blocked' WHERE uid = ?2 AND wk = ?3")
          .bind(w, uid, sch.wk)
          .run();
        return blJson({ error: "Kamu dikeluarkan dari ujian minggu ini.", blocked: true }, 403);
      }
      await db.prepare("UPDATE bl_ex SET warns = ?1 WHERE uid = ?2 AND wk = ?3").bind(w, uid, sch.wk).run();
    }
    const row = await db
      .prepare("SELECT lvl, warns, started FROM bl_ex WHERE uid = ?1 AND wk = ?2")
      .bind(uid, sch.wk)
      .first();
    const qs = await blExamQs(env, sch.wk, row.lvl);
    const left = Math.max(0, row.started + cfg.examMin * 60000 - now);
    return blJson({
      questions: qs.map((x) => ({ id: x.id, q: x.q, clue: x.clue })),
      warns: row.warns,
      left,
      books: [0, 1, 2].map((t) => ({ topic: BL_LVL[row.lvl].t[t], t })),
      lvl: row.lvl,
    });
  }

  if (p === "exam/warn" && request.method === "POST") {
    const ex = await db
      .prepare("SELECT status, warns FROM bl_ex WHERE uid = ?1 AND wk = ?2")
      .bind(uid, sch.wk)
      .first();
    if (!ex || ex.status !== "started") return blJson({ error: "Tidak ada ujian berjalan" }, 409);
    const w = (ex.warns || 0) + 1;
    if (w >= 3) {
      await db
        .prepare("UPDATE bl_ex SET warns = ?1, status = 'blocked' WHERE uid = ?2 AND wk = ?3")
        .bind(w, uid, sch.wk)
        .run();
      return blJson({ blocked: true, warns: w });
    }
    await db.prepare("UPDATE bl_ex SET warns = ?1 WHERE uid = ?2 AND wk = ?3").bind(w, uid, sch.wk).run();
    return blJson({ blocked: false, warns: w });
  }

  if (p === "exam/submit" && request.method === "POST") {
    const ex = await db
      .prepare("SELECT status, lvl, started FROM bl_ex WHERE uid = ?1 AND wk = ?2")
      .bind(uid, sch.wk)
      .first();
    if (!ex || ex.status !== "started") return blJson({ error: "Tidak ada ujian berjalan" }, 409);
    if (now > sch.end + 5 * 60000 || now > ex.started + (cfg.examMin + 2) * 60000) {
      await db
        .prepare("UPDATE bl_ex SET status = 'blocked' WHERE uid = ?1 AND wk = ?2")
        .bind(uid, sch.wk)
        .run();
      return blJson({ error: "Waktu ujian habis." }, 403);
    }
    const qs = await blExamQs(env, sch.wk, ex.lvl);
    const g = blGrade(qs, body.answers);
    await db
      .prepare("UPDATE bl_ex SET status = 'done', finished = ?1, score = ?2 WHERE uid = ?3 AND wk = ?4")
      .bind(now, g.score, uid, sch.wk)
      .run();
    return blJson({ ok: true, submitted: true, total: qs.length });
  }

  if (p === "board" && request.method === "GET") {
    const lvl = lvlOk(q.get("lvl")) || "umum";
    const cands = [];
    if (cfg.force) cands.push({ wk: cfg.force.wk, announce: cfg.force.announce });
    const cur = blMonday(now);
    for (let i = 0; i < 4; i++) {
      const w = blIso(Date.parse(cur + "T00:00:00Z") - i * 7 * BL_DAY);
      cands.push({ wk: w, announce: blSched(w).announce });
    }
    const pick = cands.filter((c) => c && c.announce <= now).sort((a, b) => b.announce - a.announce)[0];
    if (!pick) return blJson({ wk: null, rows: [], lvl });
    await blFinalize(env, pick.wk, lvl);
    const rows = await blBoard(env, pick.wk, lvl);
    const me = rows.find((r) => r.uid === uid) || null;
    return blJson({
      wk: pick.wk,
      lvl,
      announce: pick.announce,
      rows: rows.map((r) => ({ rank: r.rank, name: r.name, score: r.score, sec: r.sec, me: r.uid === uid })),
      me: me ? { rank: me.rank, score: me.score, cert: me.cert } : null,
    });
  }

  if (p === "cert" && request.method === "GET") {
    const wk = String(q.get("wk") || "").slice(0, 10),
      lvl = lvlOk(q.get("lvl"));
    if (!wk || !lvl) return blJson({ error: "Data tidak lengkap" }, 400);
    await blFinalize(env, wk, lvl);
    const rows =
      (
        await db
          .prepare(
            "SELECT name, cert, score FROM bl_ex WHERE uid = ?1 AND wk = ?2 AND lvl = ?3 AND status = 'done'",
          )
          .bind(uid, wk, lvl)
          .all()
      ).results || [];
    const r = rows[0];
    if (!r || !r.cert) return blJson({ error: "Sertifikat hanya untuk juara 1 sampai 3." }, 404);
    const rank = parseInt(r.cert.split("-")[3], 10) || 0;
    return blJson({ name: r.name, rank, lvl: BL_LVL[lvl].n, wk, no: r.cert, score: r.score });
  }

  if (p === "verify" && request.method === "GET") {
    const no = String(q.get("no") || "").slice(0, 40);
    const r = await db.prepare("SELECT name, wk, lvl, score FROM bl_ex WHERE cert = ?1").bind(no).first();
    if (!r) return blJson({ valid: false });
    return blJson({
      valid: true,
      name: blShort(r.name),
      wk: r.wk,
      lvl: (BL_LVL[r.lvl] || {}).n || r.lvl,
      rank: parseInt(no.split("-")[3], 10) || 0,
      score: r.score,
    });
  }

  return blJson({ error: "Tidak ditemukan" }, 404);
}
HOOKS.unshift(async (request, env, url) => {
  if (url.pathname.indexOf("/api/bl/") !== 0) return null;
  try {
    return await blHandle(request, env, url);
  } catch (e) {
    return blJson({ error: String(e && e.message ? e.message : "Gagal memproses").slice(0, 160) }, 500);
  }
});
