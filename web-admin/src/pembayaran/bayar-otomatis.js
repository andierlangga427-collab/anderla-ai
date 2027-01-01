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
