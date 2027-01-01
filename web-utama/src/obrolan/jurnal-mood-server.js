// Jurnal mood (server)
// Pengguna mencatat suasana hati harian (skor 1-5 + catatan singkat). Disimpan di D1 (tabel mood).
// Kalau hari ini skornya rendah, Anderla diminta lebih hangat saat membalas chat.
let MD_READY = false;
const MD_TOK = new Map();
async function mdInit(db) {
  if (MD_READY) return;
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS mood (uid TEXT, day TEXT, skor INTEGER, catatan TEXT, at INTEGER, PRIMARY KEY (uid, day))",
    )
    .run();
  MD_READY = true;
}
async function mdUid(request, env) {
  const m = /^Bearer\s+(\S{20,3000})$/i.exec(request.headers.get("Authorization") || "");
  if (!m) return null;
  const c = MD_TOK.get(m[1]);
  const now = Date.now();
  if (c && now - c.t < 300000) return c.uid;
  const uid = await getUserId(request, env);
  if (!uid) return null;
  if (MD_TOK.size > 2000) MD_TOK.clear();
  MD_TOK.set(m[1], { uid: String(uid), t: now });
  return String(uid);
}
function mdGeser(day, n) {
  const p = String(day).split("-");
  const d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
async function mdRingkas(env, uid) {
  const hari = todayWITA();
  const r = await env.DB.prepare(
    "SELECT day, skor, catatan FROM mood WHERE uid = ?1 AND day >= ?2 ORDER BY day DESC",
  )
    .bind(uid, mdGeser(hari, -59))
    .all();
  const rows = (r && r.results) || [];
  const peta = {};
  rows.forEach((x) => {
    peta[x.day] = x;
  });
  let streak = 0;
  let d = peta[hari] ? hari : mdGeser(hari, -1);
  while (peta[d]) {
    streak++;
    d = mdGeser(d, -1);
  }
  let jml = 0,
    n = 0;
  for (let i = 0; i < 14; i++) {
    const x = peta[mdGeser(hari, -i)];
    if (x) {
      jml += x.skor;
      n++;
    }
  }
  const ht = peta[hari];
  return {
    hari: hari,
    hari_ini: ht ? { skor: ht.skor, catatan: ht.catatan || "" } : null,
    riwayat: rows.slice(0, 30).map((x) => ({ day: x.day, skor: x.skor, catatan: x.catatan || "" })),
    streak: streak,
    rata: n ? Math.round((jml / n) * 10) / 10 : 0,
  };
}

HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/mood" || request.method !== "POST") return null;
  const J = (d, s) =>
    new Response(JSON.stringify(d), {
      status: s || 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  try {
    if (!env.DB) return J({ error: "Jurnal belum tersedia" }, 503);
    const uid = await mdUid(request, env);
    if (!uid) return J({ error: "Belum login" }, 401);
    await mdInit(env.DB);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {}
    if (b.aksi === "simpan") {
      const skor = Math.floor(Number(b.skor));
      if (!(skor >= 1 && skor <= 5)) return J({ error: "Skor tidak valid" }, 400);
      const cat = String(b.catatan || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 200);
      const hari = todayWITA();
      const lama = await env.DB.prepare("SELECT catatan FROM mood WHERE uid = ?1 AND day = ?2")
        .bind(uid, hari)
        .first();
      const isi = b.catatan == null && lama ? lama.catatan || "" : cat;
      await env.DB.prepare(
        "INSERT INTO mood (uid, day, skor, catatan, at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(uid, day) DO UPDATE SET skor = ?3, catatan = ?4, at = ?5",
      )
        .bind(uid, hari, skor, isi, Date.now())
        .run();
    } else if (b.aksi === "hapus_semua") {
      await env.DB.prepare("DELETE FROM mood WHERE uid = ?1").bind(uid).run();
    }
    return J(await mdRingkas(env, uid));
  } catch (e) {
    return J({ error: "Gagal memuat jurnal" }, 500);
  }
});

HOOKS.unshift(async (request, env, url) => {
  try {
    if (request.method !== "POST" || url.pathname !== "/api/chat") return null;
    if (!env.DB || typeof env.DB.prepare !== "function" || !Object.prototype.hasOwnProperty.call(env, "__d1"))
      return null;
    const uid = await mdUid(request, env);
    if (!uid) return null;
    await mdInit(env.DB);
    const x = await env.DB.prepare("SELECT skor FROM mood WHERE uid = ?1 AND day = ?2")
      .bind(uid, todayWITA())
      .first();
    if (x && x.skor <= 2) env.__moodRendah = true;
  } catch (e) {}
  return null;
});

const MD_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  try {
    if (env && env.__moodRendah && messages && messages[0] && messages[0].role === "system") {
      const blok =
        "\n\nCATATAN SUASANA HATI: Hari ini pengguna mencatat suasana hatinya kurang baik. Balaslah dengan lebih hangat, sabar, dan tidak menggurui. Jangan menyebut jurnal atau skor kecuali pengguna membahasnya.";
      messages = [Object.assign({}, messages[0], { content: String(messages[0].content) + blok })].concat(
        messages.slice(1),
      );
    }
  } catch (e) {}
  return MD_ASK0(env, messages, media);
};
