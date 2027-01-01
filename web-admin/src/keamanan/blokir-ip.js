// Tombol blokir IP
if (!globalThis.__d125) {
  globalThis.__d125 = 1;
  {
    const D5_SQL =
      "CREATE TABLE IF NOT EXISTS sec_block (ip TEXT PRIMARY KEY, until INTEGER, reason TEXT, at INTEGER)";
    // Bereskan apa pun di database yang menahan penulisan ke daftar blokir
    const d5Fix = async (db) => {
      const done = [];
      const rows = async (q) => {
        const r = await db.prepare(q).all();
        return (r && r.results) || [];
      };
      for (const t of await rows(
        "SELECT name FROM sqlite_master WHERE type = 'trigger' AND lower(tbl_name) = 'sec_block'",
      )) {
        await db.prepare('DROP TRIGGER IF EXISTS "' + String(t.name).split('"').join('""') + '"').run();
        done.push("Pemicu penahan dihapus: " + t.name);
      }
      const obj = (await rows("SELECT type, sql FROM sqlite_master WHERE lower(name) = 'sec_block'"))[0];
      if (obj && obj.type === "view") {
        await db.prepare("DROP VIEW sec_block").run();
        done.push("Tampilan palsu sec_block dihapus");
      } else if (obj) {
        const cols = await rows("PRAGMA table_info(sec_block)");
        const names = cols.map((c) => String(c.name).toLowerCase());
        const pk = cols
          .filter((c) => c.pk)
          .map((c) => String(c.name).toLowerCase())
          .join(",");
        const bad =
          ["ip", "until", "reason", "at"].some((n) => names.indexOf(n) < 0) ||
          pk !== "ip" ||
          /check\s*\(/i.test(String(obj.sql || ""));
        if (bad) {
          const lama = "sec_block_lama_" + secNow() + "_" + Math.floor(Math.random() * 1000000);
          await db.prepare("ALTER TABLE sec_block RENAME TO " + lama).run();
          done.push("Tabel blokir rusak disimpan sebagai " + lama + " lalu dibuat baru");
        }
      }
      await db.prepare(D5_SQL).run();
      return done;
    };
    const d5Write = async (db, ip, secs, reason) => {
      const now = secNow();
      await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(ip).run();
      await db
        .prepare("INSERT INTO sec_block (ip, until, reason, at) VALUES (?1,?2,?3,?4)")
        .bind(ip, now + secs, reason, now)
        .run();
      const r = await db.prepare("SELECT until FROM sec_block WHERE ip = ?1").bind(ip).first();
      return !!(r && r.until > now);
    };
    const d5Allowed = async (db, ip) => {
      try {
        const r = await db.prepare("SELECT until FROM sec_allow WHERE ip = ?1").bind(ip).first();
        return !!(r && r.until > secNow());
      } catch (e) {
        return false;
      }
    };
    const D5_API0 = api;
    // @ts-ignore
    api = async function (request, env, url) {
      const p = url.pathname;
      let b = null;
      let cek = false;
      if (request.method === "POST") {
        if (p === "/api/def/diag") cek = true;
        else if (p === "/api/def/block" || p === "/api/sec/aksi") {
          try {
            b = await request.clone().json();
          } catch (e) {
            b = null;
          }
          if (p === "/api/sec/aksi" && !(b && b.aksi === "blokir")) b = null;
        }
      }
      if (!cek && !b) return D5_API0(request, env, url);
      const ip = request.headers.get("CF-Connecting-IP") || "x";
      const origin = request.headers.get("Origin");
      if (request.headers.get("X-Admin") !== "1" || (origin && origin !== url.origin))
        return send({ error: "Permintaan ditolak" }, 403);
      if (!hit("d125:" + ip, 60, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
      if (!cfg(env).key) return send({ error: "Server admin belum dikonfigurasi" }, 503);
      const a = await authenticate(request, env);
      if (!a) return send({ error: "Belum masuk" }, 401);
      const out = (d, st = 200) => send(d, st, a.set);
      const db = secDb(env);
      if (!db) return out({ error: "Binding D1 bernama DB belum dipasang di worker admin" }, 503);
      try {
        if (cek) {
          const lap = [];
          const fixed = await d5Fix(db);
          lap.push(fixed.length ? "Diperbaiki: " + fixed.join("; ") : "Database: tidak ada penahan");
          const uji = "192.0.2.254";
          const ok = await d5Write(db, uji, 60, "uji sistem");
          await db.prepare("DELETE FROM sec_block WHERE ip = ?1").bind(uji).run();
          lap.push(ok ? "Uji blokir: BERHASIL" : "Uji blokir: GAGAL (data tidak tersimpan)");
          const n = await db
            .prepare("SELECT count(*) AS n FROM sec_block WHERE until > ?1")
            .bind(secNow())
            .first();
          lap.push("IP sedang diblokir: " + ((n && n.n) || 0));
          lap.push("IP kamu: " + ip + " (IP ini tidak bisa diblokir)");
          return out({ ok, lap });
        }
        const t = String((b && b.ip) || "").trim();
        if (!secIpOk(t) || t === "x") return out({ error: "Alamat IP tidak valid: " + t.slice(0, 45) }, 400);
        if (t === ip) return out({ error: "Itu alamat IP kamu sendiri, tidak bisa diblokir" }, 400);
        await d5Fix(db);
        if (await d5Allowed(db, t))
          return out(
            { error: "IP ini ada di daftar aman. Hapus dulu di menu Pertahanan, baru blokir." },
            400,
          );
        const jam = [1, 24, 168, 720].indexOf(b.jam) >= 0 ? b.jam : 24;
        if (
          !(await d5Write(db, t, jam * 3600, String(b.alasan || "Diblokir manual oleh admin").slice(0, 120)))
        )
          return out(
            { error: "Database tidak menyimpan blokir. Buka IP Diblokir lalu tekan Cek & perbaiki." },
            500,
          );
        SEC_BLK.delete(t);
        try {
          await writeLog(env, a.email || "admin", "blokir_ip", { note: t + " " + jam + " jam" });
        } catch (e) {}
        return out({ ok: true });
      } catch (e) {
        return out({ error: "Gagal: " + String((e && e.message) || e).slice(0, 180) }, 500);
      }
    };
  }

  ADMIN_ADDON.push(`(function(){
if(window.__pd125)return;window.__pd125=1;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function kartu(){
var box=document.getElementById("pd123in");if(!box||document.getElementById("cek125"))return;
var h=document.querySelector("#pd123 h3");if(!h||h.textContent!=="IP Diblokir"||!box.querySelector("select"))return;
var c=el("div","cd");c.id="cek125";c.appendChild(el("h4","","Blokir tidak jalan?"));
var btn=el("button","pr","Cek & perbaiki");btn.type="button";
var res=el("div","non","");
btn.onclick=function(){res.textContent="Memeriksa...";
fetch("/api/def/diag",{method:"POST",credentials:"same-origin",headers:{"X-Admin":"1","Content-Type":"application/json"},body:"{}"}).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}
res.textContent="";
if(j&&j.lap){j.lap.forEach(function(s){res.appendChild(el("div","",s))})}else{res.textContent="Kode "+r.status+": "+((j&&j.error)||t.slice(0,150))}})}).catch(function(e){res.textContent="Gagal terhubung: "+e.message})};
c.appendChild(btn);c.appendChild(res);box.appendChild(c)}
new MutationObserver(kartu).observe(document.body,{childList:true,subtree:true});
})();`);
}
