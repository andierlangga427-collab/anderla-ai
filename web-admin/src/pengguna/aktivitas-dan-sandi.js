// Aktivitas, error, lupa sandi dengan OTP
// Kode OTP dibuat dan dikirim oleh Supabase ke email pemilik akun. Admin tidak pernah melihat kodenya.

// Penyambung untuk admin versi lama (tanpa API_HOOKS / ADMIN_ADDON)
const API_HOOKS = [];
const ADMIN_ADDON = [];
function injectAddons(html) {
  if (!ADMIN_ADDON.length) return html;
  const tags = ADMIN_ADDON.map((c) => '<script nonce="__NONCE__">\n' + c + "\n</script>").join("\n");
  return html.replace("</body>", () => tags + "</body>");
}

const ADM63_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if ((p === "/api/lupa" || p === "/api/reset") && request.method === "POST") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    return p === "/api/lupa" ? adm63Lupa(request, env) : adm63Reset(request, env);
  }
  if (p === "/api/aktif" || p === "/api/galat" || p === "/api/otp") {
    if (request.method !== "GET") {
      if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("api:" + (request.headers.get("CF-Connecting-IP") || "x"), 120, 60000))
      return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    for (const hk of API_HOOKS) {
      const hr = await hk(request, env, url, a, out);
      if (hr) return hr;
    }
  }
  return ADM63_API0(request, env, url);
};

