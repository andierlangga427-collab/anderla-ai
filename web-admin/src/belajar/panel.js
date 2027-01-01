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
