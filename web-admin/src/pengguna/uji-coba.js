// Menu uji coba
// Mengatur masa uji coba akses penuh (hari) yang dibaca worker utama lewat tabel kv di D1 "anderla-db".
async function tr113Read(env) {
  const v = { days: 0, start: 0, end: 0, active: false, left: 0 };
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
  ).run();
  const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'trial'").first();
  if (r && r.v) {
    try {
      const o = JSON.parse(r.v);
      v.days = parseInt(o.days, 10) || 0;
      v.start = Number(o.start) || 0;
      v.end = v.start + v.days * 86400000;
      const now = Date.now();
      if (v.days > 0 && v.start > 0 && v.end > now) {
        v.active = true;
        v.left = Math.ceil((v.end - now) / 86400000);
      }
    } catch (e) {}
  }
  return v;
}
const TR113_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  if (url.pathname === "/api/trial") {
    if (request.method !== "GET" && request.method !== "POST")
      return send({ error: "Metode tidak didukung" }, 405);
    if (request.method !== "GET") {
      if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("tr113:" + (request.headers.get("CF-Connecting-IP") || "x"), 60, 60000))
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
        const days = parseInt(b && b.days, 10);
        if (!(days >= 0 && days <= 365)) return out({ error: "Jumlah hari harus 0 sampai 365" }, 400);
        await env.DB.prepare(
          "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
        ).run();
        if (days === 0) await env.DB.prepare("DELETE FROM kv WHERE k = 'trial'").run();
        else
          await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('trial', ?1, NULL)")
            .bind(JSON.stringify({ days, start: Date.now() }))
            .run();
        await writeLog(env, a.email, "update_trial", { days });
      }
      return out(await tr113Read(env));
    } catch (e) {
      return out({ error: "Gagal memproses: " + String(e && e.message ? e.message : e).slice(0, 120) }, 500);
    }
  }
  return TR113_API0(request, env, url);
};

