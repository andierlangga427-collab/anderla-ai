// Paket dan jatah harian
const PLAN_DEFAULT = { free: 15, go: 50, plus: 80 };
const PLAN_MEM = new Map();
let PLAN_TABLE = { t: 0, v: null };

async function planRest(env, path, token) {
  const base = env.SUPABASE_URL || "https://PROJECT-ID.supabase.co";
  const anon = env.SUPABASE_ANON_KEY || "sb_publishable_ISI_PUNYAMU";
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 2500);
  try {
    const res = await fetch(base + "/rest/v1/" + path, {
      signal: ctl.signal,
      headers: { Authorization: "Bearer " + (token || anon), apikey: anon },
    });
    if (!res.ok) {
      console.log("paket-err", res.status, (await res.text()).slice(0, 200));
      return null;
    }
    return await res.json();
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function planLimit(request, env) {
  const fallback = parseInt(env.DAILY_LIMIT || "15", 10);
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return fallback;
  const now = Date.now();
  const hit = PLAN_MEM.get(token);
  if (hit && now - hit.t < 60000) return hit.v;

  if (!PLAN_TABLE.v || now - PLAN_TABLE.t > 60000) {
    const rows = await planRest(env, "plans?select=id,daily_limit", null);
    if (Array.isArray(rows) && rows.length) {
      const m = {};
      rows.forEach((r) => {
        m[r.id] = parseInt(r.daily_limit, 10);
      });
      PLAN_TABLE = { t: now, v: m };
    }
  }
  const table = PLAN_TABLE.v || PLAN_DEFAULT;

  let plan = "free";
  const subs = await planRest(env, "subscriptions?select=plan,expires_at&limit=1", token);
  console.log("paket-cek", JSON.stringify(subs));
  if (Array.isArray(subs) && subs[0]) {
    const s = subs[0];
    const active = s.expires_at && new Date(s.expires_at).getTime() > now;
    if (active && s.plan) plan = s.plan;
  }
  let v = table[plan];
  if (!(v > 0)) v = table.free > 0 ? table.free : fallback;

  PLAN_MEM.set(token, { t: now, v });
  if (PLAN_MEM.size > 3000) {
    for (const [k, e] of PLAN_MEM) if (now - e.t > 60000) PLAN_MEM.delete(k);
  }
  return v;
}

async function withPlan(request, env, url) {
  const p = url.pathname;
  if (p !== "/api/chat" && p !== "/api/usage" && p !== "/api/web") return env;
  try {
    const limit = await planLimit(request, env);
    return Object.assign(Object.create(env), { DAILY_LIMIT: String(limit) });
  } catch (e) {
    return env;
  }
}

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(`<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;</script>`);

ADDON.push(
  `<script>window.QRP=(window.QRP||"")+"";window.QRN=(window.QRN||0)+1;if(window.QRN===10)window.QRIS_IMG="data:image/png;base64,"+window.QRP;</script>`,
);

ADDON.push(`<script>
(function(){
var dr=$("drawer"),nav=dr&&dr.querySelector(".nav");
if(!nav)return;
var st=document.createElement("style");
st.textContent=
"#upg{position:fixed;inset:0;z-index:25;display:none;flex-direction:column;background:var(--bg);color:var(--fg)}"
+"#upg.on{display:flex}"
+"#upg .uh{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;border-bottom:1px solid var(--line)}"
+"#upg .uh h2{margin:0;font-size:18px;flex:1}"
+"#upg .uh button{width:40px;height:40px;border-radius:50%;border:0;background:var(--field);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}"
+"#upg .uh svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}"
+"#upg .ub{flex:1;overflow-y:auto;padding:14px 14px calc(env(safe-area-inset-bottom) + 24px)}"
+"#upg .cur{padding:12px 14px;border-radius:16px;background:var(--field);border:1px solid var(--line);font-size:14px;margin-bottom:14px}"
+"#upg .cur b{font-size:15px}"
+".pcard{position:relative;border:1px solid var(--line);background:var(--field);border-radius:20px;padding:16px;margin-bottom:12px}"
+".pcard.hot{border-color:rgba(110,162,255,.7);box-shadow:0 0 0 1px rgba(110,162,255,.35) inset}"
+".pcard .tag{position:absolute;right:14px;top:-10px;background:#6ea2ff;color:#04112e;font-size:11px;font-weight:700;border-radius:99px;padding:3px 10px}"
+".pcard h3{margin:0 0 2px;font-size:18px}"
+".pcard .pr{font-size:24px;font-weight:800;margin:4px 0 8px}.pcard .pr small{font-size:13px;font-weight:500;color:var(--muted)}"
+".pcard ul{list-style:none;margin:0 0 12px;padding:0;font-size:14px;line-height:1.7}"
+".pcard li:before{content:'"+String.fromCharCode(10003)+"';color:#6ea2ff;font-weight:800;margin-right:8px}"
+".ubtn{width:100%;height:46px;border-radius:14px;border:0;background:linear-gradient(135deg,#6ea2ff,#8f7bff);color:#06102b;font-size:15px;font-weight:700;cursor:pointer}"
+".ubtn.ghost{background:var(--field);color:inherit;border:1px solid var(--line);font-weight:600}"
+".ubtn:disabled{opacity:.55}"
+"#upg .lnk{display:block;width:100%;margin:6px 0;padding:12px;border:0;background:transparent;color:#6ea2ff;font-size:14px;font-weight:600;cursor:pointer}"
+"#upg .amt{text-align:center;padding:16px;border-radius:20px;border:1px solid var(--line);background:var(--field);margin-bottom:12px}"
+"#upg .amt small{display:block;color:var(--muted);font-size:13px}"
+"#upg .amt strong{display:block;font-size:34px;letter-spacing:.5px;margin:4px 0 10px}"
+"#upg .note{font-size:13px;line-height:1.55;color:var(--muted);margin:0 0 12px}"
+"#upg .note b{color:var(--fg)}"
+"#upg .qr{background:#fff;border-radius:20px;padding:12px;width:min(78vw,300px);margin:0 auto 6px}"
+"#upg .qr img{display:block;width:100%;height:auto;border-radius:8px}"
+"#upg .cap{text-align:center;font-size:12.5px;color:var(--muted);margin:0 0 14px}"
+"#upg .box{padding:14px;border-radius:18px;border:1px solid var(--line);background:var(--field);margin-bottom:12px;font-size:14px;line-height:1.55}"
+"#upg .box.ok{border-color:rgba(80,200,120,.6)}#upg .box.bad{border-color:rgba(255,110,110,.6)}"
+"#upg .prev{display:block;max-width:100%;max-height:220px;border-radius:12px;margin:0 auto 10px}"
+"#upg .orow{display:flex;align-items:center;gap:10px;width:100%;padding:12px 14px;margin-bottom:8px;border:1px solid var(--line);background:var(--field);border-radius:16px;font-size:14px;text-align:left;cursor:pointer}"
+"#upg .orow span{margin-left:auto;font-size:12px;font-weight:700}"
+".s-pending{color:#f0b429}.s-paid{color:#4cd08a}.s-rejected{color:#ff7b7b}";
document.head.appendChild(st);

var FALLBACK=[{id:"free",name:"Gratis",daily_limit:15,price:0},{id:"go",name:"Go",daily_limit:50,price:50000},{id:"plus",name:"Plus",daily_limit:80,price:150000}];
var SLBL={pending:"Menunggu",paid:"Disetujui",rejected:"Ditolak"};
var ov=null,body=null,ttl=null,view="plans",PLANS=FALLBACK;

function rp(n){var s=String(Math.round(n)),o="";for(var i=0;i<s.length;i++){if(i>0&&(s.length-i)%3===0)o+=".";o+=s.charAt(i)}return "Rp "+o}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function dstr(iso){var d=new Date(iso);if(isNaN(d))return "-";return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear()}
function pname(id){for(var i=0;i<PLANS.length;i++)if(PLANS[i].id===id)return PLANS[i].name;return id}
function clear(){body.textContent="";body.scrollTop=0}
function errMsg(e){var m=(e&&e.message)||"";
if(m.indexOf("Belum login")>-1)return "Kamu belum login. Masuk dulu ya.";
if(m.indexOf("Terlalu banyak")>-1)return "Masih ada pesanan yang menunggu. Selesaikan dulu pesanan sebelumnya.";
if(m.indexOf("Paket tidak tersedia")>-1)return "Paket ini belum tersedia.";
if(m.indexOf("Failed to fetch")>-1||m.indexOf("NetworkError")>-1)return "Koneksi terputus. Cek internetmu, lalu coba lagi.";
return "Terjadi masalah. Coba lagi sebentar lagi."}

function build(){
if(ov)return;
ov=el("div");ov.id="upg";
var hd=el("div","uh");
var bk=el("button");bk.type="button";bk.setAttribute("aria-label","Kembali");
bk.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
ttl=el("h2","","Upgrade");
var cl=el("button");cl.type="button";cl.setAttribute("aria-label","Tutup");
cl.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
hd.appendChild(bk);hd.appendChild(ttl);hd.appendChild(cl);
body=el("div","ub");
ov.appendChild(hd);ov.appendChild(body);document.body.appendChild(ov);
bk.onclick=function(){if(view==="plans")close();else showPlans()};
cl.onclick=close}
function close(){if(ov)ov.classList.remove("on")}
function open(){build();ov.classList.add("on");showPlans()}

async function loadPlans(){
try{var r=await sb.from("plans").select("id,name,daily_limit,price,sort").order("sort",{ascending:true});
if(!r.error&&r.data&&r.data.length)PLANS=r.data}catch(e){}}

async function showPlans(){
view="plans";ttl.textContent="Upgrade";clear();
body.appendChild(el("p","note","Memuat paket..."));
await loadPlans();
var sub=null;
try{var r=await sb.from("subscriptions").select("plan,expires_at").limit(1);if(!r.error&&r.data&&r.data[0])sub=r.data[0]}catch(e){}
var active=sub&&sub.expires_at&&new Date(sub.expires_at).getTime()>Date.now();
var curId=active?sub.plan:"free";
clear();
var cur=el("div","cur");
cur.appendChild(document.createTextNode("Paket kamu: "));
cur.appendChild(el("b","",pname(curId)));
if(active)cur.appendChild(document.createTextNode(" (aktif sampai "+dstr(sub.expires_at)+")"));
body.appendChild(cur);
PLANS.forEach(function(p){
var c=el("div","pcard"+(p.id==="plus"?" hot":""));
if(p.id==="plus")c.appendChild(el("div","tag","Paling lengkap"));
c.appendChild(el("h3","",p.name));
var pr=el("div","pr",rp(p.price));
if(p.price>0)pr.appendChild(el("small","",p.price>0?" / 30 hari":""));
c.appendChild(pr);
var ul=el("ul");
ul.appendChild(el("li","",p.daily_limit+" chat per hari"));
if(p.price>0)ul.appendChild(el("li","","Aktif 30 hari setelah pembayaran disetujui"));
else ul.appendChild(el("li","","Tanpa biaya"));
c.appendChild(ul);
if(p.price>0){
var b=el("button","ubtn",curId===p.id?"Perpanjang "+p.name:"Pilih "+p.name);b.type="button";
b.onclick=function(){startOrder(p.id,b)};c.appendChild(b)}
else if(curId==="free"){var t=el("button","ubtn ghost","Paket saat ini");t.type="button";t.disabled=true;c.appendChild(t)}
body.appendChild(c)});
var lk=el("button","lnk","Riwayat pesanan");lk.type="button";lk.onclick=showOrders;body.appendChild(lk)}

async function startOrder(id,btn){
var old=btn.textContent;btn.disabled=true;btn.textContent="Membuat pesanan...";
try{var r=await sb.rpc("create_order",{p_plan:id});
if(r.error){toast(errMsg(r.error));btn.disabled=false;btn.textContent=old;return}
showPay(r.data)}
catch(e){toast(errMsg(e));btn.disabled=false;btn.textContent=old}}

function copyTxt(t){
try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){toast("Nominal disalin")},function(){toast("Salin manual: "+t)});return}}catch(e){}
toast("Salin manual: "+t)}

function compress(file){
return new Promise(function(res,rej){
var url=URL.createObjectURL(file),im=new Image();
im.onload=function(){
var m=1400,w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,m/Math.max(w,h));
var cv=document.createElement("canvas");cv.width=Math.round(w*k);cv.height=Math.round(h*k);
cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(url);
cv.toBlob(function(b){b?res(b):rej(new Error("gagal"))},"image/jpeg",0.82)};
im.onerror=function(){URL.revokeObjectURL(url);rej(new Error("gagal"))};
im.src=url})}

function showPay(o){
view="pay";ttl.textContent="Pembayaran";clear();
var nm=pname(o.plan);
var amt=el("div","amt");
amt.appendChild(el("small","","Paket "+nm+" - 30 hari"));
amt.appendChild(el("small","","Transfer tepat sebesar"));
amt.appendChild(el("strong","",rp(o.amount)));
var cp=el("button","ubtn ghost","Salin nominal");cp.type="button";cp.onclick=function(){copyTxt(String(o.amount))};
amt.appendChild(cp);body.appendChild(amt);
var nt=el("p","note");
nt.innerHTML="Bayar <b>persis</b> sesuai nominal di atas, termasuk 3 angka terakhir. Angka itu menandai pembayaranmu supaya cepat disetujui.";
body.appendChild(nt);

if(o.status==="pending"||o.status==="rejected"){
if(window.QRIS_IMG){
var q=el("div","qr"),im=document.createElement("img");im.alt="QRIS pembayaran";im.src=window.QRIS_IMG;q.appendChild(im);body.appendChild(q);
body.appendChild(el("p","cap","QRIS a.n. HAMNA. Scan dengan DANA, GoPay, OVO, ShopeePay, atau m-banking."))}
else body.appendChild(el("div","box bad","QR pembayaran belum terpasang. Hubungi admin."))}

if(o.status==="paid"){
var ok=el("div","box ok");ok.textContent="Pembayaran disetujui. Paket "+nm+" sudah aktif. Terima kasih!";body.appendChild(ok)}
else if(o.status==="rejected"){
var bd=el("div","box bad");bd.textContent="Pembayaran ditolak"+(o.note?": "+o.note:".")+" Hubungi admin bila ini keliru.";body.appendChild(bd)}
else{
var info=el("div","box");
info.textContent=o.proof_path?"Bukti sudah diterima. Menunggu verifikasi admin (biasanya kurang dari 24 jam). Paket aktif otomatis setelah disetujui.":"Setelah membayar, unggah foto bukti transfer di bawah ini.";
body.appendChild(info);
var prev=el("img","prev");prev.style.display="none";body.appendChild(prev);
var fi=document.createElement("input");fi.type="file";fi.accept="image/*";fi.style.display="none";
var pick=el("button","ubtn ghost",o.proof_path?"Ganti foto bukti":"Pilih foto bukti transfer");pick.type="button";
var send=el("button","ubtn","Kirim bukti pembayaran");send.type="button";send.style.display="none";send.style.marginTop="8px";
var blob=null;
pick.onclick=function(){fi.click()};
fi.onchange=async function(){
var f=fi.files&&fi.files[0];if(!f)return;
if(f.type.indexOf("image/")!==0){toast("Pilih file berupa foto");return}
try{blob=await compress(f)}catch(e){toast("Foto tidak bisa dibaca. Coba foto lain.");return}
if(blob.size>2900000){toast("Foto terlalu besar. Coba foto lain.");blob=null;return}
prev.src=URL.createObjectURL(blob);prev.style.display="block";send.style.display="block"};
send.onclick=async function(){
if(!blob)return;
send.disabled=true;send.textContent="Mengirim...";
try{
var u=await sb.auth.getUser();var uid=u&&u.data&&u.data.user&&u.data.user.id;
if(!uid){toast("Kamu belum login. Masuk dulu ya.");send.disabled=false;send.textContent="Kirim bukti pembayaran";return}
var path=uid+"/"+o.id+".jpg";
var up=await sb.storage.from("proofs").upload(path,blob,{upsert:true,contentType:"image/jpeg"});
if(up.error){toast("Gagal mengunggah foto. Coba lagi.");send.disabled=false;send.textContent="Kirim bukti pembayaran";return}
var r=await sb.rpc("attach_proof",{p_order:o.id,p_path:path});
if(r.error){toast(errMsg(r.error));send.disabled=false;send.textContent="Kirim bukti pembayaran";return}
toast("Bukti terkirim. Menunggu verifikasi.");showPay(r.data)}
catch(e){toast(errMsg(e));send.disabled=false;send.textContent="Kirim bukti pembayaran"}};
body.appendChild(fi);body.appendChild(pick);body.appendChild(send)}

var rf=el("button","lnk","Cek status pembayaran");rf.type="button";
rf.onclick=async function(){
rf.textContent="Memeriksa...";
try{var r=await sb.from("orders").select("*").eq("id",o.id).limit(1);
if(r.error||!r.data||!r.data[0]){toast("Status belum bisa dibaca. Coba lagi.");rf.textContent="Cek status pembayaran";return}
showPay(r.data[0])}catch(e){toast(errMsg(e));rf.textContent="Cek status pembayaran"}};
body.appendChild(rf)}

async function showOrders(){
view="orders";ttl.textContent="Riwayat pesanan";clear();
body.appendChild(el("p","note","Memuat..."));
var rows=[];
try{var r=await sb.from("orders").select("*").order("created_at",{ascending:false}).limit(10);if(!r.error&&r.data)rows=r.data}catch(e){}
clear();
if(!rows.length){body.appendChild(el("p","note","Belum ada pesanan."));return}
rows.forEach(function(o){
var b=el("button","orow");b.type="button";
b.appendChild(el("div","",pname(o.plan)+" - "+rp(o.amount)));
b.appendChild(el("span","s-"+o.status,SLBL[o.status]||o.status));
b.onclick=function(){showPay(o)};body.appendChild(b)})}

var CROWN='<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>';
var it=document.createElement("button");it.type="button";it.className="ni rip";it.setAttribute("data-k","up");
it.innerHTML='<svg viewBox="0 0 24 24">'+CROWN+'</svg>Upgrade<em>Go / Plus</em>';
nav.appendChild(it);
nav.addEventListener("click",function(e){
var b=e.target.closest(".ni");if(!b||b.getAttribute("data-k")!=="up")return;
try{closeDrawer()}catch(x){}
open()});

var qb=dr.querySelector(".qbox");
if(qb){var ub=el("button","ubtn","Upgrade paket");ub.type="button";ub.style.marginTop="10px";
ub.onclick=function(){try{closeDrawer()}catch(x){}open()};qb.appendChild(ub)}
window.openUpgrade=open;
})();
</script>`);

ADDON.push(`<script>
(function(){
var dr=$("drawer"),nav=dr&&dr.querySelector(".nav");
if(!nav)return;
var st=document.createElement("style");
st.textContent=
".ptag{margin-left:auto;font-size:11px;font-weight:700;color:#06102b;background:linear-gradient(135deg,#6ea2ff,#8f7bff);border-radius:99px;padding:2px 9px;flex:none}"
+"#hmenu .ptag{font-size:10.5px;padding:1px 8px}"
+"#pm .ptag{margin-left:8px}"
+".umod{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .25s}"
+".umod.on{opacity:1}"
+".umod .cd{width:min(88vw,350px);background:var(--dr,#0b1020);color:var(--fg);border:1px solid var(--line);border-radius:24px;padding:22px 18px 16px;transform:scale(.92);transition:transform .3s cubic-bezier(.34,1.5,.5,1);text-align:center}"
+".umod.on .cd{transform:none}"
+".umod .ci{width:54px;height:54px;margin:0 auto 10px;border-radius:50%;background:linear-gradient(135deg,#6ea2ff,#8f7bff);display:flex;align-items:center;justify-content:center}"
+".umod .ci svg{width:28px;height:28px;fill:none;stroke:#06102b;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".umod h3{margin:0 0 6px;font-size:19px}"
+".umod p{margin:0 0 16px;color:var(--muted);font-size:14px;line-height:1.55}"
+".umod button{display:block;width:100%;height:46px;border-radius:14px;border:0;font-size:15px;font-weight:700;cursor:pointer;margin-top:8px}"
+".umod .go{background:linear-gradient(135deg,#6ea2ff,#8f7bff);color:#06102b}"
+".umod .no{background:var(--field);color:inherit;border:1px solid var(--line);font-weight:600}"
+".pbadge{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:var(--field);font-size:13.5px}"
+".pbadge b{font-size:14px}"
+".pbadge.pro{border-color:rgba(110,162,255,.7)}"
+".pcard li.no{color:var(--muted)}"
+".pcard li.no:before{content:'"+String.fromCharCode(10005)+"';color:#ff7b7b}";
document.head.appendChild(st);

var RANK={free:0,go:1,plus:2},NAMES={free:"Gratis",go:"Go",plus:"Plus"};
var F={
code:{need:"plus",name:"AI Code"},
learn:{need:"plus",name:"AI Learning"},
docs:{need:"go",name:"AI Documents"},
lock:{need:"go",name:"Kunci Obrolan"},
arch:{need:"go",name:"Arsip Obrolan"}};
var PL=null,PLT=0,PLP=null,skip=false;

function allowed(key){
if(!PL)return true;
return RANK[PL.id]>=RANK[F[key].need]}

function dstr(iso){var d=new Date(iso);if(isNaN(d))return "-";return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear()}

function fetchPlan(){
if(PLP)return PLP;
PLP=(async function(){
try{
var r=await sb.from("subscriptions").select("plan,expires_at").limit(1);
if(r.error)return null;
var s=r.data&&r.data[0];
var act=s&&s.expires_at&&new Date(s.expires_at).getTime()>Date.now()&&RANK[s.plan]!=null;
PL={id:act?s.plan:"free",exp:act?s.expires_at:null};PLT=Date.now();
paint();return PL}
catch(e){return null}
finally{PLP=null}})();
return PLP}

function tag(host,txt){
var t=host.querySelector(".ptag");
if(!txt){if(t)t.remove();return}
if(!t){t=document.createElement("span");t.className="ptag";host.appendChild(t)}
t.textContent=txt}

function tagFor(key){return allowed(key)?"":NAMES[F[key].need]}

function paint(){
["code","learn","docs"].forEach(function(k){
var b=nav.querySelector('.ni[data-k="'+k+'"]');if(b)tag(b,tagFor(k))});
var pd=$("pDoc");if(pd)tag(pd,tagFor("docs"));
var hm=$("hmenu");
if(hm)["lock","arch"].forEach(function(k){
var b=hm.querySelector('button[data-k="'+k+'"]');
if(b&&!isUndo(k,b))tag(b,tagFor(k))});
var qb=document.querySelector(".qbox"),bd=document.getElementById("pbadge");
if(qb){
if(!bd){bd=document.createElement("div");bd.id="pbadge";qb.insertBefore(bd,qb.firstChild)}
var id=PL?PL.id:"free";
bd.className="pbadge"+(id!=="free"?" pro":"");
bd.textContent="";
bd.appendChild(document.createTextNode("Paket: "));
var bb=document.createElement("b");bb.textContent=NAMES[id];bd.appendChild(bb);
if(PL&&PL.exp)bd.appendChild(document.createTextNode(" (sampai "+dstr(PL.exp)+")"))}}

function isUndo(k,b){
if(k==="lock")return !!b.querySelector("em");
if(k==="arch")return (b.textContent||"").indexOf("Batal")>-1;
return false}

function ask(key){
var f=F[key],need=f.need;
var m=document.createElement("div");m.className="umod";
var cd=document.createElement("div");cd.className="cd";
cd.innerHTML='<div class="ci"><svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg></div>';
var h=document.createElement("h3");h.textContent=f.name+" ada di paket "+(need==="go"?"Go dan Plus":"Plus");
var p=document.createElement("p");
p.textContent=need==="go"?"Upgrade ke Go atau Plus untuk memakai "+f.name+".":"Upgrade ke Plus untuk memakai "+f.name+". Plus membuka semua fitur Anderla AI.";
var g=document.createElement("button");g.type="button";g.className="go";g.textContent="Lihat paket";
var n=document.createElement("button");n.type="button";n.className="no";n.textContent="Nanti saja";
cd.appendChild(h);cd.appendChild(p);cd.appendChild(g);cd.appendChild(n);m.appendChild(cd);
document.body.appendChild(m);
requestAnimationFrame(function(){m.classList.add("on")});
function bye(){m.classList.remove("on");setTimeout(function(){m.remove()},260)}
n.onclick=bye;m.onclick=function(e){if(e.target===m)bye()};
g.onclick=function(){bye();try{closeDrawer()}catch(x){}if(window.openUpgrade)window.openUpgrade()}}

function keyOf(t){
var ni=t.closest&&t.closest(".nav .ni");
if(ni){var k=ni.getAttribute("data-k");if(F[k]&&(k==="code"||k==="learn"||k==="docs"))return k}
if(t.closest&&t.closest("#pDoc"))return "docs";
if(t.id==="fDoc")return "docs";
var hb=t.closest&&t.closest("#hmenu button");
if(hb){var h=hb.getAttribute("data-k");if((h==="lock"||h==="arch")&&!isUndo(h,hb))return h}
return null}

document.addEventListener("click",function(e){
if(skip)return;
var t=e.target;
if(t&&t.closest&&t.closest("#upg")){setTimeout(fetchPlan,1600)}
var key=keyOf(t);
if(!key)return;
if(PL&&Date.now()-PLT>60000)fetchPlan();
if(PL){
if(allowed(key))return;
e.preventDefault();e.stopPropagation();ask(key);return}
e.preventDefault();e.stopPropagation();
var el=t;
fetchPlan().then(function(){
if(!PL||allowed(key)){skip=true;try{el.click()}catch(x){}skip=false}
else ask(key)})},true);

var more=$("moreBtn");
if(more)more.addEventListener("click",function(){setTimeout(paint,30)});
setInterval(function(){if(!document.hidden)fetchPlan()},45000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)fetchPlan()});
window.addEventListener("focus",function(){fetchPlan()});
var scrim=$("scrim");
if(scrim)new MutationObserver(function(){if(scrim.classList.contains("on"))fetchPlan()}).observe(scrim,{attributes:true,attributeFilter:["class"]});

var FEAT={
"Gratis":[["AI Chat, AI Voice, dan AI Vision",1],["AI Documents, arsip dan kunci obrolan",0],["AI Code dan AI Learning",0]],
"Go":[["AI Chat, AI Voice, dan AI Vision",1],["AI Documents (baca file)",1],["Arsip dan kunci obrolan",1],["AI Code dan AI Learning",0]],
"Plus":[["Semua fitur Go",1],["AI Code",1],["AI Learning",1]]};
function decorate(root){
Array.prototype.forEach.call(root.querySelectorAll(".pcard:not([data-f])"),function(c){
var h=c.querySelector("h3"),ul=c.querySelector("ul");
if(!h||!ul)return;
var L=FEAT[h.textContent];c.setAttribute("data-f","1");
if(!L)return;
L.forEach(function(r){var li=document.createElement("li");li.textContent=r[0];if(!r[1])li.className="no";ul.appendChild(li)})})}
function watchUpg(){
var u=$("upg");
if(!u)return false;
decorate(u);
new MutationObserver(function(){decorate(u)}).observe(u,{childList:true,subtree:true});
return true}
if(!watchUpg()){
var wb=new MutationObserver(function(){if(watchUpg())wb.disconnect()});
wb.observe(document.body,{childList:true})}

paint();
setTimeout(fetchPlan,1500);
window.refreshPlan=fetchPlan;
})();
</script>`);
