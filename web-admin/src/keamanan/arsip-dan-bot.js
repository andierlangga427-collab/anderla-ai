// Arsip keamanan dan blokir bot
// 1) Insiden berstatus Ditangani/Selesai pindah ke halaman Arsip keamanan (menu Lainnya), lengkap dengan lognya.
// 2) Halaman Keamanan hanya menampilkan insiden baru.
// 3) IP yang memindai celah situs, menebak kode peluncuran, memprobing API admin, atau membanjiri permintaan diblokir otomatis 24 jam
//    (kecuali IP yang pernah berhasil login admin). Bisa dibuka lagi dari daftar IP diblokir.
const SEC88_AUTO = [
  "Pemindaian celah situs",
  "Menebak kode peluncuran",
  "Probing API admin tanpa izin",
  "Banjir permintaan (DoS)",
];
const SEC88_UP0 = secUpsert;
// @ts-ignore
secUpsert = async function (env, x) {
  await SEC88_UP0(env, x);
  try {
    const db = secDb(env);
    if (!db || !x || !x.ip || x.ip === "-" || !secIpOk(x.ip) || SEC88_AUTO.indexOf(x.kind) < 0) return;
    const now = secNow();
    const ok = await db
      .prepare("SELECT 1 AS y FROM sec_events WHERE ip = ?1 AND kind = 'login_ok' LIMIT 1")
      .bind(x.ip)
      .first();
    if (ok) return;
    const had = await db.prepare("SELECT until FROM sec_block WHERE ip = ?1").bind(x.ip).first();
    if (had && had.until > now) return;
    await db
      .prepare(
        "INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET until = ?2, reason = ?3, at = ?4",
      )
      .bind(x.ip, now + 86400, ("Blokir otomatis: " + x.kind).slice(0, 120), now)
      .run();
    SEC_BLK.delete(x.ip);
    await db
      .prepare(
        "INSERT INTO sec_events (at, kind, ip, country, city, lat, lon, actor, detail) VALUES (?1,'blokir_otomatis',?2,?3,?4,?5,?6,'',?7)",
      )
      .bind(
        now,
        x.ip,
        x.country || "",
        x.city || "",
        x.lat == null ? null : x.lat,
        x.lon == null ? null : x.lon,
        String(x.kind).slice(0, 100),
      )
      .run();
  } catch (e) {}
};
const SEC88_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if (p === "/api/sec/arsip" || p === "/api/sec/jejak") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    const ip = request.headers.get("CF-Connecting-IP") || "x";
    if (!hit("sec:" + ip, 200, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    const db = secDb(env);
    if (!db) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
    try {
      await secInit(db);
      if (p === "/api/sec/arsip") {
        const r = await db
          .prepare(
            "SELECT id, at, last_at, kind, sev, ip, country, city, lat, lon, n, status, ack, note, sim FROM sec_incidents WHERE status IN ('ditangani','selesai') ORDER BY last_at DESC LIMIT 200",
          )
          .all();
        return out({ arsip: (r && r.results) || [] });
      }
      const q = url.searchParams,
        tip = String(q.get("ip") || "");
      const n = (v) => {
        const x = parseInt(v, 10);
        return isFinite(x) ? x : 0;
      };
      if (!secIpOk(tip)) return out({ events: [] });
      const r = await db
        .prepare(
          "SELECT at, kind, country, actor, detail FROM sec_events WHERE ip = ?1 AND at BETWEEN ?2 AND ?3 ORDER BY at DESC LIMIT 80",
        )
        .bind(tip, n(q.get("a")), n(q.get("b")))
        .all();
      return out({ events: (r && r.results) || [] });
    } catch (e) {
      return out({ error: "Gagal memuat arsip" }, 500);
    }
  }
  return SEC88_API0(request, env, url);
};
(function () {
  var P = [
    [
      "inc1",
      `var L=d.level,T=`,
      `var INC=d.incidents.filter(function(i){return i.status==="baru"}),OPN=INC.length,L=d.alarm?"bahaya":(INC.some(function(i){return i.sev>=2})?"waspada":"aman"),T=`,
    ],
    ["kpi", `(d.open?"rd":"gn")+'"><b>'+d.open+'</b>`, `(OPN?"rd":"gn")+'"><b>'+OPN+'</b>`],
    [
      "inc2",
      `h+='<div class="sc">Insiden ('+d.incidents.length+')</div>';`,
      `h+='<div class="sc">Insiden baru ('+INC.length+')</div>';`,
    ],
    [
      "inc3",
      `if(!d.incidents.length)h+='<div class="cd"><div class="none">Belum ada insiden. Sistem akan membuatnya otomatis bila ada serangan.</div></div>';`,
      `if(!INC.length)h+='<div class="cd"><div class="none">Tidak ada insiden baru. Yang sudah ditangani ada di Arsip keamanan (menu Lainnya).</div></div>';`,
    ],
    ["inc4", `d.incidents.forEach(function(i){h+=incHtml(i)});`, `INC.forEach(function(i){h+=incHtml(i)});`],
    [
      "fd1",
      `h+='<div class="sc">Log langsung</div>`,
      `var AI88={},OI88={};d.incidents.forEach(function(i){if(i.status==="baru")OI88[i.ip]=1;else AI88[i.ip]=Math.max(AI88[i.ip]||0,i.last_at)});var FD=d.feed.filter(function(f){return !(AI88[f.ip]&&!OI88[f.ip]&&f.at<=AI88[f.ip]+60)});h+='<div class="sc">Log langsung</div>`,
    ],
    [
      "fd2",
      `if(!d.feed.length)h+='<span class="t">menunggu kejadian...</span>';`,
      `if(!FD.length)h+='<span class="t">tidak ada kejadian baru...</span>';`,
    ],
    ["fd3", `d.feed.forEach(function(f){`, `FD.forEach(function(f){`],
    [
      "kl",
      `banjir:["b","banjir permintaan"]}`,
      `banjir:["b","banjir permintaan"],blokir_otomatis:["o","IP diblokir otomatis"]}`,
    ],
    [
      "rnd",
      `var c=$("main81");if(!c||c.style.display==="none")return;`,
      `var c=$("main81");if(!c||c.style.display==="none")return;if(VW88==="arsip"){renderArs();return}`,
    ],
    ["buka", `function bukaSek(){`, `function bukaSek(keep){if(keep!==true)VW88="";`],
    [
      "judul",
      `if(tt)tt.textContent="Keamanan";`,
      `if(tt)tt.textContent=VW88==="arsip"?"Arsip keamanan":"Keamanan";`,
    ],
    ["rf", `closest("#rf")&&cur)bukaSek()`, `closest("#rf")&&cur)bukaSek(VW88==="arsip")`],
    ["tutup", `function tutupSek(){cur=false;`, `function tutupSek(){VW88="";cur=false;`],
    [
      "sheet",
      `h+='</div></div>';o.innerHTML=h;document.body.appendChild(o);`,
      `h+='<button type="button" data-ar="1">'+ARCI88+'Arsip keamanan</button></div></div>';o.innerHTML=h;document.body.appendChild(o);var ab=o.querySelector("[data-ar]");if(ab)ab.onclick=function(){o.remove();bukaArs()};`,
    ],
    [
      "toast",
      `status:b.value});poll(true)}`,
      `status:b.value});if(b.value!=="baru")toast("Dipindah ke Arsip keamanan (menu Lainnya)");poll(true)}`,
    ],
    [
      "kode",
      `var PRIM=["sum","ord","usr","sek"];`,
      `var VW88="",ARD88=null,ARJ88="",ARF88="all",ARX88={};
var ARCI88='<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg>';
function bukaArs(){VW88="arsip";ARD88=null;ARJ88="";ARX88={};bukaSek(true);var tt=$("ttl");if(tt)tt.textContent="Arsip keamanan"}
async function loadArs(){
try{var r=await api("/api/sec/arsip");var j=JSON.stringify(r.arsip);if(j!==ARJ88){ARJ88=j;ARD88=r.arsip;drawArs()}}
catch(e){if(!ARD88&&VW88==="arsip"){var c=$("main81");if(c)c.innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}}
function renderArs(){
if(!ARD88){var c=$("main81");if(c)c.innerHTML='<div class="empty">Memuat arsip...</div>'}else drawArs();
loadArs()}
function chip88(k,t){return '<button type="button" class="ch88'+(ARF88===k?' on':'')+'" data-f="'+k+'">'+t+'</button>'}
function logHtml88(i){
var e=ARX88[i.id],h='<div class="term lg88">';
if(e==="x")h+='<span class="t">memuat...</span>';
else if(!e.length)h+='<span class="t">tidak ada log tersimpan untuk insiden ini (log dihapus otomatis setelah 90 hari).</span>';
else e.forEach(function(f){var k=KL[f.kind]||["o",f.kind];h+='<div><span class="t">'+ftgl(f.at)+'</span> <span class="'+k[0]+'">'+esc(k[1])+'</span>'+(f.detail?' <span class="t">'+esc(f.detail)+'</span>':'')+'</div>'});
return h+'</div>'}
function arsHtml(i){
var h='<div class="inc '+i.status+'" style="--sc:'+SC[i.sev]+'"><div class="hd"><span class="tg">'+SV[i.sev]+'</span><b>'+esc(i.kind)+'</b></div>'
+'<small>SEC-'+String(10000+i.id).slice(1)+' &middot; '+(i.status==="selesai"?"Selesai":"Ditangani")+' &middot; terakhir '+ftgl(i.last_at)+'</small>'
+'<div class="mt">'+(i.ip&&i.ip!=="-"?esc(i.ip)+' &middot; '+esc(lokasi(i))+' &middot; ':'')+esc(i.n)+' kejadian'+(i.note?'<br>Catatan: '+esc(i.note):'')+'</div>'
+'<div class="ac"><button class="bt" data-a="lg" data-id="'+i.id+'" type="button">'+(ARX88[i.id]?'Tutup log':'Lihat log')+'</button>'
+'<button class="bt" data-a="bk" data-id="'+i.id+'" type="button">Buka kembali</button>'
+(i.ip&&i.ip!=="-"&&i.sim!==1?'<button class="bt rd" data-a="bl" data-id="'+i.id+'" type="button">Blokir IP</button>':'')+'</div>';
if(ARX88[i.id])h+=logHtml88(i);
return h+'</div>'}
function drawArs(){
var c=$("main81");if(!c||c.style.display==="none"||VW88!=="arsip")return;
var L=ARD88||[],sh=L.filter(function(i){return ARF88==="all"||i.status===ARF88});
var nd=L.filter(function(i){return i.status==="ditangani"}).length,ns=L.length-nd;
var h='<div class="s81"><div class="hero aman"><div class="ring">'+ARCI88+'</div><div><small>ARSIP KEAMANAN</small><h2>'+L.length+' INSIDEN</h2><p>Insiden yang sudah ditangani atau selesai disimpan di sini, lengkap dengan lognya.</p></div></div>';
h+='<div class="fl88">'+chip88("all","Semua ("+L.length+")")+chip88("ditangani","Ditangani ("+nd+")")+chip88("selesai","Selesai ("+ns+")")+'</div>';
if(!sh.length)h+='<div class="cd"><div class="none">Belum ada insiden di arsip.</div></div>';
sh.forEach(function(i){h+=arsHtml(i)});
h+='</div>';c.innerHTML=h;bindArs(c)}
function bindArs(c){
Array.prototype.forEach.call(c.querySelectorAll(".ch88"),function(b){b.onclick=function(){ARF88=b.getAttribute("data-f");drawArs()}});
Array.prototype.forEach.call(c.querySelectorAll(".bt[data-a]"),function(b){b.onclick=async function(){
var a=b.getAttribute("data-a"),id=+b.getAttribute("data-id"),i=(ARD88||[]).filter(function(x){return x.id===id})[0];if(!i)return;
try{
if(a==="lg"){if(ARX88[id]){delete ARX88[id];drawArs();return}ARX88[id]="x";drawArs();var r=await api("/api/sec/jejak?ip="+encodeURIComponent(i.ip)+"&a="+(i.at-600)+"&b="+(i.last_at+600));ARX88[id]=r.events||[];drawArs()}
else if(a==="bk"){await aksi({aksi:"status",id:id,status:"baru"});toast("Insiden dibuka kembali");ARJ88="";poll(true);loadArs()}
else if(a==="bl")blokir(i)
}catch(e){delete ARX88[id];toast(e.message)}}})}
var PRIM=["sum","ord","usr","sek"];`,
    ],
    [
      "css",
      `.s81 .term .t{color:#6f7da8}"`,
      `.s81 .term .t{color:#6f7da8}"
+".s81 .fl88{display:flex;gap:8px;overflow-x:auto;margin:6px 0 4px}.s81 .ch88{flex:none;padding:8px 14px;border-radius:99px;border:1px solid var(--line);background:#121a38;color:var(--fg);font:inherit;font-size:12.5px}.s81 .ch88.on{border-color:var(--ac);background:#1a2447}.s81 .lg88{margin-top:10px;max-height:240px;overflow:auto;font-size:12px;line-height:1.6}.sh81 .gr button svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"`,
    ],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("bukaArs") >= 0) continue;
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    ADMIN_ADDON[i] = t;
    ok++;
  }
  if (!ok) ADMIN_ADDON.push("console.warn('langkah88 gagal: " + bad.join(",") + "')");
})();
