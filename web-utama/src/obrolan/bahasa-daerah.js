// Bahasa daerah
// Pengguna memilih bahasa daerah lewat menu atau perintah chat ("ngomong pakai bahasa Bugis").
// Pilihan disimpan di D1 (tabel pref, bisa dipakai fitur lain). Anderla membalas dalam bahasa itu.
// Kalau tidak yakin dengan suatu kata, Anderla diminta memakai kata Indonesia, bukan mengarang.
const PD_BHS = {
  jawa: "Jawa",
  sunda: "Sunda",
  bugis: "Bugis",
  makassar: "Makassar",
  bali: "Bali",
  minang: "Minangkabau",
  batak: "Batak Toba",
  banjar: "Banjar",
  betawi: "Betawi",
  aceh: "Aceh",
};
const PD_TOK = new Map();
let PD_READY = false;
async function pdInit(db) {
  if (PD_READY) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS pref (uid TEXT, k TEXT, v TEXT, PRIMARY KEY (uid, k))").run();
  PD_READY = true;
}
async function pdUid(request, env) {
  const m = /^Bearer\s+(\S{20,3000})$/i.exec(request.headers.get("Authorization") || "");
  if (!m) return null;
  const c = PD_TOK.get(m[1]);
  const now = Date.now();
  if (c && now - c.t < 300000) return c.uid;
  const uid = await getUserId(request, env);
  if (!uid) return null;
  if (PD_TOK.size > 2000) PD_TOK.clear();
  PD_TOK.set(m[1], { uid: String(uid), t: now });
  return String(uid);
}
async function pdAll(env, uid) {
  const r = await env.DB.prepare("SELECT k, v FROM pref WHERE uid = ?1").bind(uid).all();
  const o = {};
  ((r && r.results) || []).forEach((x) => {
    o[x.k] = x.v;
  });
  return o;
}
async function pdSet(env, uid, k, v) {
  if (v === "" || v == null)
    await env.DB.prepare("DELETE FROM pref WHERE uid = ?1 AND k = ?2").bind(uid, k).run();
  else
    await env.DB.prepare(
      "INSERT INTO pref (uid, k, v) VALUES (?1, ?2, ?3) ON CONFLICT(uid, k) DO UPDATE SET v = ?3",
    )
      .bind(uid, k, v)
      .run();
}
function pdCmd(text) {
  const t = String(text || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  if (t.length > 90) return null;
  if (
    /^(?:tolong |coba |kamu )?(?:balik|kembali)(?: lagi)?(?: ke| pakai)? ?(?:bahasa indonesia|normal)|^(?:(?:pakai|gunakan|ngomong|bicara) )?bahasa indonesia(?: aja| saja| lagi| dong)?$/.test(
      t,
    )
  )
    return { c: "reset" };
  const m =
    /^(?:tolong |coba |kamu )?(?:(?:ngomong|bicara|jawab|balas|pakai|gunakan|ganti)(?: pakai| dengan| ke)? )?bahasa ([a-z]+)(?: aja| saja| dong| ya)?$/.exec(
      t,
    );
  if (m) {
    const key = m[1] === "toba" ? "batak" : m[1];
    if (PD_BHS[key]) return { c: "set", v: key };
  }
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
    const uid = await pdUid(request, env);
    if (!uid) return null;
    await pdInit(env.DB);
    const cmd = pdCmd(msg);
    if (cmd) {
      if (cmd.c === "reset") {
        await pdSet(env, uid, "bahasa", "");
        env.__bhsReply = "Siap, kembali ke bahasa Indonesia biasa.";
      } else {
        await pdSet(env, uid, "bahasa", cmd.v);
        env.__bhsReply =
          "Siap! Mulai sekarang aku ngobrol pakai bahasa " +
          PD_BHS[cmd.v] +
          '. Kalau ada kata yang kurang pas, koreksi saja ya. Bilang "bahasa Indonesia" untuk kembali normal.';
      }
      return null;
    }
    const p = await pdAll(env, uid);
    if (p.bahasa && PD_BHS[p.bahasa]) {
      env.__bhs = p.bahasa;
      env.__bhsArti = p.arti === "1";
    }
  } catch (e) {}
  return null;
});

