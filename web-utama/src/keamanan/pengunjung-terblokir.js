// Perbaikan pengunjung terblokir
if (!globalThis.__x133a) {
  globalThis.__x133a = true;

  // 1) Satu permintaan dihitung SATU kali. Sebelumnya satu kali buka halaman depan dihitung puluhan kali,
  //    sehingga pengunjung biasa dicatat "banjir" lalu diblokir 24 jam.
  const once133 = (fn) => {
    const done = new WeakMap();
    return async (request, env, url) => {
      let p = done.get(request);
      if (!p) {
        p = Promise.resolve(fn(request, env, url));
        done.set(request, p);
      }
      const r = await p;
      return r ? r.clone() : r;
    };
  };
  const RATE133 = new Map();
  const banjir133 = async (request, env, url) => {
    if (request.method === "OPTIONS") return null;
    const p = url.pathname;
    if (
      p.indexOf("/img/") === 0 ||
      p.indexOf("/sb/") === 0 ||
      p === "/sw.js" ||
      p === "/manifest.webmanifest" ||
      p === "/api/err" ||
      p === "/api/health" ||
      p === "/sitemap.xml"
    )
      return null;
    const ip = s82Ip(request);
    if (ip === "x") return null;
    const now = Date.now();
    let r = RATE133.get(ip);
    if (!r || now - r.t > 10000) {
      r = { t: now, n: 0, f: false };
      RATE133.set(ip, r);
      if (RATE133.size > 3000) RATE133.clear();
    }
    r.n++;
    // Batas 150 per 10 detik: banyak HP di jaringan seluler yang sama memakai satu alamat IP.
    if (r.n > 150) {
      if (!r.f) {
        r.f = true;
        await s82Log(env, request, "banjir", r.n + " permintaan/10 detik");
      }
      return s82Resp(429, "Terlalu banyak permintaan. Coba lagi sebentar.");
    }
    return null;
  };
  // Beberapa bagian lama saling memanggil berulang-ulang (baru berhenti kalau kena batas banjir). Sekarang cukup sekali per permintaan.
  const sekali133 = (fn) => {
    const seen = new WeakSet();
    return async (request, env, url) => {
      if (seen.has(request)) return null;
      seen.add(request);
      return fn(request, env, url);
    };
  };
  for (let i = 0; i < HOOKS.length; i++)
    if (String(HOOKS[i]).indexOf("of HOOKS)") >= 0) HOOKS[i] = sekali133(HOOKS[i]);
  for (let i = 0; i < HOOKS.length; i++) {
    const s = String(HOOKS[i]);
    if (s.indexOf("S93_R.get(") >= 0) HOOKS[i] = once133(banjir133);
    else if (s.indexOf("S82_RATE.get(") >= 0 || s.indexOf("D123_PUBLIC") >= 0) HOOKS[i] = once133(HOOKS[i]);
  }
  // Info umum yang hanya dibaca (dibuka semua pengunjung sebelum login) tidak ikut dihitung sebagai permintaan mencurigakan.
  if (typeof D123_PUBLIC !== "undefined")
    D123_PUBLIC.push("/api/launch", "/api/versi", "/api/trial", "/api/bl/board", "/api/bantuan-rating");

  // 2) Aplikasi: hentikan muat ulang otomatis (layar putih sekejap), buang potongan kode rusak, dan error menu samping.
  for (let i = 0; i < ADDON.length; i++) {
    let s = String(ADDON[i]);
    const a = s.indexOf("<script>tn .dot83");
    if (a >= 0) {
      const b = s.indexOf("</scr" + "ipt>", a);
      if (b > a) s = s.slice(0, a) + s.slice(b + 9);
    }
    s = s.split("setTimeout(function(){location.reload()},50)}}").join("}}");
    ADDON[i] = s;
  }
  ADDON.unshift("<scr" + "ipt>if(!window.AMENU)window.AMENU=function(){};</scr" + "ipt>");

  // 3) Kotak "Baru! Chat sesama pengguna" tidak lagi menumpuk menu dan layar lain.
  ADDON.push(
    "<style>#pm83{left:0!important;right:0!important;margin:0 auto!important;width:calc(100% - 28px);max-width:420px;box-sizing:border-box}body:has(#drawer.on) #pm83,body:has(#prf.on) #pm83,body:has(#ngb.on) #pm83,body:has(#ms83.on) #pm83,body:has(#upg.on) #pm83,body:has(#hmenu.on) #pm83{display:none!important}</style><scr" +
      "ipt>(function(){if(window.__x133p)return;window.__x133p=1;document.addEventListener('pointerdown',function(e){var p=document.getElementById('pm83');if(p&&!p.contains(e.target))p.remove()},true)})()</scr" +
      "ipt>",
  );

  // 4) Halaman Syarat dan Privasi selalu gelap (sebelumnya putih polos di HP mode terang).
  if (typeof legalPage === "function") {
    const LP133 = legalPage;
    // @ts-ignore
    legalPage = function (kind, env) {
      return String(LP133(kind, env))
        .split("@media(prefers-color-scheme:light)")
        .join("@media not all")
        .split("color-scheme:dark light")
        .join("color-scheme:dark");
    };
  }

  // 5) Halaman cek sertifikat diberi desain tema Anderla.
  const CSS133 =
    "<style>:root{color-scheme:dark}body{margin:0;min-height:100vh;box-sizing:border-box;padding:48px 20px;background:radial-gradient(circle at 50% 0,#1d1440 0,#05030f 60%) #05030f;color:#eef1f8;font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;overflow-wrap:anywhere}h1{font-size:22px;margin:0 auto 18px;max-width:420px}p{max-width:420px;margin:8px auto}small{color:#a9b0c6}a{display:inline-block;margin-top:14px;padding:10px 22px;border-radius:99px;border:1px solid rgba(185,166,255,.45);color:#cdbfff;text-decoration:none}</style>";
  const iCek133 = HOOKS.findIndex((h) => String(h).indexOf("Sertifikat tidak ditemukan") >= 0);
  if (iCek133 >= 0) {
    const CEK0 = HOOKS[iCek133];
    HOOKS[iCek133] = async (request, env, url) => {
      const r = await CEK0(request, env, url);
      if (!r || url.pathname !== "/cek") return r;
      const h = (await r.text()).split("</head>").join(CSS133 + "</head>");
      return new Response(h, { status: r.status, headers: r.headers });
    };
  }
}
