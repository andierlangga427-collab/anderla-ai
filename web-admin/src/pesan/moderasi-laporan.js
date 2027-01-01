// Moderasi laporan chat
// Tindakan: abaikan, selesai, hapus pesan yang dilaporkan, sembunyikan akun dari Global, batasi chat 7 hari, cabut batas.
const LAP96_ACT = ["abaikan", "selesai", "hapus_pesan", "sembunyikan", "batasi", "cabut"];
function lap96Ids(list) {
  return Array.from(new Set(list.filter((x) => /^[0-9a-f-]{36}$/i.test(String(x)))));
}
async function lap96Api(request, env, url, a, out) {
  const p = url.pathname;
  if (p === "/api/lap" && request.method === "GET") {
    const all = url.searchParams.get("s") === "semua";
    const r = await sbJson(
      env,
      "/rest/v1/chat_reports?select=id,reporter,reported,msg_id,reason,status,created_at,handled_at,handled_note&order=id.desc&limit=40" +
        (all ? "" : "&status=eq.baru"),
    );
    if (!r.ok || !Array.isArray(r.data))
      return out({ error: "Tabel laporan belum siap. Jalankan SQL langkah 96a." + why(r) }, 502);
    const rows = r.data;
    const uids = lap96Ids(rows.reduce((l, x) => l.concat([x.reporter, x.reported]), []));
    const mids = Array.from(new Set(rows.map((x) => x.msg_id).filter((x) => Number.isInteger(x))));
    let prof = {},
      msgs = {};
    if (uids.length) {
      const pr = await sbJson(
        env,
        "/rest/v1/chat_profiles?select=user_id,name,username,visible,suspended_until&user_id=in.(" +
          uids.join(",") +
          ")",
      );
      (pr.ok && Array.isArray(pr.data) ? pr.data : []).forEach((x) => {
        prof[x.user_id] = x;
      });
    }
    if (mids.length) {
      const mr = await sbJson(
        env,
        "/rest/v1/chat_messages?select=id,body,deleted_at&id=in.(" + mids.join(",") + ")",
      );
      (mr.ok && Array.isArray(mr.data) ? mr.data : []).forEach((x) => {
        msgs[x.id] = x;
      });
    }
    const who = (id) => {
      const x = prof[id] || {};
      return {
        id,
        name: x.name || "Akun",
        username: x.username || "",
        hidden: x.visible === false,
        until: x.suspended_until || null,
      };
    };
    const cnt = await sbJson(env, "/rest/v1/chat_reports?select=id&status=eq.baru&limit=100");
    return out({
      baru: cnt.ok && Array.isArray(cnt.data) ? cnt.data.length : 0,
      items: rows.map((x) => {
        const m = x.msg_id != null ? msgs[x.msg_id] : null;
        return {
          id: x.id,
          status: x.status,
          reason: x.reason || "",
          at: x.created_at,
          done: x.handled_at,
          note: x.handled_note || "",
          reporter: who(x.reporter),
          reported: who(x.reported),
          msg: m
            ? {
                id: m.id,
                body: m.deleted_at ? "" : String(m.body || "").slice(0, 300),
                deleted: !!m.deleted_at,
              }
            : null,
        };
      }),
    });
  }
  if (p === "/api/lap/act" && request.method === "POST") {
    let b;
    try {
      b = await request.json();
    } catch (e) {
      return out({ error: "Permintaan tidak valid" }, 400);
    }
    const id = Number(b && b.id),
      act = String((b && b.act) || "");
    if (!Number.isInteger(id) || id < 1 || LAP96_ACT.indexOf(act) < 0)
      return out({ error: "Permintaan tidak valid" }, 400);
    const rr = await sbJson(env, "/rest/v1/chat_reports?select=id,reported,msg_id&id=eq." + id);
    const rep = rr.ok && Array.isArray(rr.data) ? rr.data[0] : null;
    if (!rep) return out({ error: "Laporan tidak ditemukan" }, 404);
    const patch = (path, body) =>
      sbFetch(env, path, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(body),
      });
    let res = null,
      note = act;
    if (act === "hapus_pesan") {
      if (!Number.isInteger(rep.msg_id)) return out({ error: "Laporan ini tidak menyertakan pesan." }, 400);
      res = await patch("/rest/v1/chat_messages?id=eq." + rep.msg_id, {
        deleted_at: new Date().toISOString(),
      });
    } else if (act === "sembunyikan") {
      res = await patch("/rest/v1/chat_profiles?user_id=eq." + rep.reported, { visible: false });
    } else if (act === "batasi") {
      res = await patch("/rest/v1/chat_profiles?user_id=eq." + rep.reported, {
        suspended_until: new Date(Date.now() + 7 * 86400000).toISOString(),
        suspend_reason: "Laporan #" + id,
      });
      note = "batasi 7 hari";
    } else if (act === "cabut") {
      res = await patch("/rest/v1/chat_profiles?user_id=eq." + rep.reported, {
        suspended_until: null,
        suspend_reason: null,
      });
      note = "cabut batas";
    }
    if (res && !res.ok)
      return out(
        { error: "Gagal menjalankan tindakan (" + res.status + "). Sudah menjalankan SQL 96a?" },
        502,
      );
    const st = act === "abaikan" ? "diabaikan" : "ditangani";
    const up = await patch("/rest/v1/chat_reports?id=eq." + id, {
      status: st,
      handled_at: new Date().toISOString(),
      handled_note: (note + " oleh " + (a.email || "admin")).slice(0, 120),
    });
    if (!up.ok) return out({ error: "Gagal memperbarui laporan. Sudah menjalankan SQL 96a?" }, 502);
    try {
      if (typeof writeLog === "function") await writeLog(env, a.email || "admin", "lap_" + act, { id });
    } catch (e) {}
    return out({ ok: true });
  }
  return null;
}
const LAP96_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if (p === "/api/lap" || p === "/api/lap/act") {
    if (request.method !== "GET") {
      if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
    }
    if (!hit("lap:" + (request.headers.get("CF-Connecting-IP") || "x"), 120, 60000))
      return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    const r = await lap96Api(request, env, url, a, out);
    if (r) return r;
  }
  return LAP96_API0(request, env, url);
};
(function () {
  var X = `var LP96=null,LP96T=0,LP96B=false,LP96ALL=false;
function lp96ago(iso){var s=Math.floor((Date.now()-new Date(iso).getTime())/1000);if(s<60)return "baru saja";if(s<3600)return Math.floor(s/60)+" menit lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"}
function lp96who(x){var h=esc(x.name)+(x.username?' <small style="opacity:.7">@'+esc(x.username)+'</small>':'');if(x.until&&new Date(x.until)>new Date())h+=' <span class="bl">[dibatasi]</span>';if(x.hidden)h+=' <span class="bl">[disembunyikan]</span>';return h}
function lp96html(d){
if(d.error)return '<div class="none">'+esc(d.error)+'</div>';
var h='<div style="display:flex;gap:8px;margin-bottom:8px"><button class="lb81" type="button" data-lp="mode">'+(LP96ALL?"Hanya yang baru":"Lihat semua (termasuk selesai)")+'</button></div>';
if(!d.items.length)return h+'<div class="none">'+(LP96ALL?"Belum ada laporan.":"Tidak ada laporan baru.")+'</div>';
d.items.forEach(function(x){
var open=x.status==="baru";
h+='<div class="lp96c"><div class="lp96h"><b>#'+x.id+'</b> <small>'+lp96ago(x.at)+'</small><span class="lp96s '+(open?"nw":"dn")+'">'+esc(x.status)+'</span></div>';
h+='<div>Dilaporkan: '+lp96who(x.reported)+'</div><div><small>Pelapor: '+esc(x.reporter.name)+'</small></div>';
if(x.reason)h+='<div class="lp96r">Alasan: '+esc(x.reason)+'</div>';
if(x.msg)h+='<div class="lp96m">'+(x.msg.deleted?"[pesan sudah dihapus]":esc(x.msg.body||"[kosong]"))+'</div>';
if(open){h+='<div class="lp96b">';
h+='<button type="button" class="lb81" data-lp="abaikan" data-id="'+x.id+'">Abaikan</button>';
if(x.msg&&!x.msg.deleted)h+='<button type="button" class="lb81" data-lp="hapus_pesan" data-id="'+x.id+'">Hapus pesan</button>';
h+='<button type="button" class="lb81" data-lp="sembunyikan" data-id="'+x.id+'">Sembunyikan akun</button>';
if(x.reported.until&&new Date(x.reported.until)>new Date())h+='<button type="button" class="lb81" data-lp="cabut" data-id="'+x.id+'">Cabut batas</button>';
else h+='<button type="button" class="lb81" data-lp="batasi" data-id="'+x.id+'">Batasi chat 7 hari</button>';
h+='<button type="button" class="lb81" data-lp="selesai" data-id="'+x.id+'">Tandai selesai</button></div>'}
else if(x.note)h+='<div><small style="opacity:.7">'+esc(x.note)+'</small></div>';
h+='</div>'});
return h}
function lp96draw(){var e=$("lp96");if(!e)return;e.innerHTML=lp96html(LP96||{items:[]});
e.onclick=function(ev){var b=ev.target.closest?ev.target.closest("[data-lp]"):null;if(!b)return;var k=b.getAttribute("data-lp");
if(k==="mode"){LP96ALL=!LP96ALL;LP96T=0;lp96();return}
var id=+b.getAttribute("data-id");
var msg={hapus_pesan:"Hapus pesan yang dilaporkan?",sembunyikan:"Sembunyikan akun ini dari daftar Global?",batasi:"Batasi akun ini 7 hari (tidak bisa kirim pesan, telepon, story, atau minta kontak)?"}[k];
if(msg&&!confirm(msg))return;
b.disabled=true;
api("/api/lap/act",{method:"POST",body:{id:id,act:k}}).then(function(){toast("Laporan diproses.");LP96T=0;lp96()}).catch(function(er){b.disabled=false;toast(er&&er.message?er.message:"Gagal")})}}
function lp96(){var e=$("lp96");if(!e)return;
if(!document.getElementById("css96")){var st=document.createElement("style");st.id="css96";st.textContent=".lp96c{padding:12px;margin:0 0 10px;border-radius:14px;background:rgba(255,255,255,.05);line-height:1.5;font-size:14px}.lp96h{display:flex;align-items:center;gap:8px;margin-bottom:4px}.lp96s{margin-left:auto;font-size:11px;padding:2px 9px;border-radius:99px}.lp96s.nw{background:rgba(255,122,69,.2);color:#ff9a6a}.lp96s.dn{background:rgba(120,200,140,.18);color:#8fd3a0}.lp96r{opacity:.85}.lp96m{margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.28);font-size:13px;word-break:break-word}.lp96b{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}";document.head.appendChild(st)}
if(LP96)lp96draw();
if(LP96B||Date.now()-LP96T<40000)return;LP96B=true;
api("/api/lap?s="+(LP96ALL?"semua":"baru")).then(function(r){LP96=r;LP96T=Date.now();lp96draw()}).catch(function(er){if(!LP96){var e2=$("lp96");if(e2)e2.innerHTML='<div class="none">'+esc(er&&er.message?er.message:"Gagal memuat laporan")+'</div>'}}).then(function(){LP96B=false})}
setInterval(lp96,45000);
`;
  var P = [
    [
      "kartu",
      `h+='<div class="sc">Sensor</div>`,
      `h+='<div class="sc">Laporan pengguna</div><div class="cd" id="lp96"><div class="none">Memuat...</div></div>';h+='<div class="sc">Sensor</div>`,
    ],
    ["panggil", `drawMap($("mp81"),d.geo);`, `drawMap($("mp81"),d.geo);lp96();`],
    ["fungsi", `function drawMap(cv,geo){`, X + `function drawMap(cv,geo){`],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("lp96") >= 0) continue;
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
  if (!ok) ADMIN_ADDON.push("console.warn('langkah96 gagal: " + bad.join(",") + "')");
})();