const PD_ASK0 = askAI;
// @ts-ignore
askAI = async function (env, messages, media) {
  try {
    if (env && env.__bhsReply) return { reply: String(env.__bhsReply), provider: "bahasa" };
    if (env && env.__bhs && PD_BHS[env.__bhs] && messages && messages[0] && messages[0].role === "system") {
      const n = PD_BHS[env.__bhs];
      const blok =
        "\n\nBAHASA: Pengguna memilih ngobrol dalam bahasa " +
        n +
        ". Balaslah dalam bahasa " +
        n +
        " sehari-hari yang santai dan akrab (dialek yang paling umum dipakai). Pakai ejaan yang lazim. " +
        "Jika kamu tidak yakin dengan suatu kata atau kalimat, pakai kata Indonesia sebagai gantinya, jangan mengarang kata. " +
        "Pertanyaan teknis, angka, dan kode boleh tetap memakai istilah Indonesia/Inggris. " +
        "Kalau pengguna menulis dalam bahasa lain, tetap balas dalam bahasa " +
        n +
        "." +
        (env.__bhsArti
          ? ' Setelah jawaban, tambahkan satu baris terjemahan bahasa Indonesia yang diawali "Artinya:".'
          : "");
      messages = [Object.assign({}, messages[0], { content: String(messages[0].content) + blok })].concat(
        messages.slice(1),
      );
    }
  } catch (e) {}
  return PD_ASK0(env, messages, media);
};

HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/pref" || request.method !== "POST") return null;
  const J = (d, s) =>
    new Response(JSON.stringify(d), {
      status: s || 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  try {
    if (!env.DB) return J({ error: "Pengaturan belum tersedia" }, 503);
    const uid = await pdUid(request, env);
    if (!uid) return J({ error: "Belum login" }, 401);
    await pdInit(env.DB);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {}
    if (b.k === "bahasa") await pdSet(env, uid, "bahasa", PD_BHS[b.v] ? b.v : "");
    else if (b.k === "arti") await pdSet(env, uid, "arti", b.v === "1" ? "1" : "");
    const p = await pdAll(env, uid);
    return J({ bahasa: PD_BHS[p.bahasa] ? p.bahasa : "", arti: p.arti === "1", daftar: PD_BHS });
  } catch (e) {
    return J({ error: "Gagal memuat pengaturan" }, 500);
  }
});

ADDON.push(`<style id="bd65">
.pn65{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,3,10,.82)}
.pn65 .bx{width:min(94vw,420px);max-height:86vh;overflow:auto;padding:22px 20px;border-radius:26px;border:1px solid var(--line);background:#0b0d18;color:var(--fg)}
[data-theme="light"] .pn65 .bx{background:#fff}
.pn65 h3{font-size:19px;margin-bottom:4px}.pn65 p{font-size:13.5px;color:var(--muted);margin-bottom:12px}
.pn65 .gr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.pn65 .gr button{padding:12px 8px;border-radius:16px;border:1px solid var(--line);background:none;color:var(--fg);font-size:14.5px;cursor:pointer}
.pn65 .gr button.on{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:transparent;font-weight:700}
.pn65 .sw65{display:flex;align-items:center;justify-content:space-between;margin:6px 0 12px;font-size:14.5px}
.pn65 .btn{width:100%;margin-top:6px}
.pn65 .nt{font-size:12.5px;color:var(--muted);margin-top:8px}
</style><script>
(function(){
if(window.__bd65)return;window.__bd65=1;
if(!window.AMENU){
window.AMENU=function(label,svg,fn){
var foot=document.querySelector("#drawer .foot"),lo=document.getElementById("logout");
if(!foot)return;
var b=document.createElement("button");b.className="btn ghost rip";b.type="button";b.style.marginBottom="6px";
b.innerHTML=svg+label;
b.onclick=function(){try{if(typeof closeDrawer==="function")closeDrawer()}catch(e){}fn()};
foot.insertBefore(b,lo||null)};
}
async function call(b){
var t=await token();
var r=await fetch("/api/pref",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(b||{})});
var d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal");return d}
function buka(){
var o=document.createElement("div");o.className="pn65";
o.innerHTML='<div class="bx"><h3>Bahasa daerah</h3><p>Pilih bahasa yang dipakai Anderla untuk membalas. Kamu juga bisa bilang di chat, misalnya: "ngomong pakai bahasa Bugis".</p>'
+'<div class="gr" id="gr65"><div style="grid-column:1/3;text-align:center;color:var(--muted)">Memuat...</div></div>'
+'<div class="sw65"><span>Sertakan arti Indonesia</span><button class="sw" id="sw65" role="switch" aria-checked="false" aria-label="Sertakan arti Indonesia"><i></i></button></div>'
+'<div class="nt">Anderla masih belajar bahasa daerah. Kalau ada kata yang kurang tepat, koreksi saja di chat.</div>'
+'<button class="btn ghost rip" id="x65" type="button">Tutup</button></div>';
document.body.appendChild(o);
function gambar(d){
var gr=document.getElementById("gr65");gr.innerHTML="";
var all=[["","Indonesia"]];
Object.keys(d.daftar).forEach(function(k){all.push([k,d.daftar[k]])});
all.forEach(function(a){
var b=document.createElement("button");b.type="button";b.textContent=a[1];
if((d.bahasa||"")===a[0])b.className="on";
b.onclick=async function(){try{gambar(await call({k:"bahasa",v:a[0]}))}catch(e){}};
gr.appendChild(b)});
document.getElementById("sw65").setAttribute("aria-checked",d.arti?"true":"false")}
document.getElementById("x65").onclick=function(){o.remove()};
document.getElementById("sw65").onclick=async function(){var on=this.getAttribute("aria-checked")==="true";try{gambar(await call({k:"arti",v:on?"":"1"}))}catch(e){}};
call({}).then(gambar).catch(function(e){document.getElementById("gr65").textContent=e.message})}
window.AMENU("Bahasa daerah",'<svg viewBox="0 0 24 24" style="width:18px;height:18px;vertical-align:-3px;margin-right:8px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',buka);
})();
</script>`);

