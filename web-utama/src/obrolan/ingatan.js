// Ingatan Anderla
// Anderla mengingat hal yang pengguna sampaikan (nama, hobi, sekolah/kerja, atau "ingat bahwa ...").
// Disimpan di D1 (tabel memori). Pengguna bisa melihat, menghapus, atau mematikan lewat menu / perintah chat.
// Tidak menyimpan pesan krisis, sandi, OTP, kartu, atau deretan angka panjang. Butuh binding D1 "DB".
const MM_TOK = new Map();
let MM_READY = false;
const MM_MAX = 30;
const MM_SENS =
  /(\d[\d .-]{8,}\d|password|kata sandi|sandi|\botp\b|kartu kredit|\bpin\b|\bcvv\b|nomor rekening)/i;
const MM_STOP = [
  "ya",
  "aja",
  "dong",
  "deh",
  "nih",
  "kok",
  "sih",
  "tapi",
  "dan",
  "yang",
  "mau",
  "lagi",
  "itu",
  "kalau",
  "karena",
  "soalnya",
];

async function mmInit(db) {
  if (MM_READY) return;
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS memori (id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT, k TEXT, teks TEXT, at INTEGER)",
    )
    .run();
  await db.prepare("CREATE INDEX IF NOT EXISTS memori_uid ON memori (uid)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS memori_set (uid TEXT PRIMARY KEY, mati INTEGER)").run();
  MM_READY = true;
}
async function mmUid(request, env) {
  const m = /^Bearer\s+(\S{20,3000})$/i.exec(request.headers.get("Authorization") || "");
  if (!m) return null;
  const hitc = MM_TOK.get(m[1]);
  const now = Date.now();
  if (hitc && now - hitc.t < 300000) return hitc.uid;
  const uid = await getUserId(request, env);
  if (!uid) return null;
  if (MM_TOK.size > 2000) MM_TOK.clear();
  MM_TOK.set(m[1], { uid: String(uid), t: now });
  return String(uid);
}
function mmHash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
function mmCap(s) {
  return String(s || "")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
function mmCut(x) {
  return String(x || "")
    .split(/\s(?:dan|tapi|karena|soalnya|terus|lalu|jadi|kalau|sambil)\s/)[0]
    .trim();
}
function mmFacts(text) {
  const out = [];
  const raw = String(text || "").trim();
  const t = raw.toLowerCase().replace(/\s+/g, " ");
  if (!t || t.length > 400 || MM_SENS.test(t)) return out;
  let m = /^(?:tolong |coba |kamu )?(?:ingat|ingatlah)(?: bahwa| kalau| ya| ini)?[:,]? (.{3,200})$/.exec(t);
  if (m) {
    const iv = m[1].replace(/\b(aku|saya|gue|gw)\b/g, "pengguna");
    out.push({ k: "i:" + mmHash(iv), teks: iv.charAt(0).toUpperCase() + iv.slice(1) });
    return out;
  }
  m =
    /\b(?:namaku|nama (?:aku|saya|gue|gw|ku)(?: adalah| itu)?|panggil (?:aku|saya|gue|gw)(?: dengan)?|(?:aku|saya) dipanggil)\s+([a-z][a-z' -]{1,30})/.exec(
      t,
    );
  if (m) {
    const ws = m[1].trim().split(" ").filter(Boolean);
    const keep = [];
    for (const w of ws) {
      if (MM_STOP.indexOf(w) >= 0 || keep.length >= 2) break;
      keep.push(w);
    }
    if (keep.length) out.push({ k: "nama", teks: "Nama panggilan pengguna: " + mmCap(keep.join(" ")) });
  }
  if (t.length <= 160) {
    m =
      /\b(?:aku|saya|gue|gw)\s+(sekolah|kuliah|kerja|bekerja|tinggal)\s+(di|sebagai)\s+([^.,!?\n]{2,50})/.exec(
        t,
      );
    if (m) out.push({ k: "k:" + m[1], teks: "Pengguna " + m[1] + " " + m[2] + " " + mmCut(m[3]) });
    m = /\b(?:aku|saya|gue|gw)\s+(suka|hobi|gemar|senang)\s+([^.,!?\n]{2,50})/.exec(t);
    if (m && !/^(banget|sekali|bingung|lupa)/.test(m[2]))
      out.push({ k: "s:" + mmHash(mmCut(m[2])), teks: "Pengguna " + m[1] + " " + mmCut(m[2]) });
    m = /\b(?:umurku|usiaku|umur aku|aku berumur)\s+(\d{1,2})\b/.exec(t);
    if (m) out.push({ k: "umur", teks: "Umur pengguna: " + m[1] + " tahun" });
  }
  return out;
}
async function mmList(env, uid) {
  const r = await env.DB.prepare(
    "SELECT id, teks FROM memori WHERE uid = ?1 ORDER BY at DESC, id DESC LIMIT " + MM_MAX,
  )
    .bind(uid)
    .all();
  return (r && r.results) || [];
}
async function mmOn(env, uid) {
  const r = await env.DB.prepare("SELECT mati FROM memori_set WHERE uid = ?1").bind(uid).first();
  return !(r && r.mati);
}
async function mmSave(env, uid, facts) {
  const now = Math.floor(Date.now() / 1000);
  for (const f of facts) {
    await env.DB.prepare("DELETE FROM memori WHERE uid = ?1 AND k = ?2").bind(uid, f.k).run();
    await env.DB.prepare("INSERT INTO memori (uid, k, teks, at) VALUES (?1, ?2, ?3, ?4)")
      .bind(uid, f.k, f.teks.slice(0, 200), now)
      .run();
  }
  await env.DB.prepare(
    "DELETE FROM memori WHERE uid = ?1 AND id NOT IN (SELECT id FROM memori WHERE uid = ?1 ORDER BY at DESC, id DESC LIMIT " +
      MM_MAX +
      ")",
  )
    .bind(uid)
    .run();
}
function mmCmd(t) {
  t = String(t || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  if (t.length > 120) return null;
  if (
    /(lupakan semua|hapus semua ingatan|hapus ingatanmu tentang (aku|saya)|hapus semua yang kamu ingat)/.test(
      t,
    )
  )
    return { c: "hapus" };
  let m = /^lupakan (?!semua)(.{2,60})$/.exec(t);
  if (m) return { c: "lupa", x: m[1] };
  if (/(matikan|nonaktifkan) (fitur )?ingatan/.test(t)) return { c: "off" };
  if (/(nyalakan|aktifkan) (fitur )?ingatan/.test(t)) return { c: "on" };
  if (
    /(apa (yang )?kamu ingat|ingatanmu|kamu ingat apa|apa saja yang kamu ingat).{0,25}(aku|saya|ku\b)/.test(
      t,
    ) ||
    /^apa yang kamu ingat/.test(t)
  )
    return { c: "lihat" };
  return null;
}

HOOKS.unshift(async (request, env, url) => {
  try {
    if (request.method !== "POST" || url.pathname !== "/api/chat") return null;
    if (!env.DB || typeof env.DB.prepare !== "function" || !Object.prototype.hasOwnProperty.call(env, "__d1"))
      return null;
    let body;
    try {
      body = await request.clone().json();
    } catch (e) {
      return null;
    }
    const msg = String((body && body.message) || "").trim();
    if (!msg) return null;
    const uid = await mmUid(request, env);
    if (!uid) return null;
    await mmInit(env.DB);
    const cmd = mmCmd(msg);
    if (cmd) {
      let r = "";
      if (cmd.c === "hapus") {
        await env.DB.prepare("DELETE FROM memori WHERE uid = ?1").bind(uid).run();
        r = "Beres, semua yang aku ingat tentang kamu sudah kulupakan.";
      } else if (cmd.c === "lupa") {
        const like = "%" + cmd.x.replace(/[%_]/g, "") + "%";
        await env.DB.prepare("DELETE FROM memori WHERE uid = ?1 AND lower(teks) LIKE ?2")
          .bind(uid, like)
          .run();
        r = 'Oke, hal yang berkaitan dengan "' + cmd.x + '" sudah kulupakan.';
      } else if (cmd.c === "off") {
        await env.DB.prepare(
          "INSERT INTO memori_set (uid, mati) VALUES (?1, 1) ON CONFLICT(uid) DO UPDATE SET mati = 1",
        )
          .bind(uid)
          .run();
        r =
          'Oke, fitur ingatan kumatikan. Aku tidak akan menyimpan atau memakai ingatan tentang kamu. Bilang "nyalakan ingatan" kalau mau diaktifkan lagi.';
      } else if (cmd.c === "on") {
        await env.DB.prepare(
          "INSERT INTO memori_set (uid, mati) VALUES (?1, 0) ON CONFLICT(uid) DO UPDATE SET mati = 0",
        )
          .bind(uid)
          .run();
        r = "Siap, fitur ingatan kunyalakan lagi.";
      } else {
        const items = await mmList(env, uid);
        r = items.length
          ? "Ini yang kuingat tentang kamu:\n" +
            items.map((x) => "- " + x.teks).join("\n") +
            '\n\nBilang "lupakan ..." kalau ada yang mau kuhapus.'
          : 'Aku belum mengingat apa-apa tentang kamu. Coba bilang "ingat bahwa ..." atau sebut namamu.';
      }
      env.__memReply = r;
      return null;
    }
    if (!(await mmOn(env, uid))) return null;
    const krisis = typeof sfKrisis === "function" && sfKrisis(msg);
    if (!krisis) {
      const facts = mmFacts(msg);
      if (facts.length) await mmSave(env, uid, facts);
    }
    const items = await mmList(env, uid);
    if (items.length) env.__mem = items.map((x) => "- " + x.teks).join("\n");
  } catch (e) {}
  return null;
});

const MM_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  try {
    if (env && env.__memReply) return { reply: String(env.__memReply), provider: "ingatan" };
    if (env && env.__mem && messages && messages[0] && messages[0].role === "system") {
      const blok =
        "\n\nYang kamu ketahui tentang pengguna ini (dari ingatanmu). Pakai secara natural, misalnya menyapa dengan namanya. Jangan membacakan daftar ini dan jangan mengungkit hal pribadi kalau tidak relevan:\n" +
        env.__mem;
      messages = [Object.assign({}, messages[0], { content: String(messages[0].content) + blok })].concat(
        messages.slice(1),
      );
    }
  } catch (e) {}
  return MM_ASK0(env, messages, media);
};

HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/memori" || request.method !== "POST") return null;
  const J = (d, s) =>
    new Response(JSON.stringify(d), {
      status: s || 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  try {
    if (!env.DB) return J({ error: "Fitur ingatan belum tersedia" }, 503);
    const uid = await mmUid(request, env);
    if (!uid) return J({ error: "Belum login" }, 401);
    await mmInit(env.DB);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {}
    const a = String(b.aksi || "");
    if (a === "hapus" && Number.isInteger(b.id))
      await env.DB.prepare("DELETE FROM memori WHERE uid = ?1 AND id = ?2").bind(uid, b.id).run();
    else if (a === "hapus_semua") await env.DB.prepare("DELETE FROM memori WHERE uid = ?1").bind(uid).run();
    else if (a === "off" || a === "on")
      await env.DB.prepare(
        "INSERT INTO memori_set (uid, mati) VALUES (?1, ?2) ON CONFLICT(uid) DO UPDATE SET mati = ?2",
      )
        .bind(uid, a === "off" ? 1 : 0)
        .run();
    return J({ aktif: await mmOn(env, uid), items: await mmList(env, uid) });
  } catch (e) {
    return J({ error: "Gagal memuat ingatan" }, 500);
  }
});

ADDON.push(`<style id="mm64">
.pn64{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,3,10,.82)}
.pn64 .bx{width:min(94vw,420px);max-height:84vh;overflow:auto;padding:22px 20px;border-radius:26px;border:1px solid var(--line);background:#0b0d18;color:var(--fg)}
[data-theme="light"] .pn64 .bx{background:#fff}
.pn64 h3{font-size:19px;margin-bottom:4px}.pn64 p{font-size:13.5px;color:var(--muted);margin-bottom:12px}
.pn64 .it{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:6px;border-radius:14px;border:1px solid var(--line);font-size:14.5px}
.pn64 .it button{flex:none;width:30px;height:30px;border-radius:50%;border:1px solid var(--line);background:none;color:var(--muted);font-size:16px;cursor:pointer}
.pn64 .btn{width:100%;margin-top:8px}
.pn64 .sw64{display:flex;align-items:center;justify-content:space-between;margin:6px 0 12px;font-size:14.5px}
.pn64 .em{padding:16px 6px;text-align:center;color:var(--muted);font-size:14px}
</style><script>
(function(){
if(window.__mm64)return;window.__mm64=1;
if(!window.AMENU){
window.AMENU=function(label,svg,fn){
var foot=document.querySelector("#drawer .foot"),lo=document.getElementById("logout");
if(!foot)return;
var b=document.createElement("button");b.className="btn ghost rip";b.type="button";b.style.marginBottom="6px";
b.innerHTML=svg+label;
b.onclick=function(){try{if(typeof closeDrawer==="function")closeDrawer()}catch(e){}fn()};
foot.insertBefore(b,lo||null)};
}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
async function call(b){
var t=await token();
var r=await fetch("/api/memori",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(b||{})});
var d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal");return d}
function buka(){
var o=document.createElement("div");o.className="pn64";
o.innerHTML='<div class="bx"><h3>Ingatan Anderla</h3><p>Hal yang Anderla ingat tentang kamu supaya obrolan terasa lebih personal. Kamu bisa menghapusnya kapan saja.</p>'
+'<div class="sw64"><span>Ingatan aktif</span><button class="sw" id="sw64" role="switch" aria-checked="true" aria-label="Ingatan aktif"><i></i></button></div>'
+'<div id="ls64"><div class="em">Memuat...</div></div>'
+'<button class="btn ghost rip" id="ha64" type="button">Hapus semua ingatan</button><button class="btn ghost rip" id="x64" type="button">Tutup</button></div>';
document.body.appendChild(o);
function gambar(d){
var sw=document.getElementById("sw64");sw.setAttribute("aria-checked",d.aktif?"true":"false");
var h="";
if(!d.items.length)h='<div class="em">Belum ada yang diingat. Coba bilang: "ingat bahwa ..." atau sebut namamu.</div>';
d.items.forEach(function(x){h+='<div class="it"><span>'+esc(x.teks)+'</span><button type="button" data-id="'+x.id+'" aria-label="Hapus">&times;</button></div>'});
var ls=document.getElementById("ls64");ls.innerHTML=h;
Array.prototype.forEach.call(ls.querySelectorAll("button"),function(b){b.onclick=async function(){try{gambar(await call({aksi:"hapus",id:+b.getAttribute("data-id")}))}catch(e){}}})}
document.getElementById("x64").onclick=function(){o.remove()};
document.getElementById("ha64").onclick=async function(){if(!confirm("Hapus semua ingatan?"))return;try{gambar(await call({aksi:"hapus_semua"}))}catch(e){}};
document.getElementById("sw64").onclick=async function(){var on=this.getAttribute("aria-checked")==="true";try{gambar(await call({aksi:on?"off":"on"}))}catch(e){}};
call({}).then(gambar).catch(function(e){document.getElementById("ls64").innerHTML='<div class="em">'+esc(e.message)+'</div>'})}
window.AMENU("Ingatan Anderla",'<svg viewBox="0 0 24 24" style="width:18px;height:18px;vertical-align:-3px;margin-right:8px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3-1z"/><path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/></svg>',buka);
})();
</script>`);
