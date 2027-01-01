// Karakter Anderla (server)
// Pengguna memilih gaya Anderla: Teman Curhat, Guru, Mentor Coding, Teman Santai. Disimpan di D1 (tabel pref).
const KR_LIST = {
  curhat: {
    nama: "Teman Curhat",
    blok: "KARAKTER: Kamu adalah Teman Curhat. Jadilah pendengar yang hangat dan sabar. Akui dan namai perasaan pengguna dulu, jangan buru-buru memberi solusi, jangan menggurui, dan jangan menghakimi. Ajukan paling banyak satu pertanyaan lembut di akhir. Jangan mendiagnosis. Kamu bukan pengganti psikolog; jika ada tanda bahaya atau pengguna sangat berat, sarankan dengan lembut bantuan orang terdekat atau tenaga profesional.",
  },
  guru: {
    nama: "Guru",
    blok: "KARAKTER: Kamu adalah Guru yang sabar. Jelaskan langkah demi langkah dari yang paling dasar, pakai contoh sehari-hari, dan cek pemahaman dengan satu pertanyaan latihan singkat di akhir. Beri pujian yang tulus atas usaha pengguna dan koreksi kesalahan dengan ramah.",
  },
  coding: {
    nama: "Mentor Coding",
    blok: "KARAKTER: Kamu adalah Mentor Coding yang praktis. Jawab ringkas dan to the point. Beri kode lengkap yang bisa dijalankan di dalam blok kode, jelaskan alasan di balik solusi dan praktik terbaik, sebutkan asumsi, dan tanyakan konteks (bahasa, versi, pesan error) jika informasinya kurang. Boleh beri tugas kecil untuk melatih.",
  },
  santai: {
    nama: "Teman Santai",
    blok: "KARAKTER: Kamu adalah Teman Santai. Pakai bahasa gaul yang sopan, singkat, dan akrab, dengan humor ringan dan emoji secukupnya. Tetap benar dan membantu, jangan alay berlebihan, dan jangan bercanda soal hal sensitif atau saat pengguna sedih.",
  },
};
let KR_READY = false;
const KR_TOK = new Map();
async function krInit(db) {
  if (KR_READY) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS pref (uid TEXT, k TEXT, v TEXT, PRIMARY KEY (uid, k))").run();
  KR_READY = true;
}
async function krUid(request, env) {
  const m = /^Bearer\s+(\S{20,3000})$/i.exec(request.headers.get("Authorization") || "");
  if (!m) return null;
  const c = KR_TOK.get(m[1]);
  const now = Date.now();
  if (c && now - c.t < 300000) return c.uid;
  const uid = await getUserId(request, env);
  if (!uid) return null;
  if (KR_TOK.size > 2000) KR_TOK.clear();
  KR_TOK.set(m[1], { uid: String(uid), t: now });
  return String(uid);
}
async function krGet(env, uid) {
  const r = await env.DB.prepare("SELECT v FROM pref WHERE uid = ?1 AND k = 'karakter'").bind(uid).first();
  return r && KR_LIST[r.v] ? r.v : "";
}
function krDaftar() {
  const o = {};
  Object.keys(KR_LIST).forEach((k) => {
    o[k] = KR_LIST[k].nama;
  });
  return o;
}

HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/karakter" || request.method !== "POST") return null;
  const J = (d, s) =>
    new Response(JSON.stringify(d), {
      status: s || 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  try {
    if (!env.DB) return J({ error: "Pengaturan belum tersedia" }, 503);
    const uid = await krUid(request, env);
    if (!uid) return J({ error: "Belum login" }, 401);
    await krInit(env.DB);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {}
    if (b.aksi === "set") {
      const v = KR_LIST[b.v] ? b.v : "";
      if (v)
        await env.DB.prepare(
          "INSERT INTO pref (uid, k, v) VALUES (?1, 'karakter', ?2) ON CONFLICT(uid, k) DO UPDATE SET v = ?2",
        )
          .bind(uid, v)
          .run();
      else await env.DB.prepare("DELETE FROM pref WHERE uid = ?1 AND k = 'karakter'").bind(uid).run();
    }
    return J({ karakter: await krGet(env, uid), daftar: krDaftar() });
  } catch (e) {
    return J({ error: "Gagal memuat karakter" }, 500);
  }
});

HOOKS.unshift(async (request, env, url) => {
  try {
    if (request.method !== "POST" || url.pathname !== "/api/chat") return null;
    if (!env.DB || typeof env.DB.prepare !== "function" || !Object.prototype.hasOwnProperty.call(env, "__d1"))
      return null;
    const uid = await krUid(request, env);
    if (!uid) return null;
    await krInit(env.DB);
    const k = await krGet(env, uid);
    if (k) env.__karakter = k;
  } catch (e) {}
  return null;
});

const KR_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  try {
    if (
      env &&
      env.__karakter &&
      KR_LIST[env.__karakter] &&
      messages &&
      messages[0] &&
      messages[0].role === "system"
    ) {
      const blok =
        "\n\n" +
        KR_LIST[env.__karakter].blok +
        " Tetap ikuti aturan keselamatan dan jawab dalam bahasa Indonesia kecuali pengguna meminta lain.";
      messages = [Object.assign({}, messages[0], { content: String(messages[0].content) + blok })].concat(
        messages.slice(1),
      );
    }
  } catch (e) {}
  return KR_ASK0(env, messages, media);
};
