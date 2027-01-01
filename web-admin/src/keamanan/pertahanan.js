// Pertahanan berlapis
if (!globalThis.__d124) {
  globalThis.__d124 = 1;
  {
    const DA = { allow: new Map(), trust: new Map() };
    async function daInit(db) {
      await secInit(db);
      await db
        .prepare(
          "CREATE TABLE IF NOT EXISTS sec_allow (ip TEXT PRIMARY KEY, label TEXT, until INTEGER, at INTEGER)",
        )
        .run();
    }
    async function daAllowed(env, ip) {
      const db = secDb(env);
      if (!db || !ip || ip === "x") return false;
      const now = Date.now();
      const c = DA.allow.get(ip);
      if (c && now - c.t < 60000) return c.b;
      let b = false;
      try {
        await daInit(db);
        const r = await db.prepare("SELECT until FROM sec_allow WHERE ip = ?1").bind(ip).first();
        b = !!(r && r.until > Math.floor(now / 1000));
      } catch (e) {}
      if (DA.allow.size > 500) DA.allow.clear();
      DA.allow.set(ip, { b, t: now });
      return b;
    }
    async function daTrust(env, ip, label, days) {
      const db = secDb(env);
      if (!db || !secIpOk(ip) || ip === "x") return false;
      const now = secNow();
      await daInit(db);
      await db
        .prepare(
          "INSERT INTO sec_allow (ip, label, until, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET label = ?2, until = ?3, at = ?4",
        )
        .bind(ip, String(label || "Admin").slice(0, 40), now + (days || 30) * 86400, now)
        .run();
      await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(ip).run();
      SEC_BLK.delete(ip);
      DA.allow.set(ip, { b: true, t: Date.now() });
      return true;
    }
    async function daSig(key, msg) {
      const k = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(key),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const s = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
      return Array.from(new Uint8Array(s))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 40);
    }
    function daEq(a, b) {
      a = String(a);
      b = String(b);
      let d = a.length ^ b.length;
      for (let i = 0; i < Math.max(a.length, b.length); i++)
        d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
      return d === 0;
    }
    async function daVip(request, env) {
      const key = String(env.VIP_KEY || "");
      if (key.length < 12) return false;
      const m = /(?:^|;\s*)vip123=([^;]+)/.exec(request.headers.get("Cookie") || "");
      if (!m) return false;
      const parts = decodeURIComponent(m[1]).split(".");
      const exp = parseInt(parts[0], 10);
      if (!isFinite(exp) || exp < secNow() || !parts[1]) return false;
      return daEq(parts[1], await daSig(key, "vip123|" + exp));
    }
    // Admin tidak pernah ditolak oleh daftar blokir
    const DA_SB0 = secBlocked;
    // @ts-ignore
    secBlocked = async function (env, ip) {
      if (await daAllowed(env, ip)) return false;
      return DA_SB0(env, ip);
    };
    const DA_SS0 = secStatus;
    // @ts-ignore
    secStatus = async function (env, out) {
      const bl = new Set();
      try {
        const db = secDb(env);
        const r = await db.prepare("SELECT ip FROM sec_block WHERE until > ?1").bind(secNow()).all();
        ((r && r.results) || []).forEach((x) => bl.add(x.ip));
      } catch (e) {}
      return DA_SS0(env, (d, st) => {
        if (bl.size && d && Array.isArray(d.incidents)) {
          const f = (x) => !bl.has(x.ip);
          d.incidents = d.incidents.filter(f);
          d.feed = (d.feed || []).filter(f);
          d.alarm_items = (d.alarm_items || []).filter(f);
          d.open = d.incidents.filter((i) => i.status !== "selesai").length;
          d.alarm = d.alarm_items.length > 0;
          d.level = d.alarm
            ? "bahaya"
            : d.incidents.some((i) => i.status !== "selesai" && i.sev >= 2)
              ? "waspada"
              : "aman";
        }
        return out(d, st);
      });
    };
    const DA_API0 = api;
    // @ts-ignore
    api = async function (request, env, url) {
      const p = url.pathname;
      const ip = request.headers.get("CF-Connecting-IP") || "x";
      const db = secDb(env);
      if (db && p.indexOf("/api/auth-vip-") === 0) {
        const key = String(env.VIP_KEY || "");
        if (key.length >= 12 && daEq(p.slice(14), key)) {
          const exp = secNow() + 30 * 86400;
          try {
            await daTrust(env, ip, "VIP (jalur rahasia)", 30);
          } catch (e) {}
          const tok = exp + "." + (await daSig(key, "vip123|" + exp));
          return new Response(null, {
            status: 302,
            headers: {
              Location: "/",
              "Set-Cookie":
                "vip123=" +
                encodeURIComponent(tok) +
                "; Max-Age=2592000; Path=/; HttpOnly; Secure; SameSite=Lax",
              "Cache-Control": "no-store",
            },
          });
        }
        if (!hit("vipg:" + ip, 5, 600000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
        return send({ error: "Tidak ditemukan" }, 404);
      }
      if (db && p.indexOf("/api/") === 0 && ip !== "x" && (await daVip(request, env))) {
        const t = DA.trust.get(ip) || 0;
        if (Date.now() - t > 600000) {
          DA.trust.set(ip, Date.now());
          try {
            await daTrust(env, ip, "VIP (cookie)", 30);
          } catch (e) {}
        }
      }
      if (db && p === "/api/sec/aksi" && request.method === "POST") {
        try {
          const b = await request.clone().json();
          if (b && b.aksi === "blokir" && (await daAllowed(env, String(b.ip || "").trim())))
            return send({ error: "Alamat ini ada di daftar aman (admin), tidak bisa diblokir." }, 400);
        } catch (e) {}
      }
      if (db && p === "/api/login" && request.method === "POST") {
        const res = await DA_API0(request, env, url);
        if (res.status === 200) {
          try {
            await daTrust(env, ip, "Admin (login)", 30);
          } catch (e) {}
        }
        return res;
      }
      if (p.indexOf("/api/def/") === 0) {
        if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
        if (request.method !== "GET") {
          const origin = request.headers.get("Origin");
          if (origin && origin !== url.origin) return send({ error: "Permintaan ditolak" }, 403);
        }
        if (!hit("def:" + ip, 120, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
        if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
        const a = await authenticate(request, env);
        if (!a) return send({ error: "Belum masuk" }, 401);
        const out = (d, st = 200) => send(d, st, a.set);
        if (!db) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
        try {
          await daInit(db);
          const now = secNow();
          if (p === "/api/def/info" && request.method === "GET") {
            const allow = await db
              .prepare(
                "SELECT ip, label, until, at FROM sec_allow WHERE until > ?1 ORDER BY at DESC LIMIT 50",
              )
              .bind(now)
              .all();
            const blocks = await db
              .prepare(
                "SELECT ip, until, reason, at FROM sec_block WHERE until > ?1 ORDER BY at DESC LIMIT 100",
              )
              .bind(now)
              .all();
            return out({
              now,
              myip: ip,
              vipSet: String(env.VIP_KEY || "").length >= 12,
              vip: await daVip(request, env),
              allow: (allow && allow.results) || [],
              blocks: (blocks && blocks.results) || [],
            });
          }
          if (request.method !== "POST") return out({ error: "Metode tidak didukung" }, 405);
          let b = {};
          try {
            b = await request.json();
          } catch (e) {}
          const t = String((b && b.ip) || ip).trim();
          if (!secIpOk(t) || t === "x") return out({ error: "Alamat IP tidak valid" }, 400);
          if (p === "/api/def/allow") {
            await daTrust(
              env,
              t,
              String((b && b.label) || (t === ip ? "IP admin" : "Dipercaya")).slice(0, 40),
              [1, 30, 365].indexOf(b && b.days) >= 0 ? b.days : 30,
            );
            await writeLog(env, a.email || "admin", "izinkan_ip", { note: t });
          } else if (p === "/api/def/unallow") {
            await db.prepare("DELETE FROM sec_allow WHERE ip = ?1").bind(t).run();
            DA.allow.delete(t);
            await writeLog(env, a.email || "admin", "cabut_izin_ip", { note: t });
          } else if (p === "/api/def/block") {
            if (t === ip) return out({ error: "Tidak bisa memblokir IP kamu sendiri" }, 400);
            if (await daAllowed(env, t))
              return out({ error: "Alamat ini ada di daftar aman (admin), tidak bisa diblokir." }, 400);
            const jam = [1, 24, 168, 720].indexOf(b && b.jam) >= 0 ? b.jam : 24;
            await db
              .prepare(
                "INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4) ON CONFLICT(ip) DO UPDATE SET until = ?2, reason = ?3, at = ?4",
              )
              .bind(
                t,
                now + jam * 3600,
                String((b && b.alasan) || "Diblokir manual oleh admin").slice(0, 120),
                now,
              )
              .run();
            SEC_BLK.delete(t);
            await writeLog(env, a.email || "admin", "blokir_ip", { note: t + " " + jam + " jam" });
          } else if (p === "/api/def/unblock") {
            await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(t).run();
            SEC_BLK.delete(t);
            await writeLog(env, a.email || "admin", "buka_blokir_ip", { note: t });
          } else return out({ error: "Aksi tidak dikenal" }, 404);
          return out({ ok: true });
        } catch (e) {
          return out({ error: "Gagal memproses" }, 500);
        }
      }
      if (db && p === "/api/sec/arsip") {
        const res = await DA_API0(request, env, url);
        try {
          if (res.status !== 200) return res;
          const j = await res.clone().json();
          const r = await db.prepare("SELECT ip FROM sec_block WHERE until > ?1").bind(secNow()).all();
          const bl = new Set(((r && r.results) || []).map((x) => x.ip));
          if (bl.size && Array.isArray(j.arsip)) {
            j.arsip = j.arsip.filter((x) => !bl.has(x.ip));
            return new Response(JSON.stringify(j), { status: 200, headers: res.headers });
          }
        } catch (e) {}
        return res;
      }
      return DA_API0(request, env, url);
    };
  }
}
ADMIN_ADDON.unshift(`(function(){
if(window.__pd124)return;window.__pd124=1;window.__pd123=1;
var $=function(i){return document.getElementById(i)};
var NL=String.fromCharCode(10);
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var C="#mk111,#mk113{display:none!important}";
C+=".pd123{position:fixed;left:0;right:0;top:0;bottom:0;z-index:30;overflow-y:auto;background:#070a18;color:var(--fg);padding:16px 14px 120px}";
C+=".pd123 .in{max-width:560px;margin:0 auto}";
C+=".pd123 h3{margin:0;font-size:20px}.pd123 .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}";
C+=".pd123 .cd{padding:14px;border-radius:18px;background:#0e1530;border:1px solid var(--line);margin-bottom:12px}";
C+=".pd123 .cd h4{margin:0 0 10px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut)}";
C+=".pd123 .rw{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--line);font-size:13px}.pd123 .rw:first-of-type{border-top:0}";
C+=".pd123 .rw .tx{min-width:0;overflow-wrap:anywhere}.pd123 .rw small{display:block;color:var(--mut);margin-top:2px;font-size:11.5px}";
C+=".pd123 button{font:inherit;font-size:12.5px;padding:7px 14px;border-radius:12px;border:1px solid var(--line);background:#121a38;color:var(--fg);cursor:pointer;flex:none}";
C+=".pd123 button.pr{border-color:var(--ac);background:#1a2447}.pd123 .ok{color:#7dd3a8}.pd123 .no{color:#ff9aa5}.pd123 .non{color:var(--mut);font-size:13px;padding:4px 0}";
C+=".pd123 input,.pd123 select{font:inherit;font-size:14px;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:#121a38;color:var(--fg);width:100%;box-sizing:border-box;margin-bottom:8px}";
C+=".pd123 ol{margin:0;padding-left:18px;font-size:13px;line-height:1.6;color:var(--fg)}";
var st=document.createElement("style");st.id="css123b";st.textContent=C;document.head.appendChild(st);
var IM='<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 8l9 6 9-6"/></svg>';
var IB='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>';
var IS='<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
function p2(n){return n<10?"0"+n:""+n}
function tgl(s){var d=new Date(s*1000+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+" "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}
function api(u,b){var o={credentials:"same-origin",headers:{"X-Admin":"1"}};if(b){o.method="POST";o.headers["Content-Type"]="application/json";o.body=JSON.stringify(b)}return fetch(u,o).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"Gagal");return j})})}
function tutup(){var o=$("pd123");if(o)o.remove()}
function row(a,b,btn){var r=el("div","rw");var t=el("div","tx",a);if(b)t.appendChild(el("small","",b));r.appendChild(t);if(btn)r.appendChild(btn);return r}
function tombol(txt,cls,fn){var b=el("button",cls,txt);b.type="button";b.onclick=fn;return b}
var MODE="def";
function gambar(d){
var box=$("pd123in");if(!box)return;box.textContent="";
if(MODE==="blk"){blokPanel(d,box);return}
var c1=el("div","cd");c1.appendChild(el("h4","","Status"));
c1.appendChild(row("IP kamu: "+d.myip,d.allow.some(function(x){return x.ip===d.myip})?"Ada di daftar aman. Tidak akan pernah diblokir.":"Belum di daftar aman",d.allow.some(function(x){return x.ip===d.myip})?null:tombol("Izinkan IP ini","pr",function(){aksi("/api/def/allow",{ip:d.myip,label:"IP admin"})})));
var vs=el("div","tx");vs.appendChild(document.createTextNode("Jalur VIP rahasia: "));var sp=el("span",d.vipSet?"ok":"no",d.vipSet?"aktif":"belum diatur");vs.appendChild(sp);vs.appendChild(el("small","",d.vipSet?(d.vip?"Cookie VIP ada di perangkat ini.":"Buka alamat VIP sekali di perangkat ini untuk memasang cookie."):"Isi Secret VIP_KEY di worker ini dan worker utama."));
var vr=el("div","rw");vr.appendChild(vs);c1.appendChild(vr);box.appendChild(c1);
var c2=el("div","cd");c2.appendChild(el("h4","","Daftar aman (kebal blokir)"));
if(!d.allow.length)c2.appendChild(el("div","non","Kosong."));
d.allow.forEach(function(x){c2.appendChild(row(x.ip,(x.label||"")+" - sampai "+tgl(x.until),tombol("Hapus","",function(){aksi("/api/def/unallow",{ip:x.ip})})))});
box.appendChild(c2);
var c4=el("div","cd");c4.appendChild(el("h4","","Lapisan pertahanan"));
var ol=document.createElement("ol");
["Tepi Cloudflare: Bot Fight Mode, aturan WAF, filter negara/ASN (diatur di dashboard Cloudflare).","Zero-lockout: jalur VIP rahasia, cookie bertanda tangan, dan IP admin yang login otomatis masuk daftar aman.","Pemblokiran otomatis: banjir permintaan tanpa login, brute-force login, masuk jebakan, memindai celah.","Batas bertahap: wajar lewat, terlalu cepat ditolak 429, terus-menerus diblokir.","Semua blokir tercatat beserta alasannya, dan bisa dibuka lagi dari halaman ini."].forEach(function(s){ol.appendChild(el("li","",s))});
c4.appendChild(ol);box.appendChild(c4)}
function blokPanel(d,box){
var cb=el("div","cd");cb.appendChild(el("h4","","Blokir IP manual"));
var ii=document.createElement("input");ii.type="text";ii.placeholder="Alamat IP, contoh 66.6.6.6";ii.setAttribute("autocomplete","off");ii.setAttribute("inputmode","text");
var ss=document.createElement("select");[["1","1 jam"],["24","24 jam"],["168","7 hari"],["720","30 hari"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];if(o[0]==="24")op.selected=true;ss.appendChild(op)});
var ia=document.createElement("input");ia.type="text";ia.placeholder="Alasan (boleh kosong)";
cb.appendChild(ii);cb.appendChild(ss);cb.appendChild(ia);
cb.appendChild(tombol("Blokir sekarang","pr",function(){var v=ii.value.trim();if(!v){alert("Isi alamat IP dulu");return}aksi("/api/def/block",{ip:v,jam:parseInt(ss.value,10),alasan:ia.value.trim()||"Diblokir manual oleh admin"})}));
box.appendChild(cb);
var c3=el("div","cd");c3.appendChild(el("h4","","IP sedang diblokir ("+d.blocks.length+")"));
if(!d.blocks.length)c3.appendChild(el("div","non","Tidak ada."));
d.blocks.forEach(function(x){c3.appendChild(row(x.ip,(x.reason||"-")+" - sampai "+tgl(x.until),tombol("Buka","",function(){aksi("/api/def/unblock",{ip:x.ip})})))});
box.appendChild(c3);
}
function muat(){api("/api/def/info").then(gambar).catch(function(e){var b=$("pd123in");if(b){b.textContent="";b.appendChild(el("div","cd",e.message))}})}
function aksi(u,b){api(u,b).then(muat).catch(function(e){alert(e.message)})}
function buka(m){
if($("pd123"))return;MODE=m||"def";
var o=el("div","pd123");o.id="pd123";var w=el("div","in");
var h=el("div","hd");h.appendChild(el("h3","",MODE==="blk"?"IP Diblokir":"Pertahanan"));h.appendChild(tombol("Tutup","",tutup));w.appendChild(h);
var b=el("div","");b.id="pd123in";b.appendChild(el("div","non","Memuat..."));w.appendChild(b);o.appendChild(w);document.body.appendChild(o);muat()}
function pasang(){
var m=$("mk113");if(m)m.remove();m=$("mk111");if(m)m.remove();
var ref=document.querySelector('.tabs .tb[data-t="usr"]');
if(!ref)return;
if(!document.querySelector('.tabs .tb[data-t="msk"]')){
var b=ref.cloneNode(false);b.className="tb hid81";b.setAttribute("data-t","msk");b.innerHTML=IM+"Masukan";
b.onclick=function(e){e.stopPropagation();window.open("https://support.anderla-help.my.id/admin","_blank","noopener")};
ref.parentNode.insertBefore(b,ref.nextSibling)}
if(!document.querySelector('.tabs .tb[data-t="def"]')){
var d=ref.cloneNode(false);d.className="tb hid81";d.setAttribute("data-t","def");d.innerHTML=IS+"Pertahanan";
d.onclick=function(e){e.stopPropagation();buka("def")};
ref.parentNode.insertBefore(d,ref.nextSibling)}
if(!document.querySelector('.tabs .tb[data-t="blk"]')){
var k=ref.cloneNode(false);k.className="tb hid81";k.setAttribute("data-t","blk");k.innerHTML=IB+"IP Diblokir";
k.onclick=function(e){e.stopPropagation();buka("blk")};
ref.parentNode.insertBefore(k,ref.nextSibling)}}
pasang();setTimeout(pasang,800);setTimeout(pasang,2000);setTimeout(pasang,4000);
})();`);