ADDON.push(`<style id="pg66">
#prf[data-p="user"] #prSet,#prf[data-p="user"] #prMemC{display:none}
#prf[data-p="set"] .prh,#prf[data-p="set"] #prP,#prf[data-p="set"] #prMemC{display:none}
#prf[data-p="reg"] .prh,#prf[data-p="reg"] #prP,#prf[data-p="reg"] #prSet{display:none}
#prf #prSet h3{display:none}
#prf .ph66{font-size:22px;font-weight:700;margin:4px 2px 16px}
.pn64,.pn65{padding:0;align-items:stretch;justify-content:stretch;background:#05060d}
.pn64 .bx,.pn65 .bx{width:100%;max-width:none;height:100%;max-height:none;border:0;border-radius:0;background:transparent;padding:calc(env(safe-area-inset-top) + 10px) 18px 24px}
.bk66{display:flex;align-items:center;gap:6px;border:0;background:none;color:inherit;font:inherit;font-size:16px;font-weight:600;padding:8px 0;margin-bottom:8px;cursor:pointer}
.pn64 h3,.pn65 h3{font-size:24px;margin-bottom:8px}
</style><script>
(function(){
if(window.__pg66)return;window.__pg66=1;
var lastK="",NAMA=["Ingatan Anderla","Bahasa daerah"];
function g(i){return document.getElementById(i)}
document.addEventListener("pointerdown",function(e){
var b=e.target&&e.target.closest?e.target.closest(".ni"):null;
lastK=b?b.getAttribute("data-k"):""},true);
function halaman(p){
var r=g("prf");if(!r)return;
r.setAttribute("data-p",p);
var bs=r.querySelectorAll(".prnav button");
for(var i=0;i<bs.length;i++){var n=bs[i].getAttribute("data-n");if(n==="chat"||n==="home")continue;bs[i].classList.toggle("on",n===p)}
var s=g("prS");if(s)s.scrollTop=0}
function judul(){
var r=g("prf");if(!r||r.querySelector(".ph66"))return;
var s=g("prS");if(!s)return;
var h=document.createElement("div");h.className="ph66";h.id="ph66";
s.insertBefore(h,s.firstChild)}
function setJudul(p){var h=g("ph66");if(h)h.textContent=p==="set"?"Pengaturan":p==="reg"?"Daftar Member":"Profil"}
function pasang(){
var r=g("prf");if(!r)return false;
judul();
var nav=r.querySelector(".prnav");
if(nav&&!nav.__p66){
nav.__p66=1;
nav.addEventListener("click",function(e){
var b=e.target.closest("button");if(!b)return;
var n=b.getAttribute("data-n");
if(n!=="set"&&n!=="reg"&&n!=="user")return;
e.stopPropagation();e.preventDefault();
halaman(n);setJudul(n)},true)}
return true}
document.addEventListener("prf:open",function(){
var p=lastK==="set"?"set":"user";lastK="";
halaman(p);setJudul(p)});
function asli(t){
var bs=document.querySelectorAll("#drawer button");
for(var i=0;i<bs.length;i++){if((bs[i].textContent||"").trim()===t)return bs[i]}
return null}
function baris(){
var st=g("prSet");if(!st||st.__b66)return true;
var ada=true;
for(var i=0;i<NAMA.length;i++)if(!asli(NAMA[i]))ada=false;
if(!ada)return false;
st.__b66=1;
var ref=st.querySelector('a[href="/syarat"]'),rr=ref?ref.parentNode:null;
NAMA.forEach(function(t){
var d=document.createElement("div");d.className="prr";
var a=document.createElement("a");a.href="#";
a.innerHTML="<span>"+t+"</span><span>&rsaquo;</span>";
a.onclick=function(ev){ev.preventDefault();var b=asli(t);if(b)b.click()};
d.appendChild(a);
if(rr)st.insertBefore(d,rr);else st.appendChild(d)});
return true}
function kembali(n){
var bx=n.querySelector(".bx");if(!bx)return;
var k=document.createElement("button");k.type="button";k.className="bk66";k.innerHTML="&lsaquo; Kembali";
k.onclick=function(){var x=n.querySelector("#x64,#x65");if(x)x.click();else n.remove()};
bx.insertBefore(k,bx.firstChild)}
new MutationObserver(function(ms){
for(var i=0;i<ms.length;i++){var ad=ms[i].addedNodes;
for(var j=0;j<ad.length;j++){var n=ad[j];
if(n.nodeType===1&&n.classList&&(n.classList.contains("pn64")||n.classList.contains("pn65")))kembali(n)}}}).observe(document.body,{childList:true});
var c=0,iv=setInterval(function(){c++;var a=pasang(),b=baris();if((a&&b)||c>50)clearInterval(iv)},400);
})();
</script>`);

