// Catatan pengguna aktif
// Setiap pengguna yang memanggil /api/* dengan login dicatat paling cepat tiap 5 menit di D1 (tabel "aktif").
// Hanya email dan waktu. Tanpa isi percakapan. Butuh binding D1 "DB". Tanpa DB, dilewati.
const AK_SEEN = new Map();
let AK_READY = false;
function akEmail(token) {
  try {
    const part = String(token).split(".")[1] || "";
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const j = JSON.parse(atob(b64 + "===".slice((b64.length + 3) % 4)));
    return j && typeof j.email === "string" ? j.email.toLowerCase().slice(0, 120) : "";
  } catch (e) {
    return "";
  }
}
HOOKS.unshift(async (request, env, url) => {
  try {
    const p = url.pathname;
    if (p.indexOf("/api/") !== 0 || !env.DB || typeof env.DB.prepare !== "function") return null;
    if (p === "/api/health" || p === "/api/err" || request.method === "OPTIONS") return null;
    const m = /^Bearer\s+(\S{20,3000})$/i.exec(request.headers.get("Authorization") || "");
    if (!m) return null;
    const tok = m[1];
    const now = Date.now();
    const seen = AK_SEEN.get(tok);
    if (seen && now - seen < 300000) return null;
    if (AK_SEEN.size > 2000) AK_SEEN.clear();
    AK_SEEN.set(tok, now);
    const uid = await getUserId(request, env);
    if (!uid) return null;
    if (!AK_READY) {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS aktif (uid TEXT PRIMARY KEY, email TEXT, first_at INTEGER, last_at INTEGER)",
      ).run();
      AK_READY = true;
    }
    const t = Math.floor(now / 1000);
    await env.DB.prepare(
      "INSERT INTO aktif (uid, email, first_at, last_at) VALUES (?1, ?2, ?3, ?3) ON CONFLICT(uid) DO UPDATE SET last_at = excluded.last_at, email = CASE WHEN excluded.email != '' THEN excluded.email ELSE aktif.email END",
    )
      .bind(String(uid), akEmail(tok), t)
      .run();
  } catch (e) {}
  return null;
});

