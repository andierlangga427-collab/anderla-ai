// Jadwal ujian dan tanggal sertifikat
if (!globalThis.__h131) {
  globalThis.__h131 = 1;
  {
    const HR = 86400000,
      ZW = 8 * 3600000;
    const J0 = { o: 9180, c: 10080, a: 10620 }; // menit dari Senin 00.00 WITA: Minggu 09.00, Senin 00.00, Senin 09.00
    let J = J0;
    const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const BLN = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];
    const p2 = (/** @type {number} */ n) => (n < 10 ? "0" + n : "" + n);
    const tgl = (/** @type {number} */ ms) => {
      const d = new Date(ms + ZW);
      return d.getUTCDate() + " " + BLN[d.getUTCMonth()] + " " + d.getUTCFullYear();
    };
    const wkt = (/** @type {number} */ ms) => {
      const d = new Date(ms + ZW);
      return (
        HARI[d.getUTCDay()] +
        ", " +
        d.getUTCDate() +
        " " +
        BLN[d.getUTCMonth()].slice(0, 3) +
        " " +
        p2(d.getUTCHours()) +
        "." +
        p2(d.getUTCMinutes()) +
        " WITA"
      );
    };
    const jadwalOk = (/** @type {any} */ j) =>
      !!j &&
      [j.o, j.c, j.a].every(Number.isInteger) &&
      j.o >= 0 &&
      j.o < 10080 &&
      j.c > j.o &&
      j.a >= j.c &&
      j.a < j.o + 10080;

    // @ts-ignore
    blSched = function (/** @type {string} */ wk) {
      const m = Date.parse(wk + "T00:00:00Z") - ZW;
      return { wk, start: m + J.o * 60000, end: m + J.c * 60000, announce: m + J.a * 60000 };
    };

    /** @type {{t:number, v:any}} */
    let CC = { t: 0, v: null };
    // @ts-ignore
    blCfg = async function (/** @type {any} */ env) {
      const now = Date.now();
      if (CC.v && now - CC.t < 2000) return CC.v;
      /** @type {any} */
      const c = { minAvg: 85, minQuiz: 3, examMin: 90, force: null, jadwal: J0 };
      try {
        const db = await blDb(env);
        const r = await db.prepare("SELECT v FROM kv WHERE k = 'bl_cfg'").first();
        if (r && r.v) {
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
        }
      } catch (e) {}
      J = c.jadwal;
      // jadwal khusus selesai sendiri: sehari setelah pengumuman dan sesudah jadwal mingguan minggu itu lewat
      if (c.force && now > c.force.announce + HR && now >= blSched(c.force.wk).announce) c.force = null;
      CC = { t: now, v: c };
      return c;
    };

    let SIAP = false;
    async function db131(/** @type {any} */ env) {
      const db = await blDb(env);
      if (!SIAP) {
        await db
          .prepare(
            "CREATE TABLE IF NOT EXISTS bl_wk (wk TEXT PRIMARY KEY, st INTEGER, en INTEGER, an INTEGER)",
          )
          .run();
        await db
          .prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('bl_patch', ?1, NULL)")
          .bind(JSON.stringify({ v: 131, halaman: OK.halaman, sert: OK.sert, at: Date.now() }))
          .run();
        SIAP = true;
      }
      return db;
    }
    const simpan = async (/** @type {any} */ db, /** @type {any} */ s) => {
      await db
        .prepare("INSERT OR REPLACE INTO bl_wk (wk, st, en, an) VALUES (?1,?2,?3,?4)")
        .bind(s.wk, s.start, s.end, s.announce)
        .run();
    };
    // jendela waktu satu minggu ujian (yang sudah diumumkan tidak ikut berubah saat jadwal diubah)
    async function jendela(
      /** @type {any} */ env,
      /** @type {string} */ wk,
      /** @type {any} */ cfg,
      /** @type {number=} */ fin,
    ) {
      if (cfg.force && cfg.force.wk === wk) return cfg.force;
      const db = await db131(env);
      const r = await db.prepare("SELECT st, en, an FROM bl_wk WHERE wk = ?1").bind(wk).first();
      if (r && r.an <= Date.now()) return { wk, start: r.st, end: r.en, announce: r.an };
      const s = blSched(wk);
      if (fin && (fin < s.start || fin > s.announce)) return { wk, start: fin, end: fin, announce: fin };
      return s;
    }

    const S0 = blState;
    // @ts-ignore
    blState = async function (/** @type {any} */ env, /** @type {string} */ uid, /** @type {string} */ lvl) {
      const db = await db131(env);
      const r = /** @type {any} */ (await S0(env, uid, lvl));
      r.tBuka = wkt(r.start);
      r.tTutup = wkt(r.end);
      r.tUmum = wkt(r.announce);
      r.last = null;
      const cfg = await blCfg(env);
      const q =
        (
          await db
            .prepare(
              "SELECT wk, lvl, score, finished FROM bl_ex WHERE uid = ?1 AND status = 'done' ORDER BY finished DESC LIMIT 3",
            )
            .bind(uid)
            .all()
        ).results || [];
      for (const x of q) {
        const w = await jendela(env, x.wk, cfg, x.finished);
        if (w.announce > Date.now()) continue;
        await blFinalize(env, x.wk, x.lvl);
        const me = /** @type {any} */ (
          (await blBoard(env, x.wk, x.lvl)).find((/** @type {any} */ y) => y.uid === uid)
        );
        r.last = {
          wk: x.wk,
          lvl: x.lvl,
          score: x.score,
          rank: me ? me.rank : "-",
          cert: !!(me && me.cert),
          tgl: tgl(x.finished),
        };
        break;
      }
      return r;
    };

    async function papan(/** @type {any} */ env, /** @type {string} */ uid, /** @type {URL} */ url) {
      const lvl = BL_LVL[url.searchParams.get("lvl") || ""] ? String(url.searchParams.get("lvl")) : "umum";
      const cfg = await blCfg(env),
        now = Date.now(),
        db = await db131(env);
      const tahan = cfg.force && cfg.force.announce > now ? cfg.force.wk : "";
      const c = new Map();
      if (cfg.force && cfg.force.announce <= now) c.set(cfg.force.wk, cfg.force.announce);
      for (const r of (
        await db.prepare("SELECT wk, an FROM bl_wk WHERE an <= ?1 ORDER BY an DESC LIMIT 8").bind(now).all()
      ).results || [])
        if (r.wk !== tahan && !c.has(r.wk)) c.set(r.wk, r.an);
      const cur = blMonday(now);
      for (let i = 0; i < 4; i++) {
        const w = blIso(Date.parse(cur + "T00:00:00Z") - i * 7 * HR);
        if (w !== tahan && !c.has(w) && blSched(w).announce <= now) c.set(w, blSched(w).announce);
      }
      const urut = [...c.entries()].sort((a, b) => b[1] - a[1]);
      let pilih = urut[0];
      for (const x of urut) {
        const n = await db
          .prepare("SELECT COUNT(*) AS n FROM bl_ex WHERE wk = ?1 AND lvl = ?2 AND status = 'done'")
          .bind(x[0], lvl)
          .first();
        if (n && n.n) {
          pilih = x;
          break;
        }
      }
      if (!pilih) return blJson({ wk: null, rows: [], lvl });
      const wk = pilih[0];
      await blFinalize(env, wk, lvl);
      const rows = await blBoard(env, wk, lvl);
      const me = rows.find((/** @type {any} */ r) => r.uid === uid) || null;
      const f = await db
        .prepare("SELECT MIN(finished) AS f FROM bl_ex WHERE wk = ?1 AND lvl = ?2 AND status = 'done'")
        .bind(wk, lvl)
        .first();
      return blJson({
        wk,
        lvl,
        announce: pilih[1],
        tgl: f && f.f ? tgl(f.f) : tgl((await jendela(env, wk, cfg)).start),
        umum: wkt(pilih[1]),
        rows: rows.map((/** @type {any} */ r) => ({
          rank: r.rank,
          name: r.name,
          score: r.score,
          sec: r.sec,
          me: r.uid === uid,
        })),
        me: me ? { rank: me.rank, score: me.score, cert: me.cert } : null,
      });
    }

    const H0 = blHandle;
    // @ts-ignore
    blHandle = async function (/** @type {any} */ request, /** @type {any} */ env, /** @type {URL} */ url) {
      const p = url.pathname.slice("/api/bl/".length);
      await db131(env);
      if (request.method === "GET" && (p === "board" || p === "cert")) {
        const uid = await pdUid(request, env);
        if (!uid) return blJson({ error: "Belum login" }, 401);
        if (p === "board") return papan(env, uid, url);
        const wk = String(url.searchParams.get("wk") || "").slice(0, 10),
          lvl = String(url.searchParams.get("lvl") || "");
        const db = await db131(env);
        const ex = await db
          .prepare("SELECT finished FROM bl_ex WHERE uid = ?1 AND wk = ?2 AND lvl = ?3 AND status = 'done'")
          .bind(uid, wk, lvl)
          .first();
        if (!ex) return H0(request, env, url);
        const w = await jendela(env, wk, await blCfg(env), ex.finished);
        if (w.announce > Date.now())
          return blJson(
            { error: "Sertifikat terbit setelah hasil diumumkan (" + wkt(w.announce) + ")." },
            403,
          );
        const res = await H0(request, env, url);
        if (res.status !== 200) return res;
        const j = /** @type {any} */ (await res.json());
        j.tglUjian = tgl(ex.finished);
        j.tglTerbit = tgl(w.announce);
        await simpan(db, w);
        return blJson(j);
      }
      const res = await H0(request, env, url);
      if (p.indexOf("exam/") === 0 && res.status === 200) {
        const now = Date.now(),
          s = blNow(await blCfg(env), now);
        await simpan(await db131(env), s);
        if (p === "exam/join") {
          const j = /** @type {any} */ (await res.json());
          // waktu pengerjaan tidak melewati jam ujian ditutup
          if (typeof j.left === "number") j.left = Math.min(j.left, Math.max(0, s.end - now));
          return blJson(j);
        }
      }
      return res;
    };

    // verifikasi sertifikat publik: tanggal ujian dan tanggal terbit yang sebenarnya
    const cek = async (/** @type {any} */ request, /** @type {any} */ env, /** @type {URL} */ url) => {
      try {
        const isApi = url.pathname === "/api/bl/verify";
        if ((url.pathname !== "/cek" && !isApi) || request.method !== "GET") return null;
        const no = String(url.searchParams.get("no") || "")
          .trim()
          .slice(0, 40);
        /** @type {any} */
        let out = { valid: false };
        if (/^AA-[0-9]{8}-[A-Z]{3}-[1-3]-[0-9A-Z]{6}$/.test(no)) {
          const db = await db131(env);
          const r = await db
            .prepare("SELECT name, wk, lvl, score, finished FROM bl_ex WHERE cert = ?1")
            .bind(no)
            .first();
          if (r) {
            const w = await jendela(env, r.wk, await blCfg(env), r.finished);
            if (w.announce <= Date.now())
              out = {
                valid: true,
                name: blShort(r.name),
                wk: r.wk,
                lvl: (BL_LVL[r.lvl] || {}).n || r.lvl,
                rank: parseInt(no.split("-")[3], 10) || 0,
                score: r.score,
                ujian: tgl(r.finished),
                terbit: tgl(w.announce),
              };
          }
        }
        if (isApi) return blJson(out);
        const e = (/** @type {any} */ s) =>
          String(s)
            .split("&")
            .join("&amp;")
            .split("<")
            .join("&lt;")
            .split(">")
            .join("&gt;")
            .split('"')
            .join("&quot;");
        const body = out.valid
          ? "<h1>Sertifikat valid</h1><p>Nomor: <b>" +
            e(no) +
            "</b></p><p>Penerima: <b>" +
            e(out.name) +
            "</b></p><p>Peringkat: <b>Juara " +
            out.rank +
            "</b></p><p>Jenjang: <b>" +
            e(out.lvl) +
            "</b></p><p>Tanggal ujian: <b>" +
            e(out.ujian) +
            "</b></p><p>Diterbitkan: <b>" +
            e(out.terbit) +
            "</b></p><p>Nilai: <b>" +
            out.score +
            "</b></p><p><small>Penghargaan internal Anderla AI. Bukan ijazah atau sertifikat resmi pemerintah.</small></p>"
          : "<h1>Sertifikat tidak ditemukan</h1><p>Nomor tidak terdaftar. Periksa kembali nomor pada sertifikat.</p>";
        return new Response(
          '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><meta name="robots" content="noindex"><title>Verifikasi sertifikat Anderla AI</title></head><body>' +
            body +
            '<p><a href="/">Anderla AI</a></p></body></html>',
          {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
          },
        );
      } catch (e) {
        return null;
      }
    };
    const iCek = HOOKS.findIndex((/** @type {any} */ h) => {
      const s = String(h);
      return s.indexOf("isApi") >= 0 && s.indexOf("/cek") >= 0;
    });
    if (iCek >= 0) HOOKS[iCek] = cek;
    else HOOKS.push(cek);

    // ---- perbarui kode halaman yang sudah ada ----
    const OK = { halaman: false, sert: false };
    const NL = "\n";
    const LIVE =
      "var T131=0,B131=false,P131=false;" +
      NL +
      "function kunci131(s){var w=s.week||{},x=s.exam||{};return [s.wk,s.phase,s.start,s.end,s.announce,s.minAvg,s.minQuiz,s.examMin,w.n,w.avg,x.status,x.score,s.last?s.last.wk:''].join('|')}" +
      NL +
      "function live131(){" +
      NL +
      "if(EX.on||LOADING||B131||document.hidden||Date.now()-T131<8000)return;" +
      NL +
      "B131=true;var lv=LVL;" +
      NL +
      "api('/api/bl/state?lvl='+lv).then(function(j){" +
      NL +
      "B131=false;T131=Date.now();" +
      NL +
      "if(j.error||!ROOT||EX.on||lv!==LVL||!ST)return;" +
      NL +
      "var old=ST,beda=kunci131(old)!==kunci131(j);ST=j;OFF=j.now-Date.now();" +
      NL +
      "if(!beda&&!P131)return;" +
      NL +
      "var m=$('mn114'),fm=$('fm114');" +
      NL +
      "var sibuk=$('sh114')||$('md114')||(m&&m.querySelector('textarea'))||(fm&&j.phase==='open'&&old.wk===j.wk);" +
      NL +
      "if(sibuk){P131=true}else{P131=false;render()}" +
      NL +
      "if(j.last&&(!old.last||old.last.wk!==j.last.wk)&&!$('md114'))modal('Hasil ujian sudah diumumkan','Nilai kamu '+j.last.score+', peringkat '+j.last.rank+'.',[{t:'Lihat peringkat',f:function(){TAB='peringkat';render()}},{t:'Nanti',g:1}])" +
      NL +
      "})}" +
      NL +
      "document.addEventListener('visibilitychange',function(){if(!document.hidden)T131=0});" +
      NL;
    const KARTU =
      "if(ST.last)h='<div class=\"cr\"><h3>Hasil ujian terakhir</h3><p>Ujian '+esc(ST.last.tgl)+': nilai <b>'+ST.last.score+'</b>, peringkat <b>'+esc(ST.last.rank)+'</b>.</p>'+(ST.last.cert&&window.__blCert?'<button class=\"btn g\" type=\"button\" id=\"cl131\">Lihat sertifikat</button>':'')+'</div>'+h;" +
      NL +
      "view(h);var c1=$('cl131');if(c1)c1.onclick=function(){window.__blCert(ST.last.wk,ST.last.lvl)};" +
      NL +
      'var g=$("go114")';
    const WAJIB = [
      [
        "function tick(){" + NL + "if(!ST||!ROOT)return;",
        LIVE + "function tick(){" + NL + "if(!ST||!ROOT)return;live131();",
      ],
      ["ST=j;OFF=j.now-Date.now();render()})}", "ST=j;OFF=j.now-Date.now();T131=Date.now();render()})}"],
      [
        "if(ST.at&&left<=-1500&&!LOADING)load()}",
        "if(ST.at&&left<=-1500&&!LOADING&&!B131&&Date.now()-T131>2500){T131=0;live131()}}",
      ],
    ];
    const LAIN = [
      ["view(h);" + NL + 'var g=$("go114")', KARTU],
      // jam ujian ditutup lebih awal oleh admin: hitungan di layar ujian ikut memendek
      [
        "EX.t=setInterval(function(){" + NL + "var l=end-Date.now();",
        "EX.t=setInterval(function(){" +
          NL +
          "if(Date.now()-T131>8000&&!document.hidden){T131=Date.now();api('/api/bl/state?lvl='+LVL).then(function(s){if(EX.on&&s&&!s.error&&s.end){var b=Date.now()+(s.end-s.now);if(b<end-3000)end=Math.max(b,Date.now()+60000)}})}" +
          NL +
          "var l=end-Date.now();",
      ],
      ["Dibuka Minggu 09.00 sampai 24.00 WITA", "Dibuka '+esc(ST.tBuka)+' sampai '+esc(ST.tTutup)+'"],
      [
        "Peringkat diumumkan Senin 09.00 WITA. Sertifikat",
        "Peringkat diumumkan '+esc(ST.tUmum)+'. Sertifikat",
      ],
      [
        "Hasil dan peringkat diumumkan Senin 09.00 WITA. Cek tab Peringkat.</p>",
        "Hasil dan peringkat diumumkan '+esc(ST.tUmum)+'. Cek tab Peringkat.</p>",
      ],
      [
        'Hasil dan peringkat diumumkan Senin 09.00 WITA. Cek tab Peringkat."',
        'Hasil dan peringkat diumumkan sesuai jadwal. Cek tab Peringkat."',
      ],
      ["sebelum Minggu 09.00 WITA.", "sebelum '+esc(ST.tBuka)+'."],
      ["Hasil tampil Senin 09.00 WITA.", "Hasil tampil '+esc(ST.tUmum)+'."],
      [
        "Peringkat pertama diumumkan Senin 09.00 WITA setelah ujian Minggu.",
        "Peringkat tampil setelah hasil ujian diumumkan.",
      ],
      [
        "Ujian minggu '+esc(j.wk)+'. Diumumkan Senin 09.00 WITA.",
        "Ujian '+esc(j.tgl||j.wk)+'. Diumumkan '+esc(j.umum||'sesuai jadwal')+'.",
      ],
    ];
    const SEMUA = [
      ["Diumumkan Senin 09.00 WITA.</p>", "Diumumkan sesuai jadwal ujian.</p>"],
      ["Ujian minggu '+esc(j.wk)+'</span>", "Ujian '+esc(j.tgl||j.wk)+'</span>"],
      ['periode ujian minggu "+j.wk+"', 'ujian tanggal "+(j.tglUjian||j.wk)+"'],
      ['"Ujian minggu "+j.wk+"', '"Ujian "+(j.tglUjian||j.wk)+"'],
      ['"Diterbitkan: "+issueDate(j.wk)', '"Diterbitkan: "+(j.tglTerbit||issueDate(j.wk))'],
    ];
    for (let i = 0; i < ADDON.length; i++) {
      let t = ADDON[i];
      if (typeof t !== "string") continue;
      if (t.indexOf("function vUjian(") >= 0 && WAJIB.every((x) => t.indexOf(x[0]) >= 0)) {
        for (const [a, b] of WAJIB.concat(LAIN)) t = t.split(a).join(b);
        OK.halaman = true;
      }
      if (t.indexOf("function issueDate(wk)") >= 0 && t.indexOf('periode ujian minggu "+j.wk+"') >= 0)
        OK.sert = true;
      for (const [a, b] of SEMUA) t = t.split(a).join(b);
      ADDON[i] = t;
    }
  }
}