ADDON.push(`<style id="pg66b">
#prf,#vm,.screen{height:min(var(--vh,100svh),100svh)}
</style><script>
(function(){
if(window.__pg66b)return;window.__pg66b=1;
function fit(){
var h=Math.min(window.innerHeight||9999,(window.visualViewport&&window.visualViewport.height)||9999);
if(h&&h<9999)document.documentElement.style.setProperty("--vh",h+"px")}
["resize","orientationchange","pageshow","focus","touchend","scroll"].forEach(function(e){window.addEventListener(e,function(){setTimeout(fit,60)},{passive:true})});
document.addEventListener("prf:open",fit);
document.addEventListener("visibilitychange",fit);
setInterval(function(){var r=document.getElementById("prf");if(r&&r.classList.contains("on"))fit()},1000);
fit();
})();
</script>`);

ADDON.push(`<script>
(function(){
if(window.__pg66c)return;window.__pg66c=1;
var NAMA=["Ingatan Anderla","Bahasa daerah"],n=0;
function asli(t){
var bs=document.querySelectorAll("#drawer button");
for(var i=0;i<bs.length;i++){if((bs[i].textContent||"").trim()===t)return bs[i]}
return null}
function ada(st,t){
var sp=st.querySelectorAll("a span");
for(var i=0;i<sp.length;i++){if(sp[i].textContent===t)return true}
return false}
function cek(){
var st=document.getElementById("prSet");if(!st)return;
var ref=st.querySelector('a[href="/syarat"]'),rr=ref?ref.parentNode:null;
NAMA.forEach(function(t){
if(ada(st,t))return;
var d=document.createElement("div");d.className="prr";
var a=document.createElement("a");a.href="#";
a.innerHTML="<span>"+t+"</span><span>&rsaquo;</span>";
a.onclick=function(ev){
ev.preventDefault();
var b=asli(t);
if(b){b.click();return}
var kode=t==="Ingatan Anderla"?"langkah 64b":"langkah 65b";
alert("Fitur "+t+" belum aktif. Yang kurang: "+kode+(window.AMENU?" (menu bawah tidak ditemukan).":" belum tertempel di kode."))};
d.appendChild(a);
if(rr)st.insertBefore(d,rr);else st.appendChild(d)})}
var iv=setInterval(function(){n++;cek();if(n>=3)clearInterval(iv)},2500);
})();
</script>`);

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
if(window.__mm64r)return;window.__mm64r=1;
window.AMENU=function(label,svg,fn){
var dr=document.getElementById("drawer");if(!dr)return;
var foot=document.querySelector("#drawer .foot"),lo=document.getElementById("logout");
if(!foot){foot=document.getElementById("amenu67");if(!foot){foot=document.createElement("div");foot.id="amenu67";foot.style.display="none";dr.appendChild(foot)}}
var b=document.createElement("button");b.className="btn ghost rip";b.type="button";b.style.marginBottom="6px";
b.innerHTML=svg+label;
b.onclick=function(){try{if(typeof closeDrawer==="function")closeDrawer()}catch(e){}fn()};
foot.insertBefore(b,lo&&lo.parentNode===foot?lo:null)};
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