ADMIN_ADDON.push(`(function(){if(window.__tr113)return;window.__tr113=1;
var IC='<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M8 15h8"/></svg>';
var C="";
C+="#ov113{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:none;align-items:flex-end;justify-content:center}";
C+="#ov113.on{display:flex}";
C+="#ov113 .bx{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#12151c;color:#e8ecf4;border-radius:18px 18px 0 0;padding:18px 18px calc(env(safe-area-inset-bottom) + 24px);box-sizing:border-box;font-family:inherit}";
C+="@media(min-width:700px){#ov113{align-items:center}#ov113 .bx{border-radius:18px}}";
C+="#ov113 h3{margin:0 0 4px;font-size:18px}";
C+="#ov113 p{margin:6px 0 12px;font-size:13px;line-height:1.5;opacity:.8}";
C+="#ov113 .st{padding:12px;border-radius:12px;background:rgba(255,255,255,.06);font-size:14px;line-height:1.5;margin-bottom:14px}";
C+="#ov113 .st.on{background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.5)}";
C+="#ov113 label{display:block;font-size:13px;margin:8px 0 6px}";
C+="#ov113 input{width:100%;height:44px;box-sizing:border-box;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:#0b0d12;color:#fff;padding:0 12px;font-size:16px}";
C+="#ov113 .rw{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}";
C+="#ov113 .rw button,#ov113 .cl{height:44px;border-radius:10px;border:0;font-size:14px;font-weight:700;cursor:pointer}";
C+="#ov113 .go{background:#22c55e;color:#06210f}#ov113 .of{background:#ef4444;color:#fff}";
C+="#ov113 .cl{width:100%;margin-top:12px;background:rgba(255,255,255,.1);color:#e8ecf4}";
C+="#ov113 .ms{margin-top:10px;font-size:13px;min-height:18px}";
var st=document.createElement("style");st.id="css113";st.textContent=C;document.head.appendChild(st);
var ov=null;
function $(i){return document.getElementById(i)}
function fmt(ms){try{return new Date(ms).toLocaleString("id-ID",{timeZone:"Asia/Makassar",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+" WITA"}catch(e){return new Date(ms).toISOString()}}
function msg(t,bad){var m=$("ms113");if(m){m.textContent=t;m.style.color=bad?"#fca5a5":"#86efac"}}
function show(d){
var s=$("st113");if(!s)return;
if(d.error){s.className="st";s.textContent=d.error;return}
if(d.active){s.className="st on";s.textContent="AKTIF: akses penuh untuk semua pengguna. Sisa "+d.left+" hari (dari total "+d.days+" hari). Berakhir "+fmt(d.end)+"."}
else{s.className="st";s.textContent="Tidak aktif. Paket dan kuota berjalan normal."+(d.days>0?" (Masa terakhir sudah berakhir.)":"")}
var i=$("in113");if(i&&d.active&&document.activeElement!==i)i.value=d.days}
function load(){fetch("/api/trial",{credentials:"same-origin"}).then(function(r){return r.json()}).then(show).catch(function(){show({error:"Gagal memuat. Coba lagi."})})}
function save(days){
msg("Menyimpan...",false);
fetch("/api/trial",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-Admin":"1"},body:JSON.stringify({days:days})}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(x){
if(!x.ok||x.j.error){msg(x.j.error||"Gagal menyimpan",true);return}
msg(days===0?"Uji coba dimatikan.":"Tersimpan. Uji coba aktif "+days+" hari mulai sekarang.",false);show(x.j)}).catch(function(){msg("Gagal menyimpan. Coba lagi.",true)})}
function buka(){
if(!ov){
ov=document.createElement("div");ov.id="ov113";
ov.innerHTML='<div class="bx"><h3>Uji Coba (akses penuh)</h3><p>Selama aktif, semua fitur Go dan Plus terbuka untuk semua pengguna, dengan tulisan Uji Coba. Cocok untuk masa pengujian inovasi daerah dan lomba.</p><div class="st" id="st113">Memuat...</div><label for="in113">Lama uji coba (hari)</label><input id="in113" type="number" inputmode="numeric" min="1" max="365" value="30"><div class="rw"><button type="button" class="go" id="go113">Aktifkan</button><button type="button" class="of" id="of113">Matikan</button></div><div class="ms" id="ms113"></div><p>Menekan Aktifkan lagi akan memulai ulang hitungan hari dari sekarang. Kuota harian selama uji coba mengikuti kuota Plus.</p><button type="button" class="cl" id="cl113">Tutup</button></div>';
document.body.appendChild(ov);
ov.onclick=function(e){if(e.target===ov)tutup()};
$("cl113").onclick=tutup;
$("go113").onclick=function(){var n=parseInt($("in113").value,10);if(!(n>=1&&n<=365)){msg("Isi 1 sampai 365 hari",true);return}save(n)};
$("of113").onclick=function(){save(0)}}
ov.classList.add("on");msg("",false);load()}
function tutup(){if(ov)ov.classList.remove("on")}
function pasang(){
var lnc=document.querySelector('.tabs .tb[data-t="lnc"]');
if(lnc&&!document.querySelector('.tabs .tb[data-t="uji"]')){
var b=lnc.cloneNode(false);b.className="tb hid81";b.setAttribute("data-t","uji");b.innerHTML=IC+"Uji Coba";b.onclick=function(e){e.stopPropagation();buka()};
lnc.parentNode.insertBefore(b,lnc.nextSibling)}
var nv=document.querySelector('.nv[data-t="lnc"]');
if(nv&&!document.querySelector('.nv[data-t="uji"]')){
var n=nv.cloneNode(false);n.className="nv";n.setAttribute("data-t","uji");n.innerHTML=IC+"Uji Coba";n.onclick=function(e){e.stopPropagation();buka()};
nv.parentNode.insertBefore(n,nv.nextSibling)}}
pasang();setTimeout(pasang,800);setTimeout(pasang,2000);setTimeout(pasang,4000);
})();`);

ADMIN_ADDON.push(`(function(){if(window.__mk113)return;window.__mk113=1;
var C="";
C+="#mk111,#mk113{position:fixed;right:12px;bottom:92px;z-index:99998;width:52px;height:52px;border-radius:50%;background:#25d366;color:#04210f;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.45);text-decoration:none;display:flex;align-items:center;justify-content:center}";
C+="body{background:radial-gradient(900px 500px at 85% -10%,#2a1b6e 0%,transparent 60%),radial-gradient(800px 500px at -10% 40%,#12306b 0%,transparent 55%),#070a18}";
C+="input{border-radius:14px!important}";
var st=document.createElement("style");st.id="css113b";st.textContent=C;document.head.appendChild(st);
function add(){if(document.getElementById("mk113")||!document.body)return;
var a=document.createElement("a");a.id="mk113";a.href="https://support.anderla-help.my.id/admin";a.target="_blank";a.rel="noopener";a.title="Masukan pengguna";a.setAttribute("aria-label","Masukan pengguna");
a.textContent=String.fromCharCode(9993);document.body.appendChild(a)}
add();setTimeout(add,1000);setTimeout(add,3000);
})();`);
