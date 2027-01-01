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