ADDON.push(`<style id="bd65">
.pn65{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,3,10,.82)}
.pn65 .bx{width:min(94vw,420px);max-height:86vh;overflow:auto;padding:22px 20px;border-radius:26px;border:1px solid var(--line);background:#0b0d18;color:var(--fg)}
[data-theme="light"] .pn65 .bx{background:#fff}
.pn65 h3{font-size:19px;margin-bottom:4px}.pn65 p{font-size:13.5px;color:var(--muted);margin-bottom:12px}
.pn65 .gr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.pn65 .gr button{padding:12px 8px;border-radius:16px;border:1px solid var(--line);background:none;color:var(--fg);font-size:14.5px;cursor:pointer}
.pn65 .gr button.on{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:transparent;font-weight:700}
.pn65 .sw65{display:flex;align-items:center;justify-content:space-between;margin:6px 0 12px;font-size:14.5px}
.pn65 .btn{width:100%;margin-top:6px}
.pn65 .nt{font-size:12.5px;color:var(--muted);margin-top:8px}
</style><script>
(function(){
if(window.__bd65r)return;window.__bd65r=1;
window.AMENU=function(label,svg,fn){
var dr=document.getElementById("drawer");if(!dr)return;
var foot=document.querySelector("#drawer .foot"),lo=document.getElementById("logout");
if(!foot){foot=document.getElementById("amenu67");if(!foot){foot=document.createElement("div");foot.id="amenu67";foot.style.display="none";dr.appendChild(foot)}}
var b=document.createElement("button");b.className="btn ghost rip";b.type="button";b.style.marginBottom="6px";
b.innerHTML=svg+label;
b.onclick=function(){try{if(typeof closeDrawer==="function")closeDrawer()}catch(e){}fn()};
foot.insertBefore(b,lo&&lo.parentNode===foot?lo:null)};
async function call(b){
var t=await token();
var r=await fetch("/api/pref",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(b||{})});
var d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal");return d}
function buka(){
var o=document.createElement("div");o.className="pn65";
o.innerHTML='<div class="bx"><h3>Bahasa daerah</h3><p>Pilih bahasa yang dipakai Anderla untuk membalas. Kamu juga bisa bilang di chat, misalnya: "ngomong pakai bahasa Bugis".</p>'
+'<div class="gr" id="gr65"><div style="grid-column:1/3;text-align:center;color:var(--muted)">Memuat...</div></div>'
+'<div class="sw65"><span>Sertakan arti Indonesia</span><button class="sw" id="sw65" role="switch" aria-checked="false" aria-label="Sertakan arti Indonesia"><i></i></button></div>'
+'<div class="nt">Anderla masih belajar bahasa daerah. Kalau ada kata yang kurang tepat, koreksi saja di chat.</div>'
+'<button class="btn ghost rip" id="x65" type="button">Tutup</button></div>';
document.body.appendChild(o);
function gambar(d){
var gr=document.getElementById("gr65");gr.innerHTML="";
var all=[["","Indonesia"]];
Object.keys(d.daftar).forEach(function(k){all.push([k,d.daftar[k]])});
all.forEach(function(a){
var b=document.createElement("button");b.type="button";b.textContent=a[1];
if((d.bahasa||"")===a[0])b.className="on";
b.onclick=async function(){try{gambar(await call({k:"bahasa",v:a[0]}))}catch(e){}};
gr.appendChild(b)});
document.getElementById("sw65").setAttribute("aria-checked",d.arti?"true":"false")}
document.getElementById("x65").onclick=function(){o.remove()};
document.getElementById("sw65").onclick=async function(){var on=this.getAttribute("aria-checked")==="true";try{gambar(await call({k:"arti",v:on?"":"1"}))}catch(e){}};
call({}).then(gambar).catch(function(e){document.getElementById("gr65").textContent=e.message})}
window.AMENU("Bahasa daerah",'<svg viewBox="0 0 24 24" style="width:18px;height:18px;vertical-align:-3px;margin-right:8px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',buka);
})();
</script>`);
