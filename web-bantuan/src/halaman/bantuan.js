// Desain Help Center
// Halaman /admin (kotak masuk) belum diubah.
if (!globalThis.__h127) {
  globalThis.__h127 = 1;
  {
    const svg = (/** @type {string} */ b, /** @type {string} */ cls) =>
      '<svg class="' + (cls || "i") + '" viewBox="0 0 24 24" aria-hidden="true">' + b + "</svg>";
    const P = {
      spark: '<path d="M12 2c1 6 3.500 9 10 10-6.500 1-9 4-10 10-1-6-3.500-9-10-10 6.500-1 9-4 10-10z"/>',
      send: '<path d="M22 2 2 10.500l7.500 3L13 21z"/>',
      group:
        '<circle cx="12" cy="8" r="3.400"/><path d="M5.500 19c0-4 3-6 6.500-6s6.500 2 6.500 6z"/><circle cx="4.500" cy="9.500" r="2.300"/><circle cx="19.500" cy="9.500" r="2.300"/><path d="M1 17c0-3 1.600-4.500 4.500-4.500-1.200 1.200-1.800 2.700-1.800 4.500zM23 17c0-3-1.600-4.500-4.500-4.500 1.200 1.200 1.800 2.700 1.800 4.500z"/>',
      grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
      bars: '<rect x="3" y="12" width="4.500" height="9" rx="1"/><rect x="9.800" y="7" width="4.500" height="14" rx="1"/><rect x="16.500" y="3" width="4.500" height="18" rx="1"/>',
      chat: '<path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 4v2h10V7zm0 4v2h7v-2z" fill-rule="evenodd"/>',
      star: '<path d="m12 2 3 6.500 7 .800-5.200 4.800 1.400 7-6.200-3.500-6.200 3.500 1.400-7L2 9.300l7-.800z"/>',
      head: '<path d="M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h2v-8H5.200a6.800 6.800 0 0 1 13.600 0H16v8h2.200c-.5 1-1.8 1.300-3.200 1.300h-1.500a1.500 1.300 0 1 0 0 1.700H15c3.800 0 6-1.600 6-5v-5a9 9 0 0 0-9-9z"/>',
      shield:
        '<path d="M12 2 3.500 5.500V11c0 5.500 3.600 9.400 8.500 11 4.900-1.600 8.500-5.500 8.500-11V5.500zm0 5a2.500 2.500 0 0 1 2.500 2.500V11h.500v5H9v-5h.500V9.500A2.500 2.500 0 0 1 12 7zm0 1.600c-.6 0-1 .4-1 1V11h2V9.600c0-.6-.4-1-1-1z" fill-rule="evenodd"/>',
      doc: '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 8v2h8v-2zm0 4v2h8v-2zm0-8v2h4V6z" fill-rule="evenodd"/>',
      mail: '<path d="M3 5h18a1 1 0 0 1 1 1v.400l-10 6.300L2 6.400V6a1 1 0 0 1 1-1zM2 8.700l10 6.300 10-6.300V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/>',
      robot:
        '<path d="M11 2h2v3h3a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5h3zM8.500 10a2 2.300 0 1 0 0 4.600 2 2.300 0 0 0 0-4.600zm7 0a2 2.300 0 1 0 0 4.600 2 2.300 0 0 0 0-4.600z" fill-rule="evenodd"/>',
      image:
        '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm4 3.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4.500 18h15l-5-7-4 5-2-2.500z" fill-rule="evenodd"/>',
      code: '<path class="ln" d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
      video: '<path d="M6 4.500 20 12 6 19.500z"/>',
      web: '<path class="ln" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 2.500 4 5.500 4 9s-1 6.500-4 9c-3-2.500-4-5.500-4-9s1-6.500 4-9z"/>',
      home: '<path d="m12 3 10 8.500h-3V21h-5v-6h-4v6H5v-9.500H2z"/>',
      clock: '<path class="ln" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2"/>',
      bell: '<path d="M12 2a6.500 6.500 0 0 0-6.500 6.500c0 6-2.500 8-2.500 8h18s-2.500-2-2.500-8A6.500 6.500 0 0 0 12 2zm-2.500 16a2.500 2.500 0 0 0 5 0z"/>',
      user: '<path class="ln" d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4.500 3.600-6.500 8-6.500s8 2 8 6.500"/>',
      back: '<path class="ln" d="M20 12H4M10 6l-6 6 6 6"/>',
      house: '<path class="ln" d="m3 11 9-7.500 9 7.500M5.500 9.500V20h13V9.500M10 20v-5h4v5"/>',
      bulb: '<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2zM9 18.500h6V20a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/>',
      info: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.300 8h2.600v7h-2.600zM12 5.800a1.600 1.600 0 1 1 0 3.200 1.600 1.600 0 0 1 0-3.200z" fill-rule="evenodd"/>',
      check:
        '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.500 14.500-4-4 1.600-1.600 2.400 2.400 5.400-5.400 1.600 1.600z" fill-rule="evenodd"/>',
      down: '<path class="ln" d="m6 9 6 6 6-6"/>',
      next: '<path class="ln" d="m9 5 7 7-7 7"/>',
      plus: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.200 5h2.400v3.800H17v2.400h-3.800V17h-2.400v-3.800H7v-2.400h3.800z" fill-rule="evenodd"/>',
    };
    /** @type {any} */
    const IC = {};
    for (const k of Object.keys(P)) IC[k] = svg(/** @type {any} */ (P)[k], "i");

    const PLANET =
      '<svg class="planet" viewBox="0 0 80 64" aria-hidden="true"><defs><radialGradient id="pg1" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#d9d4ff"/><stop offset=".45" stop-color="#7b6cf0"/><stop offset="1" stop-color="#1a1450"/></radialGradient><linearGradient id="pg2" x1="0" x2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#e4e0ff"/></linearGradient></defs><ellipse cx="40" cy="32" rx="37" ry="11" transform="rotate(-24 40 32)" fill="none" stroke="url(#pg2)" stroke-width="3" opacity=".55"/><circle cx="40" cy="32" r="21" fill="url(#pg1)"/><path d="M5 47c6 6 30 1 50-9s26-20 20-23" fill="none" stroke="url(#pg2)" stroke-width="3.500" stroke-linecap="round"/></svg>';

    const ROBOT =
      '<svg class="bot" viewBox="0 0 160 170" aria-hidden="true"><defs><linearGradient id="rb1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f2ff"/><stop offset=".55" stop-color="#9c93d8"/><stop offset="1" stop-color="#2d2670"/></linearGradient><radialGradient id="rb2" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2b2560"/><stop offset="1" stop-color="#05040f"/></radialGradient></defs>' +
      '<path d="M52 170c0-36 16-54 45-54s46 18 48 54z" fill="url(#rb1)"/><path d="M76 130h42l-6 26H82z" fill="#1a1546"/><circle cx="97" cy="143" r="6" fill="#4aa3ff"/>' +
      '<path d="M62 134c-18 2-30-6-34-22l13-5c4 10 11 14 23 13z" fill="url(#rb1)"/><g fill="url(#rb1)" stroke="#2d2670" stroke-width="1.500"><rect x="24" y="88" width="24" height="25" rx="10"/><rect x="26" y="62" width="10" height="34" rx="5" transform="rotate(-8 31 80)"/></g>' +
      '<rect x="50" y="34" width="100" height="84" rx="40" fill="url(#rb1)"/><rect x="61" y="49" width="76" height="54" rx="26" fill="url(#rb2)"/><ellipse cx="85" cy="75" rx="7" ry="10" fill="#dff1ff"/><ellipse cx="114" cy="75" rx="7" ry="10" fill="#dff1ff"/><ellipse cx="85" cy="75" rx="12" ry="15" fill="#4aa3ff" opacity=".22"/><ellipse cx="114" cy="75" rx="12" ry="15" fill="#4aa3ff" opacity=".22"/>' +
      '<rect x="42" y="62" width="12" height="30" rx="6" fill="#8b7bff"/><rect x="146" y="62" width="12" height="30" rx="6" fill="#8b7bff"/><path d="M100 34V20" stroke="#cfc8ff" stroke-width="4"/><circle cx="100" cy="17" r="6" fill="#4aa3ff"/></svg>';

    const CSS = `
:root{--bg:#06051a;--card:rgba(24,19,62,.82);--line:rgba(150,135,255,.30);--tx:#f1efff;--mu:#aaa6d2;--ac:#8b7bff;--ac2:#4aa3ff}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;width:100%;overflow-x:hidden;touch-action:pan-x pan-y}
body{color:var(--tx);font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;min-height:100vh;background-color:var(--bg);background-image:radial-gradient(1px 1px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 78% 9%,#fff7,transparent),radial-gradient(1.5px 1.5px at 62% 42%,#fff5,transparent),radial-gradient(1px 1px at 28% 66%,#fff5,transparent),radial-gradient(1px 1px at 91% 72%,#fff6,transparent),radial-gradient(560px 260px at 95% 4%,#3b2a9a88,transparent 70%),radial-gradient(520px 320px at -15% 35%,#14336e66,transparent 70%)}
.wrap{max-width:520px;margin:0 auto;padding:14px 14px 130px;position:relative;z-index:1}
.arc{position:fixed;left:-40%;right:-40%;bottom:-340px;height:420px;border-radius:50%;background:radial-gradient(ellipse at 50% 0,#2b2383 0,#0b0930 40%,var(--bg) 70%);box-shadow:0 -2px 0 #b9b2ffaa,0 -14px 40px #6f62ff66;pointer-events:none;z-index:0}
svg.i{width:1em;height:1em;fill:currentColor;display:block}
svg .ln{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;cursor:pointer}
.top{display:flex;align-items:center;gap:10px;padding:4px 2px 16px}
.planet{width:74px;height:60px;flex:none}
.nm{flex:1;line-height:1.15}.nm b{display:block;font-size:25px}.nm span{font-size:19px;color:#d8d4ff}
.ib{background:none;border:0;padding:8px;font-size:27px;position:relative;display:flex}
.dot{position:absolute;top:2px;right:1px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ff5d73;color:#fff;font:700 11px/18px system-ui;text-align:center}
.hero{position:relative;overflow:hidden;border-radius:26px;border:1px solid var(--line);background:linear-gradient(135deg,#1c1650,#0c0a2c 60%,#171251);padding:22px 18px;min-height:190px;box-shadow:0 0 34px #6f62ff33}
.hero h1{margin:0 0 12px;font-size:24px;line-height:1.18;max-width:62%}.hero p{margin:0;max-width:60%;color:#d6d2f7;font-size:14.5px}
.bot{position:absolute;right:-6px;bottom:-4px;width:44%;max-width:190px}
.mh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:20px 2px 12px}.mh b{display:flex;align-items:center;gap:8px;font-size:19px}.mh small{color:var(--mu);font-size:12.5px}
.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.tl{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:3px;min-height:112px;padding:12px 6px;border-radius:19px;border:1px solid var(--line);background:linear-gradient(160deg,#211a5acc,#0d0b2ecc);box-shadow:inset 0 1px 0 #ffffff14;position:relative}
.tl:active,.tl.on{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac),0 8px 24px #8b7bff55}
.tl>svg{font-size:34px;margin-bottom:6px;color:#e6e2ff;filter:drop-shadow(0 0 8px #8b7bff99)}
.tl b{font-size:14px;line-height:1.2}.tl small{color:var(--mu);font-size:12px}
.g2 .tl{min-height:104px}
.ct{position:absolute;top:7px;right:8px;font-size:11px;padding:1px 7px;border-radius:9px;background:#8b7bff33;border:1px solid var(--line)}
.info{display:flex;align-items:center;gap:14px;margin-top:16px;padding:16px;border-radius:20px;border:1px solid var(--line);background:var(--card);font-size:14px}.info>svg{font-size:36px;flex:none;color:#d9d4ff}
.nav{position:fixed;left:0;right:0;bottom:0;z-index:5;background:#0b0926f2;border-top:1px solid var(--line);border-radius:22px 22px 0 0;backdrop-filter:blur(10px)}
.nav div{max-width:520px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);padding:8px 6px 10px}
.nav button{background:none;border:0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12.5px;color:var(--mu);position:relative}
.nav button span.w{position:relative;font-size:25px}.nav button.on{color:#fff;font-weight:700}.nav button.on:after{content:"";width:34px;height:3px;border-radius:2px;background:linear-gradient(90deg,var(--ac),var(--ac2))}
.nav .dot{top:-4px;right:-10px}
.hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}.hd b{flex:1;font-size:18px}.hd .ib{font-size:25px}
.big{position:relative;width:122px;height:122px;margin:10px auto 16px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#3a2fa0,#141047 70%);border:1px solid var(--line);box-shadow:0 0 44px #8b7bff66}
.big:before{content:"";position:absolute;width:172px;height:46px;border:1px solid #b9b2ff88;border-radius:50%;transform:rotate(-20deg)}
.big>svg{font-size:60px;position:relative;color:#f4f2ff;filter:drop-shadow(0 2px 10px #4aa3ffaa)}
.cen{text-align:center;margin-bottom:18px}.cen h2{margin:0 0 6px;font-size:21px}.cen p{margin:0 auto;max-width:300px;color:#d0ccf2}
.bx{border:1px solid var(--line);background:var(--card);border-radius:20px;padding:15px;margin:12px 0}
textarea,input{width:100%;background:#090724;border:1px solid var(--line);color:var(--tx);border-radius:16px;padding:14px;font:inherit;outline:0}textarea{min-height:140px;resize:vertical}textarea:focus,input:focus{border-color:var(--ac)}
.cn{text-align:right;color:var(--mu);font-size:12.5px;margin-top:4px}
.go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:13px 0;padding:14px;border-radius:17px;border:0;background:linear-gradient(90deg,#c9c1ff,#9fd0ff);color:#0b0830;font-weight:800;font-size:16px;box-shadow:0 6px 24px #8b7bff55}.go[disabled]{opacity:.5}
.tip{display:flex;gap:13px;align-items:flex-start}.tip>svg{font-size:32px;flex:none;color:#d9d4ff}
.row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:13px 14px;margin:10px 0}
.row>svg{font-size:25px;flex:none}.row .t{flex:1;min-width:0}.row .t b{display:block}.row .t small{display:block;color:var(--mu);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.row .c{font-size:19px;flex:none;transition:transform .15s}.row.on .c{transform:rotate(90deg)}
.det{border:1px solid var(--line);border-radius:18px;background:#0b0928;padding:13px;margin:-4px 0 12px;overflow-wrap:anywhere}
.det .pre{white-space:pre-wrap;margin:0 0 8px}.det small{color:var(--mu);display:block;margin-bottom:6px}.det textarea{min-height:150px;font-size:13.5px}
.bts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.sb{border:1px solid var(--line);background:#1b1650;border-radius:12px;padding:9px 13px;font-size:13.5px}.sb.pr{background:linear-gradient(90deg,var(--ac),var(--ac2));color:#06051a;font-weight:800;border:0}
.sec{margin:22px 2px 4px;font-weight:700;color:#d8d4ff}.no{color:var(--mu);text-align:center;padding:16px 0}
.num{display:flex;align-items:flex-end;justify-content:space-between;gap:8px}.num b{font-size:32px}.up{color:#4ee3a0;font-weight:700}.dn{color:#ff8a9a;font-weight:700}
.ch{width:100%;height:auto;display:block;margin-top:8px}
.seg{display:flex;gap:10px}.seg button{flex:1;padding:11px;border-radius:15px;border:1px solid var(--line);background:var(--card)}.seg button.on{background:linear-gradient(90deg,#c9c1ff,#9fd0ff);color:#0b0830;font-weight:800}
.stars{display:flex;justify-content:center;gap:9px;font-size:41px;margin:8px 0 14px}.stars button,.stars span{background:none;border:0;padding:0;color:#3d3780;display:flex}.stars .on{color:#ffd45c;filter:drop-shadow(0 0 7px #ffd45c88)}
.acc{border:1px solid var(--line);background:var(--card);border-radius:17px;margin:11px 0;padding:0 15px}.acc summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 0;font-weight:700;cursor:pointer}.acc summary::-webkit-details-marker{display:none}.acc summary svg{font-size:20px}.acc[open] summary svg{transform:rotate(180deg)}.acc p{margin:0 0 14px;color:#d0ccf2;font-size:14px}
.li{display:flex;align-items:center;gap:13px;margin:14px 6px}.li>svg{font-size:25px;flex:none;color:#d9d4ff}
.msg{display:none;margin:8px 0;padding:12px;border-radius:14px;text-align:center}.msg.ok{display:block;background:#0c2a1f;border:1px solid #1d6b4b}.msg.er{display:block;background:#2c1020;border:1px solid #7a2a45}
.hp{position:absolute;left:-9999px;opacity:0}.sm{font-size:12.5px;color:var(--mu)}
`;

    const DOC = (
      /** @type {string} */ title,
      /** @type {string} */ body,
      /** @type {string} */ script,
      /** @type {boolean} */ priv,
    ) =>
      '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>' +
      title +
      '</title><meta name="theme-color" content="#06051a">' +
      (priv
        ? '<meta name="robots" content="noindex,nofollow">'
        : '<meta name="description" content="Pusat Bantuan Anderla AI: laporkan masalah, beri saran, dan beri rating.">') +
      "<style>" +
      CSS +
      "</style></head><body>" +
      body +
      '<div class="arc"></div><script>' +
      script +
      "</script></body></html>";

    const ANS = [
      [
        "Cara Menggunakan",
        "Buka Anderla AI, masuk dengan akunmu, lalu ketik pertanyaan di kolom chat. Untuk memasang di HP, buka halaman Pasang Anderla AI.",
      ],
      [
        "Fitur & Layanan",
        "Chat, suara, pesan antar teman, video call, dan Anderla Belajar. Kalau kamera atau mikrofon tidak jalan, izinkan untuk situs Anderla AI di pengaturan browser.",
      ],
      [
        "Akun & Keamanan",
        "Jangan bagikan kata sandi, PIN, atau kode OTP kepada siapa pun. Lupa PIN pesan bisa disetel ulang, tetapi pesan terenkripsi lama tidak bisa dibuka lagi.",
      ],
    ];
    const TIPS = [
      "Gunakan password yang kuat",
      "Jangan bagikan akun atau kode OTP",
      "Aktifkan verifikasi 2 langkah di email-mu",
    ];
    const MORE =
      "Pakai kata sandi berbeda untuk tiap layanan, periksa alamat situs sebelum masuk, keluar dari akun di HP orang lain, dan segera laporkan bila ada aktivitas yang tidak kamu kenal.";

    // ---------- Halaman Pengelola ----------
    const KL_BODY =
      '<div class="wrap" id="v"></div><div class="nav" id="nv" style="display:none"><div id="nvi"></div></div>';
    const KL_JS =
      "var IC=" +
      JSON.stringify(IC) +
      ",PLANET=" +
      JSON.stringify(PLANET) +
      ",ROBOT=" +
      JSON.stringify(ROBOT) +
      ",ANS=" +
      JSON.stringify(ANS) +
      ",TIPS=" +
      JSON.stringify(TIPS) +
      ",MORE=" +
      JSON.stringify(MORE) +
      ";" +
      `
(function(){
var V=document.getElementById("v"),NAV=document.getElementById("nv"),NI=document.getElementById("nvi");
var KEY="",D=null,NL=String.fromCharCode(10),RANGE=7,CAT="",OPEN=0,NOTE="";
var KL={laporan:"Laporan masalah",saran:"Saran fitur",rating:"Rating",bantuan:"Bantuan",keamanan:"Keamanan"};
var SL={baru:"Menunggu pengelola",di_admin:"Di admin",di_grup:"Terkirim ke grup"};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ic(n){var s=document.createElement("span");s.innerHTML=IC[n];return s.firstChild}
function add(p){for(var i=1;i<arguments.length;i++){if(arguments[i])p.appendChild(arguments[i])}return p}
function btn(c,fn){var b=el("button",c);b.type="button";b.onclick=fn;return b}
function p2(n){return n<10?"0"+n:""+n}
function tgl(t){var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+"/"+d.getUTCFullYear()+", "+p2(d.getUTCHours())+"."+p2(d.getUTCMinutes())}
function api(a,body){var o={headers:{authorization:"Bearer "+KEY,"content-type":"application/json"}};if(body){o.method="POST";o.body=JSON.stringify(body)}return fetch("/api/admin/"+a,o).then(function(r){return r.json().then(function(d){if(!r.ok){var e=new Error(d.error||"Gagal");e.s=r.status;throw e}return d})})}
function load(){return api("semua").then(function(d){D=d;draw()}).catch(function(e){if(e.s===401||e.s===503||e.s===429){try{localStorage.removeItem("hk")}catch(x){}KEY="";D=null;login(e.message)}else login(e.message)})}
function rows(f){return D.rows.filter(f)}
function byStage(s){return rows(function(r){return r.stage===s&&r.status!=="selesai"||r.stage===s&&s!=="baru"})}
function byKind(k){return rows(function(r){return r.auto_kind===k&&r.title!=="Prompt pengelola"})}
function fitur(r){var t=((r.title||"")+" "+(r.body||"")).toLowerCase();function h(a){for(var i=0;i<a.length;i++){if(t.indexOf(a[i])>=0)return true}return false}
if(h(["video","panggilan","telepon","kamera"]))return "video";if(h(["gambar","foto","image","logo"]))return "image";if(h(["coding","ngoding","kode","program","script"]))return "code";if(h(["dokumen","file","pdf","word","berkas","serifikat","sertifikat"]))return "doc";if(h(["web","situs","halaman","website","tampilan"]))return "web";return "robot"}
function view(){return (location.hash||"#beranda").slice(1)}
function go(h){NOTE="";OPEN=0;if(view()===h)draw();else location.hash=h}
window.onhashchange=function(){OPEN=0;NOTE="";if(D){draw();window.scrollTo(0,0)}};
function head(t){var h=el("div","hd");var a=btn("ib",function(){if(history.length>1)history.back();else go("beranda")});a.appendChild(ic("back"));a.setAttribute("aria-label","Kembali");var b=btn("ib",function(){go("beranda")});b.appendChild(ic("house"));b.setAttribute("aria-label","Beranda");return add(h,a,el("b","",t),b)}
function hero(icon,t,d){var w=el("div","");var g=el("div","big");g.appendChild(ic(icon));var c=el("div","cen");add(c,el("h2","",t),el("p","",d));return add(w,g,c)}
function goBtn(t,fn){var b=btn("go",fn);add(b,ic("send"),el("span","",t));return b}
function sbtn(t,c,fn){var b=btn("sb"+(c?" "+c:""),fn);b.textContent=t;return b}
function copy(t,b){var ok=function(){var o=b.textContent;b.textContent="Tersalin";setTimeout(function(){b.textContent=o},1200)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,function(){alert(t)});else alert(t)}
function act(a,body){api(a,body).then(function(){load()}).catch(function(e){alert(e.message)})}
function detail(r){var d=el("div","det");
var s="#"+r.id+" - "+(KL[r.auto_kind]||r.auto_kind)+" - prioritas "+r.prio+" - "+(SL[r.stage]||r.stage)+(r.status==="selesai"?" - selesai":"");d.appendChild(el("small","",s));
if(r.rating)d.appendChild(el("small","","Nilai: "+r.rating+"/5"));
if(r.title)d.appendChild(el("b","",r.title));
d.appendChild(el("p","pre",r.body||"(tanpa isi)"));
var m=[r.name?"Nama: "+r.name:"",r.contact?"Kontak: "+r.contact:"",r.device?"Perangkat: "+r.device:""].filter(Boolean).join(NL);if(m)d.appendChild(el("small","pre",m));
var ta=el("textarea","");ta.value=r.pr_prompt||"";if(r.stage!=="baru")ta.readOnly=true;d.appendChild(ta);
var b=el("div","bts");
if(r.stage==="baru"){b.appendChild(sbtn("Kirim ke Admin","pr",function(){act("send",{id:r.id,pr_prompt:ta.value})}));
b.appendChild(sbtn("Analisis AI","",function(){var self=this;self.textContent="Memproses...";api("analyze",{id:r.id}).then(function(x){ta.value=x.pr_prompt||ta.value;r.pr_prompt=ta.value;self.textContent=x.ai?"Analisis ditambahkan":"AI belum aktif"}).catch(function(e){self.textContent=e.message})}))}
b.appendChild(sbtn("Salin","",function(){copy(ta.value,this)}));
if(r.status!=="selesai")b.appendChild(sbtn("Selesai","",function(){act("status",{id:r.id,status:"selesai"})}));else b.appendChild(sbtn("Aktifkan lagi","",function(){act("status",{id:r.id,status:"baru"})}));
b.appendChild(sbtn("Sembunyikan","",function(){if(confirm("Sembunyikan tiket ini?"))act("status",{id:r.id,status:"sembunyi"})}));
d.appendChild(b);return d}
function list(box,arr,label,kosong){if(!arr.length){box.appendChild(el("div","no",kosong||"Belum ada data."));return}
arr.forEach(function(r){var b=btn("row"+(OPEN===r.id?" on":""),function(){OPEN=OPEN===r.id?0:r.id;draw()});var t=el("div","t");add(t,el("b","",label?label(r):(r.title||KL[r.auto_kind]||"Masukan")),el("small","",tgl(r.stage==="baru"?r.ts:(r.ts2||r.ts))+" - "+(r.body||"").slice(0,60)));var c=ic("next");c.setAttribute("class","i c");add(b,ic(r.stage==="baru"?"doc":"check"),t,c);box.appendChild(b);if(OPEN===r.id)box.appendChild(detail(r))})}
function form(box,ph,label,fn){var t=el("div","bx");var ta=el("textarea","");ta.placeholder=ph;ta.maxLength=2000;var c=el("div","cn","0/2000");ta.value=form.d||"";c.textContent=ta.value.length+"/2000";ta.oninput=function(){form.d=ta.value;c.textContent=ta.value.length+"/2000"};add(t,ta,c);box.appendChild(t);
var g=goBtn(label,function(){var v=ta.value.trim();if(v.length<10){alert("Tulis minimal 10 huruf");return}g.disabled=true;fn(v).then(function(n){form.d="";NOTE=n;load()}).catch(function(e){g.disabled=false;alert(e.message)})});box.appendChild(g);if(NOTE)box.appendChild(el("div","msg ok",NOTE))}
function home(){
var t=el("div","top");var p=el("div","");p.innerHTML=PLANET;var n=el("div","nm");add(n,el("b","","Anderla AI"),el("span","","Help Center"));var bl=btn("ib",function(){go("notif")});bl.appendChild(ic("bell"));var w=byStage("baru").length;if(w)bl.appendChild(el("span","dot",w>99?"99+":w));add(t,p.firstChild,n,bl);V.appendChild(t);
var h=el("div","hero");var h1=el("h1","");add(h1,document.createTextNode("Pengelola -"),el("br"),document.createTextNode("Periksa Masukan"));add(h,h1,el("p","","Periksa prompt otomatis, perbaiki bila perlu, lalu kirim ke Admin."));var r=el("div","");r.innerHTML=ROBOT;h.appendChild(r.firstChild);V.appendChild(h);
var mh=el("div","mh");var mb=el("b","");add(mb,ic("spark"),document.createTextNode("Menu Utama"));add(mh,mb,el("small","","Akses cepat ke semua fitur"));V.appendChild(mh);
var g=el("div","g3");[["baru","spark","Baru","Prompt baru"],["admin","send","Sudah ke Admin","Riwayat kirim"],["grup","group","Sudah ke Grup","Kirim ke grup"],["jenis","grid","Semua Jenis","Lihat semua"],["laporan","bars","Laporan","Data laporan"],["saran","chat","Saran","Kirim saran"],["rating","star","Rating","Nilai pengguna"],["bantuan","head","Bantuan","Pusat bantuan"],["keamanan","shield","Keamanan","Keamanan akun"]].forEach(function(x){var b=btn("tl",function(){go(x[0])});add(b,ic(x[1]),el("b","",x[2]),el("small","",x[3]));g.appendChild(b)});V.appendChild(g);
var c={};D.counts.forEach(function(x){c[x.stage]=x.n});var i=el("div","info");var s=el("div","");add(s,el("div","","Menunggu pengelola: "+(c.baru||0)+"  |  Di admin: "+(c.di_admin||0)),el("div","","Terkirim ke grup: "+(c.di_grup||0)+"  |  Analisis AI "+(D.ai?"aktif":"belum aktif")));add(i,ic("info"),s);V.appendChild(i)}
function chart(vals){var W=300,H=110,m=Math.max.apply(null,vals.concat([1])),pts=vals.map(function(v,i){return [8+i*(W-16)/(vals.length-1),H-12-v/m*(H-28)]});
var s='<svg class="ch" viewBox="0 0 '+W+' '+H+'">';pts.forEach(function(p){s+='<path d="M'+p[0]+' '+p[1]+'V'+(H-6)+'" stroke="#8b7bff44" stroke-width="1"/>'});
s+='<polyline fill="none" stroke="#cfc8ff" stroke-width="2" points="'+pts.map(function(p){return p[0]+","+p[1]}).join(" ")+'"/>';pts.forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.500" fill="#fff" stroke="#8b7bff" stroke-width="2"/>'});return s+"</svg>"}
function laporan(){V.appendChild(head("Laporan"));V.appendChild(hero("bars","Laporan Masukan","Lihat statistik dan laporan yang masuk dari pengguna."));
var now=Date.now(),day=86400000,span=RANGE*day,nb=RANGE===7?7:(RANGE===30?10:12),vals=[],i,cur=0,prev=0;for(i=0;i<nb;i++)vals.push(0);
D.stat.forEach(function(x){var a=now-x.ts;if(a<span){cur++;var k=nb-1-Math.floor(a/(span/nb));if(k>=0&&k<nb)vals[k]++}else if(a<2*span)prev++});
var bx=el("div","bx");bx.appendChild(el("b","","Total Masukan"));var n=el("div","num");var v=el("div","");add(v,el("b","",cur),document.createTextNode(" masukan"));n.appendChild(v);if(prev){var q=Math.round((cur-prev)/prev*100);n.appendChild(el("span",q<0?"dn":"up",(q>0?"+":"")+q+"%"))}bx.appendChild(n);var ch=el("div","");ch.innerHTML=chart(vals);bx.appendChild(ch);V.appendChild(bx);
var sg=el("div","seg");[[7,"7 Hari"],[30,"30 Hari"],[365,"1 Tahun"]].forEach(function(o){var b=btn(RANGE===o[0]?"on":"",function(){RANGE=o[0];draw()});b.textContent=o[1];sg.appendChild(b)});V.appendChild(sg);
V.appendChild(el("div","sec","Laporan masalah"));list(V,byKind("laporan"),null,"Belum ada laporan.")}
function jenis(){V.appendChild(head("Semua Jenis"));var g=el("div","g2");
var cats=[["robot","AI Chat"],["image","AI Gambar"],["code","AI Coding"],["video","AI Video"],["doc","AI Dokumen"],["web","AI Web"]];
cats.forEach(function(c){var n=rows(function(r){return fitur(r)===c[0]}).length;var b=btn("tl"+(CAT===c[0]?" on":""),function(){CAT=CAT===c[0]?"":c[0];OPEN=0;draw()});add(b,ic(c[0]),el("b","",c[1]),el("span","ct",n));g.appendChild(b)});V.appendChild(g);
if(!CAT){var p=el("div","cen");p.appendChild(el("p","","Pilih kategori untuk melihat masukan per fitur."));p.style.marginTop="18px";V.appendChild(p)}else{V.appendChild(el("div","sec","Masukan tentang "+cats.filter(function(c){return c[0]===CAT})[0][1]));list(V,rows(function(r){return fitur(r)===CAT}),null,"Belum ada masukan di kategori ini.")}}
function rating(){V.appendChild(head("Rating"));V.appendChild(hero("star","Rating Pengguna","Nilai yang diberikan pengguna untuk Anderla AI."));
var a=byKind("rating").filter(function(r){return r.rating}),s=0;a.forEach(function(r){s+=r.rating});var av=a.length?Math.round(s/a.length*10)/10:0;
var st=el("div","stars");for(var i=1;i<=5;i++){var x=el("span",i<=Math.round(av)?"on":"");x.appendChild(ic("star"));st.appendChild(x)}V.appendChild(st);
V.appendChild(el("div","no",a.length?av+" dari 5 ("+a.length+" penilaian)":"Belum ada penilaian."));
V.appendChild(goBtn("Salin Tautan Rating",function(){copy(location.origin+"/rating",this.lastChild)}));
list(V,a,function(r){return r.rating+"/5 - "+(r.name||"Pengguna")},"Belum ada ulasan.")}
function accordion(box){ANS.forEach(function(a){var d=el("details","acc");var s=el("summary","");add(s,el("span","",a[0]),ic("down"));add(d,s,el("p","",a[1]));box.appendChild(d)})}
function draw(){
V.textContent="";NAV.style.display="block";var v=view();
if(v==="baru"){V.appendChild(head("Baru"));V.appendChild(hero("plus","Prompt Baru","Mulai buat prompt baru untuk AI."));form(V,"Tulis prompt di sini...","Kirim Prompt",function(t){return api("buat",{body:t}).then(function(x){return "Terkirim ke Admin sebagai tiket #"+x.id})});
var tp=el("div","bx tip");var tx=el("div","");add(tx,el("b","","Tips:"),el("div","sm","Gunakan kata kunci yang jelas agar hasil lebih optimal."));add(tp,ic("bulb"),tx);V.appendChild(tp);var w=byStage("baru");V.appendChild(el("div","sec","Menunggu diperiksa ("+w.length+")"));list(V,w,null,"Tidak ada yang menunggu.")}
else if(v==="admin"){V.appendChild(head("Sudah ke Admin"));V.appendChild(hero("mail","Riwayat Kirim","Daftar prompt yang sudah dikirim ke admin."));list(V,byStage("di_admin"),function(){return "Dikirim"},"Belum ada yang dikirim.")}
else if(v==="grup"){V.appendChild(head("Sudah ke Grup"));V.appendChild(hero("group","Terkirim ke Grup","Daftar solusi yang sudah diteruskan admin ke grup."));list(V,byStage("di_grup"),function(){return "Terkirim"},"Belum ada yang terkirim ke grup.")}
else if(v==="jenis")jenis();
else if(v==="laporan")laporan();
else if(v==="saran"){V.appendChild(head("Saran"));V.appendChild(hero("chat","Kirim Saran","Sampaikan saran atau masukan Anda untuk kami."));form(V,"Tulis saran di sini...","Kirim",function(t){return fetch("/api/kirim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind:"saran",body:t,name:"Pengelola"})}).then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||"Gagal");return "Saran tersimpan. Nomor tiket #"+d.id})})});V.appendChild(el("div","sec","Saran yang masuk"));list(V,byKind("saran"),null,"Belum ada saran.")}
else if(v==="rating")rating();
else if(v==="bantuan"){V.appendChild(head("Bantuan"));V.appendChild(hero("head","Pusat Bantuan","Temukan jawaban dari pertanyaan yang sering muncul."));accordion(V);V.appendChild(el("div","sec","Pertanyaan dari pengguna"));list(V,byKind("bantuan"),null,"Belum ada pertanyaan.")}
else if(v==="keamanan"){V.appendChild(head("Keamanan"));V.appendChild(hero("shield","Keamanan Akun","Jaga akun Anda tetap aman dengan tips berikut."));TIPS.forEach(function(t){var l=el("div","li");add(l,ic("check"),el("span","",t));V.appendChild(l)});var more=el("div","bx",MORE);more.style.display="none";var g=btn("go",function(){more.style.display=more.style.display==="none"?"block":"none"});g.textContent="Pelajari Lebih Lanjut";add(V,g,more);V.appendChild(el("div","sec","Laporan keamanan dari pengguna"));list(V,byKind("keamanan"),null,"Tidak ada laporan keamanan.")}
else if(v==="riwayat"){V.appendChild(head("Riwayat"));V.appendChild(hero("clock","Riwayat","Semua yang sudah diteruskan atau ditandai selesai."));list(V,rows(function(r){return r.stage!=="baru"||r.status==="selesai"}),null,"Riwayat masih kosong.")}
else if(v==="notif"){V.appendChild(head("Notifikasi"));V.appendChild(hero("bell","Notifikasi","Masukan baru yang menunggu diperiksa."));list(V,byStage("baru"),null,"Tidak ada notifikasi baru.")}
else if(v==="profil"){V.appendChild(head("Profil"));V.appendChild(hero("user","Pengelola","Kamu masuk sebagai pengelola Help Center."));[["Halaman pengguna","/"],["Kotak masuk Admin","/admin"]].forEach(function(x){var a=el("a","row");a.href=x[1];var t=el("div","t");t.appendChild(el("b","",x[0]));var c=ic("next");c.setAttribute("class","i c");add(a,ic("web"),t,c);V.appendChild(a)});var o=btn("go",function(){try{localStorage.removeItem("hk")}catch(e){}location.hash="";location.reload()});o.textContent="Keluar";V.appendChild(o)}
else home();
NI.textContent="";var w2=byStage("baru").length;[["beranda","home","Beranda"],["riwayat","clock","Riwayat"],["notif","bell","Notifikasi"],["profil","user","Profil"]].forEach(function(x){var on=view()===x[0]||(x[0]==="beranda"&&["riwayat","notif","profil"].indexOf(view())<0);var b=btn(on?"on":"",function(){go(x[0])});var s=el("span","w");s.appendChild(ic(x[1]));if(x[0]==="notif"&&w2)s.appendChild(el("span","dot",w2>99?"99+":w2));add(b,s,el("span","",x[2]));NI.appendChild(b)})}
function login(err){V.textContent="";NAV.style.display="none";V.appendChild(hero("shield","Masuk Pengelola","Masukkan kunci akses untuk melanjutkan."));var i=el("input","");i.type="password";i.placeholder="Kunci pengelola";i.autocomplete="off";V.appendChild(i);var g=btn("go",function(){KEY=i.value.trim();if(!KEY)return;try{localStorage.setItem("hk",KEY)}catch(e){}g.disabled=true;load()});g.textContent="Masuk";V.appendChild(g);if(err)V.appendChild(el("div","msg er",err));var a=el("a","sm","Ke halaman pengguna");a.href="/";a.style.display="block";a.style.textAlign="center";V.appendChild(a)}
try{KEY=localStorage.getItem("hk")||""}catch(e){}
if(KEY){V.appendChild(el("div","no","Memuat..."));load()}else login("");
})();`;

    // ---------- Halaman pengguna ----------
    const hd = (/** @type {string} */ t) =>
      '<div class="hd"><a class="ib" href="/" aria-label="Kembali">' +
      IC.back +
      "</a><b>" +
      t +
      '</b><a class="ib" href="/" aria-label="Beranda">' +
      IC.house +
      "</a></div>";
    const big = (/** @type {string} */ i, /** @type {string} */ t, /** @type {string} */ d) =>
      '<div class="big">' + IC[i] + '</div><div class="cen"><h2>' + t + "</h2><p>" + d + "</p></div>";
    const FM = {
      laporan: {
        ic: "bars",
        nav: "Laporan",
        t: "Laporkan Masalah",
        d: "Ceritakan apa yang terjadi, di halaman mana, dan kapan.",
        ph: "Tulis masalahnya di sini...",
        b: "Kirim Laporan",
      },
      saran: {
        ic: "chat",
        nav: "Saran",
        t: "Kirim Saran",
        d: "Sampaikan saran atau masukan Anda untuk kami.",
        ph: "Tulis saran di sini...",
        b: "Kirim",
      },
      rating: {
        ic: "star",
        nav: "Rating",
        t: "Beri Rating",
        d: "Nilai pengalamanmu memakai Anderla AI.",
        ph: "Ulasan (boleh dikosongkan)",
        b: "Kirim Rating",
      },
      bantuan: {
        ic: "head",
        nav: "Bantuan",
        t: "Pusat Bantuan",
        d: "Temukan jawaban dari pertanyaan yang sering muncul.",
        ph: "Belum terjawab? Tulis pertanyaanmu...",
        b: "Kirim Pertanyaan",
      },
      keamanan: {
        ic: "shield",
        nav: "Keamanan",
        t: "Keamanan Akun",
        d: "Jaga akun Anda tetap aman dengan tips berikut.",
        ph: "Temukan celah atau penyalahgunaan? Laporkan tertutup di sini...",
        b: "Kirim Laporan",
      },
    };
    const formHtml = (/** @type {string} */ k) => {
      const m = /** @type {any} */ (FM)[k];
      let top = "";
      if (k === "bantuan")
        top = ANS.map(
          (a) =>
            '<details class="acc"><summary><span>' +
            a[0] +
            "</span>" +
            IC.down +
            "</summary><p>" +
            a[1] +
            "</p></details>",
        ).join("");
      if (k === "keamanan")
        top =
          TIPS.map((t) => '<div class="li">' + IC.check + "<span>" + t + "</span></div>").join("") +
          '<details class="acc"><summary><span>Pelajari Lebih Lanjut</span>' +
          IC.down +
          "</summary><p>" +
          MORE +
          "</p></details>";
      const stars =
        k === "rating"
          ? '<div class="stars" id="stars">' +
            [1, 2, 3, 4, 5]
              .map(
                (n) =>
                  '<button type="button" data-v="' +
                  n +
                  '" aria-label="' +
                  n +
                  ' bintang">' +
                  IC.star +
                  "</button>",
              )
              .join("") +
            "</div>"
          : "";
      const body =
        '<div class="wrap">' +
        hd(m.nav) +
        big(m.ic, m.t, m.d) +
        top +
        '<form id="f" autocomplete="off">' +
        stars +
        '<div class="bx"><textarea id="body" maxlength="2000" placeholder="' +
        m.ph +
        '"></textarea><div class="cn" id="cn">0/2000</div>' +
        (k === "rating"
          ? '<input id="name" maxlength="40" placeholder="Nama yang ditampilkan (boleh kosong)"><label class="li"><input type="checkbox" id="pub" style="width:auto"><span class="sm">Boleh tampilkan ulasan saya di halaman depan</span></label>'
          : "") +
        '<input id="contact" maxlength="100" placeholder="WhatsApp atau email untuk balasan (boleh kosong)" style="margin-top:8px"></div>' +
        '<input class="hp" id="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button class="go" id="send" type="submit">' +
        IC.send +
        "<span>" +
        m.b +
        '</span></button><div class="msg" id="msg"></div>' +
        '<p class="sm">Jangan menulis kata sandi, PIN, atau kode OTP. Jenis perangkatmu ikut tercatat agar masalah mudah dilacak.</p></form></div>';
      const js =
        "var KIND=" +
        JSON.stringify(k) +
        ";" +
        `
(function(){var rating=0;function $(i){return document.getElementById(i)}function gv(i){var e=$(i);return e?e.value:""}
var st=document.querySelectorAll("#stars button");function paint(){for(var i=0;i<st.length;i++)st[i].className=i<rating?"on":""}
for(var j=0;j<st.length;j++)st[j].onclick=function(){rating=Number(this.getAttribute("data-v"));paint()};
$("body").oninput=function(){$("cn").textContent=this.value.length+"/2000"};
$("f").onsubmit=function(e){e.preventDefault();var m=$("msg");m.className="msg";var b=$("send");b.disabled=true;
var dev=(navigator.userAgent||"").slice(0,160)+" | "+screen.width+"x"+screen.height;
fetch("/api/kirim",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind:KIND,rating:rating,body:gv("body"),contact:gv("contact"),name:gv("name"),pub:!!($("pub")&&$("pub").checked),website:gv("website"),device:dev,page:document.referrer||""})})
.then(function(r){return r.json().then(function(d){b.disabled=false;if(r.ok&&d.ok){m.className="msg ok";m.textContent="Terima kasih! Sudah terkirim. Nomor tiket: #"+d.id;$("f").reset();rating=0;paint();$("cn").textContent="0/2000"}else{m.className="msg er";m.textContent=d.error||"Gagal mengirim."}})})
.catch(function(){b.disabled=false;m.className="msg er";m.textContent="Tidak ada koneksi. Coba lagi."})}})();`;
      return DOC(m.t + " - Help Center Anderla AI", body, js, false);
    };
    const homeHtml = (/** @type {string} */ site) => {
      const tiles =
        [
          ["laporan", "bars", "Laporan", "Ada masalah"],
          ["saran", "chat", "Saran", "Kirim saran"],
          ["rating", "star", "Rating", "Beri rating"],
          ["bantuan", "head", "Bantuan", "Pusat bantuan"],
          ["keamanan", "shield", "Keamanan", "Keamanan akun"],
        ]
          .map(
            (x) =>
              '<a class="tl" href="/' +
              x[0] +
              '">' +
              IC[x[1]] +
              "<b>" +
              x[2] +
              "</b><small>" +
              x[3] +
              "</small></a>",
          )
          .join("") +
        '<a class="tl" id="wa" href="' +
        site +
        '">' +
        IC.home +
        '<b id="wat">Anderla AI</b><small id="was">Kembali</small></a>';
      const body =
        '<div class="wrap"><div class="top">' +
        PLANET +
        '<div class="nm"><b>Anderla AI</b><span>Help Center</span></div><a class="ib" href="/kelola" aria-label="Pengelola">' +
        IC.user +
        "</a></div>" +
        '<div class="hero"><h1>Ada yang bisa<br>dibantu?</h1><p>Sampaikan masalah, saran, atau penilaianmu. Tim Anderla AI membacanya.</p>' +
        ROBOT +
        "</div>" +
        '<div class="mh"><b>' +
        IC.spark +
        'Menu Utama</b><small>Pilih yang kamu perlukan</small></div><div class="g3">' +
        tiles +
        "</div>" +
        '<div class="info">' +
        IC.info +
        '<div id="rs">Setiap masukan mendapat nomor tiket.</div></div></div>';
      const js = `fetch("/api/rating").then(function(r){return r.json()}).then(function(d){if(d&&d.cs&&d.cs.wa){var a=document.getElementById("wa");a.href="https://wa.me/"+d.cs.wa;document.getElementById("wat").textContent="WhatsApp";document.getElementById("was").textContent="Hubungi CS"}
if(d&&d.count)document.getElementById("rs").textContent="Rating pengguna: "+d.avg+" dari 5 ("+d.count+" penilaian)"}).catch(function(){});`;
      return DOC("Help Center Anderla AI", body, js, false);
    };
    const KELOLA_BARU = DOC("Pengelola - Help Center Anderla AI", KL_BODY, KL_JS, true);

    const H_PAGE0 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      if (typeof KELOLA === "string" && html === KELOLA) return H_PAGE0(KELOLA_BARU);
      if (html.indexOf("Support &amp; Help") >= 0) {
        const m = /src="([^"]*)\/img\/logo\.webp"/.exec(html);
        return H_PAGE0(homeHtml(m ? m[1] : "https://www.anderla-ai.my.id"));
      }
      return H_PAGE0(html);
    };
    if (typeof formPage === "function") {
      // @ts-ignore
      formPage = function (/** @type {string} */ k) {
        return formHtml(k);
      };
    }

    // Data tambahan untuk halaman Pengelola (dilindungi kunci yang sama)
    const H_STAFF0 = handleStaff;
    // @ts-ignore
    handleStaff = async function (
      /** @type {any} */ request,
      /** @type {any} */ env,
      /** @type {any} */ url,
      /** @type {boolean} */ boss,
    ) {
      const act = url.pathname.slice("/api/admin/".length);
      if (boss || (act !== "semua" && act !== "buat")) return H_STAFF0(request, env, url, boss);
      const a = await authedWith(request, env, "HELP_ADMIN_KEY", "p");
      if (a === "off")
        return json({ error: "Kunci belum diatur di Secret HELP_ADMIN_KEY (minimal 8 karakter)." }, 503);
      if (a === "limit") return json({ error: "Terlalu banyak percobaan. Tunggu 15 menit." }, 429);
      if (a !== "ok") return json({ error: "Kunci salah." }, 401);
      if (act === "semua" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT " + COLS + ", ts2 FROM fb WHERE status != 'sembunyi' ORDER BY ts DESC LIMIT 300",
        ).all();
        const cnt = await env.DB.prepare(
          "SELECT stage, COUNT(*) AS n FROM fb WHERE status != 'sembunyi' GROUP BY stage",
        ).all();
        const stat = await env.DB.prepare("SELECT ts FROM fb WHERE status != 'sembunyi' AND ts > ?")
          .bind(Date.now() - 731 * 86400000)
          .all();
        return json({
          rows: rows.results || [],
          counts: cnt.results || [],
          stat: stat.results || [],
          ai: !!env.AI,
        });
      }
      if (act === "buat" && request.method === "POST") {
        /** @type {any} */
        let d = {};
        try {
          d = await request.json();
        } catch (e) {}
        const body = clean(d && d.body, 2000);
        if (body.length < 10) return json({ error: "Prompt terlalu pendek." }, 400);
        const c = classify("bantuan", body);
        const now = Date.now();
        const res = await env.DB.prepare(
          "INSERT INTO fb (ts, kind, auto_kind, prio, title, body, name, status, stage, pr_prompt, ts2) VALUES (?,?,?,?,?,?,?,'baru','di_admin',?,?)",
        )
          .bind(now, c.kind, c.kind, c.prio, "Prompt pengelola", body, "Pengelola", body, now)
          .run();
        return json({ ok: true, id: res && res.meta ? res.meta.last_row_id : 0 });
      }
      return json({ error: "Tidak ditemukan." }, 404);
    };
  }
}