ADDON.push(`<style id="au63">
.pw63{position:relative;display:block}.pw63 .field{padding-right:52px}
.eye63{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:38px;height:38px;border:0;background:none;color:var(--muted);cursor:pointer;display:flex;align-items:center;justify-content:center}
.eye63 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.fg63{display:block;margin:12px auto 0;background:none;border:0;color:var(--muted);font-size:13.5px;text-decoration:underline;cursor:pointer}
.ov63{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(2,3,10,.86)}
.ov63 .bx{width:min(94vw,390px);padding:24px 22px;border-radius:26px;border:1px solid var(--line);background:#0b0d18;color:var(--fg)}
.ov63 h3{font-size:20px;margin-bottom:6px}.ov63 p{font-size:13.5px;color:var(--muted);margin-bottom:10px}
.ov63 .er63{min-height:18px;margin-top:10px;font-size:13.5px;color:#ff8a8a;text-align:center}.ov63 .er63.ok{color:#7be3aa}
.ov63 .btn{width:100%;margin-top:8px}
</style><script>
(function(){
var d=document,pw=d.getElementById("pw"),form=d.getElementById("authForm");
if(!pw||!form||window.__au63)return;window.__au63=1;
var OPEN='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var SHUT='<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.8 9.8 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function eye(inp){
var w=d.createElement("div");w.className="pw63";
inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
var b=d.createElement("button");b.type="button";b.className="eye63";b.setAttribute("aria-label","Tampilkan password");b.innerHTML=OPEN;
b.onclick=function(){var s=inp.type==="password";inp.type=s?"text":"password";b.innerHTML=s?SHUT:OPEN;b.setAttribute("aria-label",s?"Sembunyikan password":"Tampilkan password")};
w.appendChild(b)}
eye(pw);
var btn=d.getElementById("authBtn"),fg=d.createElement("button");
fg.type="button";fg.className="fg63";fg.textContent="Lupa password?";
if(btn&&btn.parentNode)btn.parentNode.insertBefore(fg,btn.nextSibling);
function upd(){var t=d.getElementById("authTitle");fg.style.display=t&&t.textContent==="Daftar"?"none":"block"}
form.addEventListener("click",function(){setTimeout(upd,0)});upd();
function friendly(m){m=String(m||"");
if(/rate limit|too many|seconds/i.test(m))return "Terlalu banyak permintaan. Tunggu beberapa menit lalu coba lagi.";
if(/expired|invalid|token/i.test(m))return "Kode salah atau sudah kedaluwarsa.";
if(/different/i.test(m))return "Password baru harus berbeda dari yang lama.";
if(/weak|least|short/i.test(m))return "Password terlalu lemah. Pakai minimal 8 karakter.";
return "Terjadi masalah. Coba lagi."}
fg.onclick=function(){
var o=d.createElement("div");o.className="ov63";
o.innerHTML='<div class="bx"><h3>Lupa password</h3><p id="p63">Masukkan email akunmu. Sistem mengirim kode acak ke email itu.</p>'
+'<input class="field" id="e63" type="email" placeholder="Email" autocomplete="email" inputmode="email">'
+'<div id="k63" style="display:none"><input class="field" id="c63" placeholder="Kode dari email" inputmode="numeric" autocomplete="one-time-code" maxlength="10">'
+'<input class="field" id="n63" type="password" placeholder="Password baru (min. 8 karakter)" autocomplete="new-password">'
+'<input class="field" id="u63" type="password" placeholder="Ulangi password baru" autocomplete="new-password"></div>'
+'<button class="btn primary" id="g63" type="button">Kirim kode</button><button class="fg63" id="x63" type="button">Batal</button><div class="er63" id="m63"></div></div>';
d.body.appendChild(o);
var emv=d.getElementById("email");if(emv&&emv.value)d.getElementById("e63").value=emv.value;
eye(d.getElementById("n63"));eye(d.getElementById("u63"));
var step=1,go=d.getElementById("g63"),er=d.getElementById("m63");
function msg(t,ok){er.textContent=t||"";er.className="er63"+(ok?" ok":"")}
d.getElementById("x63").onclick=function(){o.remove()};
go.onclick=async function(){
msg("");go.disabled=true;
try{
var email=d.getElementById("e63").value.trim();
if(step===1){
if(!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(email)){msg("Isi email yang benar");return}
var r=await window.sb.auth.resetPasswordForEmail(email);
if(r.error){msg(friendly(r.error.message));return}
step=2;d.getElementById("k63").style.display="block";d.getElementById("e63").style.display="none";
d.getElementById("p63").textContent="Jika email itu terdaftar, kode sudah dikirim. Cek kotak masuk dan folder spam.";
go.textContent="Simpan password baru"}
else{
var kode=d.getElementById("c63").value.replace(/ /g,""),n=d.getElementById("n63").value;
if(!/^[0-9]{6,10}$/.test(kode)){msg("Isi kode yang ada di email");return}
if(n.length<8){msg("Password minimal 8 karakter");return}
if(n!==d.getElementById("u63").value){msg("Password baru tidak sama");return}
var v=await window.sb.auth.verifyOtp({email:email,token:kode,type:"recovery"});
if(v.error){msg(friendly(v.error.message));return}
var u=await window.sb.auth.updateUser({password:n});
if(u.error){msg("Kamu sudah masuk, tapi password belum berubah. "+friendly(u.error.message));return}
msg("Password berhasil diubah.",true);
setTimeout(function(){o.remove();if(typeof openChat==="function")openChat()},900)}
}catch(e){msg("Gagal terhubung. Cek internetmu.")}finally{go.disabled=false}}};
})();
</script>`);