async function adm63Lupa(request, env) {
  const c = cfg(env);
  const ip = request.headers.get("CF-Connecting-IP") || "x";
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return send({ error: "Permintaan tidak valid" }, 400);
  }
  const email = String(b.email || "")
    .trim()
    .toLowerCase()
    .slice(0, 120);
  if (!hit("lupa:" + ip, 3, 600000) || !hit("lupae:" + email, 3, 600000))
    return send({ error: "Terlalu banyak permintaan. Coba lagi 10 menit lagi." }, 429);
  const generic = send({ ok: true });
  if (!email || !c.admins.includes(email)) return generic;
  try {
    await fetch(c.url + "/auth/v1/recover", {
      method: "POST",
      headers: { apikey: c.anon, "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    await writeLog(env, email, "minta_kode_reset", null);
  } catch (e) {}
  return generic;
}

async function adm63Reset(request, env) {
  const c = cfg(env);
  const ip = request.headers.get("CF-Connecting-IP") || "x";
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return send({ error: "Permintaan tidak valid" }, 400);
  }
  const email = String(b.email || "")
    .trim()
    .toLowerCase()
    .slice(0, 120);
  const kode = String(b.kode || "").replace(/\s+/g, "");
  const sandi = String(b.sandi || "");
  if (!hit("reset:" + ip, 6, 600000) || !hit("resete:" + email, 6, 600000))
    return send({ error: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." }, 429);
  const bad = send({ error: "Kode salah atau sudah kedaluwarsa" }, 400);
  if (!email || !c.admins.includes(email) || !/^[0-9]{6,10}$/.test(kode)) return bad;
  if (sandi.length < 10 || sandi.length > 100)
    return send({ error: "Kata sandi baru minimal 10 karakter" }, 400);
  try {
    const v = await fetch(c.url + "/auth/v1/verify", {
      method: "POST",
      headers: { apikey: c.anon, "Content-Type": "application/json" },
      body: JSON.stringify({ type: "recovery", email, token: kode }),
    });
    if (!v.ok) {
      await writeLog(env, email, "reset_gagal", null);
      return bad;
    }
    const d = await v.json();
    if (!d || !d.access_token) return bad;
    const u = await fetch(c.url + "/auth/v1/user", {
      method: "PUT",
      headers: {
        apikey: c.anon,
        Authorization: "Bearer " + d.access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: sandi }),
    });
    if (!u.ok) {
      let m = "";
      try {
        const j = await u.json();
        m = j.msg || j.message || "";
      } catch (e) {}
      return send(
        {
          error: /different/i.test(m)
            ? "Kata sandi baru harus berbeda dari yang lama"
            : "Kata sandi baru ditolak. Coba yang lebih kuat.",
        },
        400,
      );
    }
    await writeLog(env, email, "reset_sandi", null);
    return send({ ok: true });
  } catch (e) {
    return send({ error: "Tidak bisa terhubung ke server. Coba lagi." }, 502);
  }
}

function adm63Wita() {
  return Math.floor((Date.now() + 8 * 3600000) / 86400000) * 86400 - 8 * 3600;
}
async function adm63Q(env, sql, ...args) {
  if (!env.DB || typeof env.DB.prepare !== "function") return null;
  try {
    const st = env.DB.prepare(sql);
    const r = await (args.length ? st.bind(...args) : st).all();
    return (r && r.results) || [];
  } catch (e) {
    return [];
  }
}

API_HOOKS.push(async (request, env, url, a, out) => {
  const p = url.pathname;
  if (p === "/api/aktif" && request.method === "GET") {
    if (!env.DB) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    const now = Math.floor(Date.now() / 1000);
    const day = adm63Wita();
    const cnt = async (since) => {
      const r = await adm63Q(env, "SELECT COUNT(*) AS c FROM aktif WHERE last_at >= ?1", since);
      return r && r[0] ? r[0].c : 0;
    };
    const recent =
      (await adm63Q(env, "SELECT email, first_at, last_at FROM aktif ORDER BY last_at DESC LIMIT 40")) || [];
    const total = await adm63Q(env, "SELECT COUNT(*) AS c FROM aktif");
    const login = [];
    const r = await sbJson(env, "/auth/v1/admin/users?page=1&per_page=60");
    const list = r.ok && r.data && Array.isArray(r.data.users) ? r.data.users : [];
    list.forEach((u) =>
      login.push({
        email: u.email || "-",
        last_sign_in_at: u.last_sign_in_at || null,
        created_at: u.created_at || null,
        provider: (u.app_metadata && u.app_metadata.provider) || "email",
      }),
    );
    login.sort((x, y) => String(y.last_sign_in_at || "").localeCompare(String(x.last_sign_in_at || "")));
    return out({
      sekarang: now,
      online: await cnt(now - 600),
      hari_ini: await cnt(day),
      tujuh_hari: await cnt(now - 7 * 86400),
      total: total && total[0] ? total[0].c : 0,
      terbaru: recent,
      login: login.slice(0, 40),
      jumlah_akun: list.length,
    });
  }
  if (p === "/api/galat" && request.method === "GET") {
    if (!env.DB) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    const since = new Date(Date.now() + 8 * 3600000 - 6 * 86400000).toISOString().slice(0, 10);
    const errs =
      (await adm63Q(
        env,
        "SELECT kind, msg, page, n, last_at FROM err_log WHERE day >= ?1 ORDER BY last_at DESC LIMIT 50",
        since,
      )) || [];
    const ai =
      (await adm63Q(
        env,
        "SELECT day, provider, ok, fail FROM ai_stat WHERE day >= ?1 ORDER BY day DESC, ok DESC LIMIT 60",
        since,
      )) || [];
    const kr =
      (await adm63Q(env, "SELECT k, v FROM kv WHERE k LIKE 'krisis:%' ORDER BY k DESC LIMIT 7")) || [];
    let sb = 0;
    try {
      const h = await fetch(cfg(env).url + "/auth/v1/health", { headers: { apikey: cfg(env).anon } });
      sb = h.status;
    } catch (e) {}
    return out({
      errs,
      ai,
      krisis: kr.map((x) => ({ hari: String(x.k).slice(7), n: parseInt(x.v, 10) || 0 })),
      supabase: sb,
    });
  }
  if (p === "/api/otp" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    const email = String(b.email || "")
      .trim()
      .toLowerCase()
      .slice(0, 120);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out({ error: "Email tidak valid" }, 400);
    if (!hit("otp:" + a.email, 10, 600000))
      return out({ error: "Terlalu banyak permintaan. Tunggu sebentar." }, 429);
    let rr;
    try {
      rr = await fetch(cfg(env).url + "/auth/v1/recover", {
        method: "POST",
        headers: { apikey: cfg(env).anon, "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch (e) {
      return out({ error: "Tidak bisa terhubung ke Supabase" }, 502);
    }
    if (!rr.ok) return out({ error: "Gagal mengirim kode (" + rr.status + ")" }, 502);
    await writeLog(env, a.email, "kirim_kode_reset", { email });
    return out({ ok: true });
  }
  return null;
});

ADMIN_ADDON.push(`
(function(){
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function p2(n){return n<10?"0"+n:""+n}
function fdate(iso){var t=new Date(iso).getTime();if(isNaN(t))return "-";var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+" "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())+" WITA"}
function ago(iso){var s=(Date.now()-new Date(iso).getTime())/1000;if(isNaN(s))return "";if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" menit lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"}
var tt;function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},3000)}
async function api(path,opt){
opt=opt||{};opt.headers=Object.assign({"X-Admin":"1"},opt.headers||{});
if(opt.body&&typeof opt.body!=="string"){opt.body=JSON.stringify(opt.body);opt.headers["Content-Type"]="application/json"}
opt.credentials="same-origin";
var r=await fetch(path,opt),d={};
try{d=await r.json()}catch(e){}
if(r.status===401){location.reload();throw new Error("auth")}
if(!r.ok)throw new Error(d.error||"Gagal");
return d}
function modal(html){var o=document.createElement("div");o.className="r63";o.innerHTML='<div class="bx">'+html+'</div>';document.body.appendChild(o);o.close=function(){o.remove()};return o}
var st=document.createElement("style");
st.textContent=".pw63{position:relative;display:block}.pw63 input{width:100%;padding-right:46px}"
+".eye63{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:none;color:#9aa6d4;cursor:pointer;display:flex;align-items:center;justify-content:center}"
+".eye63 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".lupa63{display:block;margin:12px auto 0;background:none;border:0;color:#9db4ff;font-size:13.5px;cursor:pointer;text-decoration:underline}"
+".r63{position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(3,5,14,.82)}"
+".r63 .bx{width:min(94vw,380px);padding:22px;border-radius:20px;border:1px solid rgba(140,160,255,.25);background:#0e1226;color:#e8ecff}"
+".r63 h3{margin-bottom:6px}.r63 p{font-size:13px;color:#9aa6d4;margin-bottom:12px}.r63 .er{min-height:18px;margin-top:10px;font-size:13px;color:#ff8a8a}.r63 .okm{color:#6be3a6}"
+".a63g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 16px}.a63g div{padding:14px;border-radius:16px;border:1px solid rgba(140,160,255,.2);background:rgba(255,255,255,.03)}"
+".a63g b{display:block;font-size:24px}.a63g small{color:#9aa6d4;font-size:12px}"
+".r63row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:6px;border-radius:12px;border:1px solid rgba(140,160,255,.15);background:rgba(255,255,255,.03);font-size:13.5px}"
+".r63row small{display:block;color:#9aa6d4;font-size:12px}.r63row span{word-break:break-all}.dot63{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:#4cd08a}"
+".sec63{margin:16px 0 8px;font-size:15px;font-weight:700}.tabs .tb{font-size:10.5px;letter-spacing:-.2px;padding-left:4px;padding-right:4px}";
document.head.appendChild(st);

var OPEN='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var SHUT='<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.8 9.8 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function eye(inp){
if(!inp||inp.getAttribute("data-eye"))return;
inp.setAttribute("data-eye","1");
var w=document.createElement("span");w.className="pw63";
inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
var b=document.createElement("button");b.type="button";b.className="eye63";b.setAttribute("aria-label","Tampilkan sandi");b.innerHTML=OPEN;
b.onclick=function(){var show=inp.type==="password";inp.type=show?"text":"password";b.innerHTML=show?SHUT:OPEN;b.setAttribute("aria-label",show?"Sembunyikan sandi":"Tampilkan sandi")};
w.appendChild(b)}
function post(path,body){
return fetch(path,{method:"POST",headers:{"Content-Type":"application/json","X-Admin":"1"},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw new Error(j.error||"Gagal");return j})})}

function lupa(){
var o=document.createElement("div");o.className="r63";
o.innerHTML='<div class="bx"><h3>Lupa kata sandi</h3><p id="r63p">Masukkan email admin. Sistem mengirim kode acak ke email itu.</p>'
+'<label class="fld" id="r63e"><span>Email admin</span><input id="r63em" type="email" inputmode="email" autocomplete="username"></label>'
+'<div id="r63k" style="display:none"><label class="fld"><span>Kode dari email</span><input id="r63kd" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label>'
+'<label class="fld"><span>Kata sandi baru (min. 10 karakter)</span><input id="r63n" type="password" autocomplete="new-password"></label>'
+'<label class="fld"><span>Ulangi kata sandi baru</span><input id="r63u" type="password" autocomplete="new-password"></label></div>'
+'<button class="btn full" id="r63go" type="button">Kirim kode</button><button class="lupa63" id="r63x" type="button">Batal</button><div class="er" id="r63er"></div></div>';
document.body.appendChild(o);
eye($("r63n"));eye($("r63u"));
var step=1,go=$("r63go"),er=$("r63er");
function msg(t,ok){er.textContent=t||"";er.className="er"+(ok?" okm":"")}
$("r63x").onclick=function(){o.remove()};
go.onclick=async function(){
msg("");go.disabled=true;
try{
if(step===1){
await post("/api/lupa",{email:$("r63em").value});
step=2;$("r63k").style.display="block";$("r63e").style.display="none";
$("r63p").textContent="Jika email itu terdaftar sebagai admin, kode sudah dikirim. Kode berlaku sebentar.";
go.textContent="Simpan sandi baru";msg("Cek kotak masuk (dan folder spam).",true)}
else{
var n=$("r63n").value;
if(n!==$("r63u").value){msg("Kata sandi baru tidak sama");return}
await post("/api/reset",{email:$("r63em").value,kode:$("r63kd").value,sandi:n});
msg("Berhasil. Silakan masuk dengan sandi baru.",true);go.style.display="none";
$("r63x").textContent="Tutup";var em=$("em");if(em)em.value=$("r63em").value}
}catch(e){msg(e.message)}finally{go.disabled=false}}}

function enhanceLogin(){
var pw=$("pw"),lb=$("lb");
if(pw)eye(pw);
if(lb&&!$("lupa63")){var a=document.createElement("button");a.type="button";a.id="lupa63";a.className="lupa63";a.textContent="Lupa kata sandi?";a.onclick=lupa;lb.parentNode.insertBefore(a,lb.nextSibling)}}
enhanceLogin();

function box(n,l){return '<div><b>'+n+'</b><small>'+l+'</small></div>'}
function sdt(s){return fdate(new Date(s*1000).toISOString())+" - "+ago(new Date(s*1000).toISOString())}
async function viewAkt(){
var d=await api("/api/aktif");
var h='<h2>Aktivitas pengguna</h2><div class="a63g">'+box(d.online,"Online sekarang (10 menit)")+box(d.hari_ini,"Aktif hari ini")+box(d.tujuh_hari,"Aktif 7 hari")+box(d.jumlah_akun,"Akun terdaftar")+'</div>';
h+='<div class="sec63">Terakhir aktif</div>';
if(!d.terbaru.length)h+='<div class="empty">Belum ada data. Data muncul setelah pengguna memakai web.</div>';
d.terbaru.forEach(function(u){
var on=d.sekarang-u.last_at<600;
h+='<div class="r63row"><span>'+(on?'<i class="dot63"></i>':'')+esc(u.email||"(tanpa email)")+'<small>'+sdt(u.last_at)+'</small></span></div>'});
h+='<div class="sec63">Login terakhir</div>';
d.login.forEach(function(u,i){
h+='<div class="r63row"><span>'+esc(u.email)+'<small>'+(u.last_sign_in_at?fdate(u.last_sign_in_at)+" - "+ago(u.last_sign_in_at):"belum pernah login")+' - '+esc(u.provider)+'</small></span>'
+(u.provider==="email"?'<button class="btn ghost sm" data-i="'+i+'">Kirim kode reset</button>':'')+'</div>'});
h+='<div class="note">Kode reset dikirim langsung oleh sistem ke email pengguna. Admin tidak bisa melihat kodenya.</div>';
put(h);
Array.prototype.forEach.call(document.querySelectorAll(".r63row .btn"),function(b){b.onclick=function(){
var u=d.login[+b.getAttribute("data-i")];
var r=modal('<h3>Kirim kode reset sandi</h3><p>Sistem mengirim kode acak ke '+esc(u.email)+'. Admin tidak melihat kodenya.</p><button class="btn full" data-x="y" type="button">Kirim</button><button class="lupa63" data-x="c" type="button">Batal</button>');
r.querySelector('[data-x="c"]').onclick=function(){r.close()};
r.querySelector('[data-x="y"]').onclick=async function(){this.disabled=true;
try{await api("/api/otp",{method:"POST",body:{email:u.email}});toast("Kode dikirim ke email pengguna");r.close()}catch(e){toast(e.message);r.close()}}}})}

async function viewGalat(){
var d=await api("/api/galat");
var h='<h2>Error dan kesehatan</h2><div class="a63g">'+box(d.supabase===200?"Hidup":"Bermasalah ("+d.supabase+")","Supabase")+box(d.errs.length,"Jenis error 7 hari")+'</div>';
h+='<div class="sec63">Pemakaian model AI</div>';
if(!d.ai.length)h+='<div class="empty">Belum ada data.</div>';
d.ai.forEach(function(x){h+='<div class="r63row"><span>'+esc(x.provider)+'<small>'+esc(x.day)+'</small></span><span>berhasil '+x.ok+' - gagal '+x.fail+'</span></div>'});
h+='<div class="sec63">Pesan krisis terdeteksi (hanya jumlah)</div>';
if(!d.krisis.length)h+='<div class="empty">Belum ada.</div>';
d.krisis.forEach(function(x){h+='<div class="r63row"><span>'+esc(x.hari)+'</span><span>'+x.n+' kali</span></div>'});
h+='<div class="sec63">Error terbaru</div>';
if(!d.errs.length)h+='<div class="empty">Tidak ada error tercatat.</div>';
d.errs.forEach(function(x){h+='<div class="r63row"><span>'+esc(x.msg)+'<small>'+esc(x.kind)+' - '+esc(x.page||"-")+' - '+sdt(x.last_at)+'</small></span><span>'+x.n+'x</span></div>'});
put(h)}

var mine={akt:["Aktivitas",'<svg viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',viewAkt],gal:["Error",'<svg viewBox="0 0 24 24"><path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5M12 18h.01"/></svg>',viewGalat]};
var cur=null;
function cont(){var c=$("main63");if(!c){c=document.createElement("div");c.id="main63";c.className="wrap";c.style.display="none";$("main").parentNode.insertBefore(c,$("main").nextSibling)}return c}
function put(h){cont().innerHTML=h}
function leave(){cur=null;var c=$("main63");if(c)c.style.display="none";var m=$("main");if(m)m.style.display=""}
async function show(k){
cur=k;
Array.prototype.forEach.call(document.querySelectorAll(".tb,.nv[data-t]"),function(x){x.classList.toggle("on",x.getAttribute("data-t")===k)});
var ttl=$("ttl");if(ttl)ttl.textContent=mine[k][0];
$("main").style.display="none";var c=cont();c.style.display="block";c.innerHTML='<div class="empty">Memuat...</div>';
try{await mine[k][2]()}catch(e){if(e.message!=="auth")c.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}
function addTabs(){
var tbs=document.querySelectorAll(".tabs .tb"),nvs=document.querySelectorAll(".nv[data-t]");
var lt=tbs[tbs.length-1],ln=nvs[nvs.length-1];
Object.keys(mine).forEach(function(k){
if(lt){var b=lt.cloneNode(false);b.className="tb";b.setAttribute("data-t",k);b.innerHTML=mine[k][1]+mine[k][0];b.onclick=function(){show(k)};lt.parentNode.appendChild(b)}
if(ln){var n=ln.cloneNode(false);n.className="nv";n.setAttribute("data-t",k);n.innerHTML=mine[k][1]+mine[k][0];n.onclick=function(){show(k)};ln.parentNode.insertBefore(n,ln.nextSibling);ln=n}})}
addTabs();
document.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target.closest(".tb,.nv[data-t]"):null;
if(t&&!mine[t.getAttribute("data-t")])leave();
else if(e.target&&e.target.closest&&e.target.closest("#rf")&&cur)show(cur)},true);
})();
`);
