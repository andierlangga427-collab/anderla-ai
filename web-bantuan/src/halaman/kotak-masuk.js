// Kotak masuk admin
if (!globalThis.__h128) {
  globalThis.__h128 = 1;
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
.av{width:46px;height:46px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#3a2fa0,#141047);border:1px solid var(--line);font-size:26px}
.row .t b.two{white-space:normal;line-height:1.25}
.bd{display:inline-block;margin:4px 0 2px;padding:1px 9px;border-radius:9px;font-size:11.5px;font-weight:700}.bd.w{background:#3d3008;color:#ffd45c}.bd.p{background:#10304f;color:#8fd0ff}.bd.s{background:#0c3324;color:#6ee7ae}.bd.m{background:#241f55;color:#cfc8ff}
.row .nn{font-weight:800;font-size:16px}
.tot{text-align:center;color:#d0ccf2;margin:14px 0}
.donut{display:flex;align-items:center;gap:16px}.donut svg{width:112px;height:112px;flex:none}.lg{flex:1;font-size:13.5px}.lg div{display:flex;align-items:center;gap:8px;margin:6px 0}.lg i{width:10px;height:10px;border-radius:50%;flex:none}.lg b{margin-left:auto}
.avg{text-align:center}.avg>b{font-size:40px}.avg>span{font-size:18px;color:var(--mu)}
.stars.sm2{font-size:24px;gap:4px;margin:2px 0}
.br{display:flex;align-items:center;gap:10px;margin:7px 0;font-size:13px}.br em{font-style:normal;width:28px;color:#ffd45c}.br div{flex:1;height:9px;border-radius:5px;background:#221d55;overflow:hidden}.br div u{display:block;height:100%;background:linear-gradient(90deg,#c9c1ff,#9fd0ff)}.br b{width:40px;text-align:right}
.sh{display:flex;justify-content:space-between;align-items:center;margin:18px 2px 4px}.sh button{background:none;border:0;color:var(--mu);font-size:13px}
.kp2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.kp2 div{border:1px solid var(--line);background:var(--card);border-radius:18px;padding:15px;text-align:center}.kp2 b{display:block;font-size:30px}
.pf{text-align:center;margin:6px 0 18px}.pf h2{margin:4px 0 0}.pf p{margin:0;color:#d0ccf2}.pill{display:inline-block;margin-top:10px;padding:7px 22px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-weight:700}
.go.alt{background:var(--card);color:var(--tx);border:1px solid var(--line);box-shadow:none}
.sheet{position:fixed;left:0;right:0;top:0;bottom:0;z-index:20;background:#000a;display:flex;align-items:flex-end}.sheet>div{width:100%;max-width:520px;margin:0 auto;max-height:82vh;overflow-y:auto;background:#0d0a2e;border:1px solid var(--line);border-radius:24px 24px 0 0;padding:16px}
.row[disabled]{opacity:.4}

.big>svg.cr{position:absolute;top:6px;right:16px;font-size:28px;color:#ffd75e}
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
        "Cara menggunakan menu",
        "Masuk dari pengelola: baca masukan, buat solusi, lalu kirim ke grup. Sudah ke grup: riwayat kiriman. Laporan: statistik masukan. Rating: nilai dari pengguna.",
      ],
      [
        "Mengatasi error",
        "Muat ulang halaman. Kalau masih gagal, keluar lalu masuk lagi. Cek juga apakah Deploy terakhir di Cloudflare berhasil, lalu kirim tangkapan layar ke Tim IT.",
      ],
      [
        "Tips keamanan akun",
        "Jangan bagikan kunci admin, kata sandi, atau kode OTP. Keluar dari akun kalau memakai HP orang lain.",
      ],
      [
        "FAQ Umum",
        "Masukan pengguna diperiksa pengelola dulu, baru sampai ke admin. Kirim ke grup dibuka lewat WhatsApp, jadi tombol kirim di WhatsApp tetap kamu tekan sendiri.",
      ],
    ];
    const ADMIN_BODY =
      '<div class="wrap" id="v"></div><div class="nav" id="nv" style="display:none"><div id="nvi"></div></div>';
    const ADMIN_JS =
      "var IC=" +
      JSON.stringify(IC) +
      ",PLANET=" +
      JSON.stringify(PLANET) +
      ",ROBOT=" +
      JSON.stringify(ROBOT) +
      ",ANS=" +
      JSON.stringify(ANS) +
      ";" +
      `
(function(){
var V=document.getElementById("v"),NAV=document.getElementById("nv"),NI=document.getElementById("nvi");
var KEY="",D=null,NL=String.fromCharCode(10),RANGE=7,Q="",SOL={},BUSY=0;
var KL={laporan:"Laporan masalah",saran:"Saran",rating:"Rating",bantuan:"Pertanyaan",keamanan:"Keamanan"};
var GR=[["TIM IT ANDERLA","Perbaikan bug dan fitur",1],["TIM SECURITY ANDERLA","Masalah keamanan",1],["CONTUMER SERVICE","Jawaban untuk pengguna",1],["ANDERLA MEMBER/TIM","Anggota dan tim",0],["General","Obrolan umum komunitas",0],["Pengumuman","Info untuk semua anggota",0]];
var JEN=[["tanya","chat","Pertanyaan"],["saran","doc","Saran"],["lapor","bars","Laporan"],["fitur","spark","Permintaan Fitur"],["teknis","code","Masalah Teknis"],["lain","grid","Lainnya"]];
IC.kirim='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h7l2 2h9v5h-2V9H4v9h8v2H2zM6 13h7v2H6z"/><path d="M18 12l4.500 5H20v5h-4v-5h-2.500z"/></svg>';
IC.crown='<svg class="i cr" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l4.500 4L12 4l4.500 7L21 7l-2 12H5z"/></svg>';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ic(n){var s=document.createElement("span");s.innerHTML=IC[n];return s.firstChild}
function add(p){for(var i=1;i<arguments.length;i++){if(arguments[i])p.appendChild(arguments[i])}return p}
function btn(c,fn){var b=el("button",c);b.type="button";b.onclick=fn;return b}
function p2(n){return n<10?"0"+n:""+n}
function wkt(t){var d=new Date(t+8*3600000);return p2(d.getUTCDate())+"/"+p2(d.getUTCMonth()+1)+"/"+d.getUTCFullYear()+", "+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}
function api(a,body){var o={headers:{authorization:"Bearer "+KEY,"content-type":"application/json"}};if(body){o.method="POST";o.body=JSON.stringify(body)}return fetch("/api/boss/"+a,o).then(function(r){return r.json().then(function(d){if(!r.ok){var e=new Error(d.error||"Gagal");e.s=r.status;throw e}return d})})}
function load(){return api("semua").then(function(d){D=d;draw()}).catch(function(e){if(e.s){try{localStorage.removeItem("hkb")}catch(x){}KEY="";D=null}login(e.message)})}
function rows(f){return D.rows.filter(f)}
function masuk(){return rows(function(r){return r.stage==="di_admin"&&r.status!=="selesai"})}
function grup(){return rows(function(r){return r.stage==="di_grup"})}
function kat(k,t){t=(t||"").toLowerCase();function h(a){for(var i=0;i<a.length;i++){if(t.indexOf(a[i])>=0)return true}return false}
if(k==="bantuan")return "tanya";if(k==="saran")return h(["tambah","fitur","buatkan","bikin"])?"fitur":"saran";if(k==="laporan")return h(["error","crash","lambat","blank","macet","gagal","tidak bisa","gak bisa","bug"])?"teknis":"lapor";return "lain"}
function katr(r){return kat(r.auto_kind,(r.title||"")+" "+(r.body||""))}
function judul(r){var t=r.title&&r.title!=="Prompt pengelola"?r.title:(r.body||KL[r.auto_kind]||"Masukan");return t.length>48?t.slice(0,48)+"...":t}
function badge(r){if(r.status==="selesai")return el("span","bd s","Selesai");if(r.stage==="di_grup")return el("span","bd s","Terkirim");if(r.stage==="baru")return el("span","bd m","Di pengelola");return r.sol_prompt?el("span","bd p","Diproses"):el("span","bd w","Menunggu")}
function view(){return (location.hash||"#beranda").slice(1)}
function go(h){if(view()===h)draw();else location.hash=h}
window.onhashchange=function(){tutup();if(D){draw();window.scrollTo(0,0)}};
function chev(){var c=ic("next");c.setAttribute("class","i c");return c}
function head(t){var h=el("div","hd");var a=btn("ib",function(){if(history.length>1)history.back();else go("beranda")});a.appendChild(ic("back"));a.setAttribute("aria-label","Kembali");var b=btn("ib",function(){go("beranda")});b.appendChild(ic("house"));b.setAttribute("aria-label","Beranda");return add(h,a,el("b","",t),b)}
function hero(icon,t,d){var w=el("div","");var g=el("div","big");g.appendChild(ic(icon));var c=el("div","cen");add(c,el("h2","",t),el("p","",d));return add(w,g,c)}
function goBtn(icon,t,fn,cls){var b=btn("go"+(cls?" "+cls:""),fn);add(b,ic(icon),el("span","",t));return b}
function item(r){var b=btn("row",function(){go("t"+r.id)});var av=el("div","av");av.appendChild(ic("user"));var t=el("div","t");add(t,el("b","two",judul(r)),badge(r),el("small","",wkt(r.ts2||r.ts)+(r.grp?" - "+r.grp:"")));return add(b,av,t,chev())}
function list(arr,kosong){if(!arr.length){V.appendChild(el("div","no",kosong));return}arr.forEach(function(r){V.appendChild(item(r))})}
function copy(t,ok,no){try{navigator.clipboard.writeText(t).then(ok||function(){},no||function(){})}catch(e){if(no)no()}}
function tutup(){var s=document.getElementById("sh");if(s)s.remove()}
function teruskan(r,teks){tutup();var o=el("div","sheet");o.id="sh";var w=el("div","");o.onclick=function(e){if(e.target===o)tutup()};
w.appendChild(el("b","","Kirim ke grup mana?"));w.appendChild(el("div","sm","WhatsApp akan terbuka. Pilih grup yang sama di daftar, lalu tekan kirim. Teksnya juga disalin."));
var saran=r.auto_kind==="keamanan"?1:(r.auto_kind==="bantuan"||r.auto_kind==="rating"?2:0);
GR.forEach(function(g,i){var b=btn("row",function(){var msg=teks.split("[UNTUK TIM IT ANDERLA AI]").join("[UNTUK "+g[0].toUpperCase()+"]");copy(msg);window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener");tutup();api("teruskan",{id:r.id,sol_prompt:teks,grup:g[0]}).then(load).catch(function(e){alert(e.message)})});
var av=el("div","av");av.appendChild(ic(i===1?"shield":(i===2?"head":(i===0?"code":"group"))));var t=el("div","t");add(t,el("b","",g[0]),el("small","",g[1]));add(b,av,t);
if(i===saran)b.appendChild(el("span","bd p","Disarankan"));
if(r.auto_kind==="keamanan"&&!g[2]){b.disabled=true;t.lastChild.textContent="Laporan keamanan hanya untuk tim"}w.appendChild(b)});
w.appendChild(goBtn("back","Batal",tutup,"alt"));o.appendChild(w);document.body.appendChild(o)}
function tiket(id){var r=rows(function(x){return x.id===id})[0];V.appendChild(head("Detail Masukan"));if(!r){V.appendChild(el("div","no","Tiket tidak ditemukan."));return}
var bx=el("div","bx");add(bx,badge(r),el("div","sm","#"+r.id+" - "+(KL[r.auto_kind]||r.auto_kind)+" - prioritas "+r.prio+" - "+wkt(r.ts)));if(r.rating)bx.appendChild(el("div","","Nilai: "+r.rating+"/5"));var h=el("b","",judul(r));bx.appendChild(h);var p=el("p","",r.body||"(tanpa isi)");p.style.whiteSpace="pre-wrap";p.style.overflowWrap="anywhere";bx.appendChild(p);
var m=[r.name?"Nama: "+r.name:"",r.contact?"Kontak: "+r.contact:""].filter(Boolean).join(" - ");if(m)bx.appendChild(el("div","sm",m));V.appendChild(bx);
if(r.stage==="baru"){V.appendChild(el("div","no","Masih diperiksa pengelola. Belum bisa diteruskan."));return}
V.appendChild(el("div","sec","Prompt dari pengelola"));var a=el("textarea","");a.readOnly=true;a.value=r.pr_prompt||"";V.appendChild(a);
V.appendChild(el("div","sec","Solusi untuk tim"));var s=el("textarea","");s.value=SOL[r.id]!=null?SOL[r.id]:(r.sol_prompt||"");s.placeholder="Tekan Buat Solusi, atau tulis sendiri";s.oninput=function(){SOL[r.id]=s.value};V.appendChild(s);
V.appendChild(goBtn("spark","Buat Solusi",function(){var self=this;self.disabled=true;api("solusi",{id:r.id}).then(function(x){SOL[r.id]=x.sol_prompt;r.sol_prompt=x.sol_prompt;draw()}).catch(function(e){self.disabled=false;alert(e.message)})},"alt"));
V.appendChild(goBtn("send",r.stage==="di_grup"?"Kirim Lagi ke Grup":"Kirim ke Grup",function(){var t=s.value.trim();if(t.length<10){alert("Buat atau tulis solusinya dulu");return}teruskan(r,t)}));
var bs=el("div","bts");function sb(t,fn){var b=btn("sb",fn);b.textContent=t;bs.appendChild(b)}
sb("Salin",function(){var self=this;copy(s.value,function(){self.textContent="Tersalin"},function(){s.focus();s.select();self.textContent="Salin manual"})});
if(r.stage==="di_grup")sb("Batal terkirim",function(){api("batal",{id:r.id}).then(load)});
if(r.stage==="di_admin")sb("Kembalikan ke pengelola",function(){if(confirm("Kembalikan tiket ini ke pengelola?"))api("balik",{id:r.id}).then(function(){go("masuk");load()})});
sb(r.status==="selesai"?"Aktifkan lagi":"Tandai selesai",function(){api("selesai",{id:r.id,aktif:r.status==="selesai"}).then(load)});V.appendChild(bs)}
function home(){
var t=el("div","top");var p=el("div","");p.innerHTML=PLANET;var n=el("div","nm");add(n,el("b","","Anderla AI"),el("span","","Help Center"));var bl=btn("ib",function(){go("notif")});bl.appendChild(ic("bell"));var w=masuk().length;if(w)bl.appendChild(el("span","dot",w>99?"99+":w));add(t,p.firstChild,n,bl);V.appendChild(t);
var h=el("div","hero");add(h,el("h1","","Admin - Terima dan Teruskan ke Tim IT"),el("p","","Kelola setiap masukan dengan bijak dan cepat."));var r=el("div","");r.innerHTML=ROBOT;h.appendChild(r.firstChild);V.appendChild(h);
var mh=el("div","mh");var mb=el("b","");add(mb,document.createTextNode("Menu Utama"),ic("next"));mh.appendChild(mb);V.appendChild(mh);
var g=el("div","g3");[["masuk","group","Masuk dari pengelola"],["grup","group","Sudah ke grup"],["jenis","doc","Semua jenis"],["laporan","bars","Laporan"],["rating","star","Rating"],["bantuan","head","Bantuan"],["keamanan","shield","Keamanan"]].forEach(function(x){var b=btn("tl",function(){go(x[0])});add(b,ic(x[1]),el("b","",x[2]));if(x[0]==="masuk"&&w)b.appendChild(el("span","ct",w));g.appendChild(b)});V.appendChild(g);
var day=Math.floor((Date.now()+8*3600000)/86400000),hari=D.stat.filter(function(x){return Math.floor((x.ts+8*3600000)/86400000)===day}).length;
var i=el("div","info");var s=el("div","");add(s,el("div","","Total Masukan Hari Ini"),el("b","",hari+" masukan"));add(i,ic("info"),s);V.appendChild(i)}
function periode(){var day=86400000,span=RANGE*day,now=Date.now(),nb=RANGE===7?7:(RANGE===30?10:12),vals=[],i,cur=[],prev=0;for(i=0;i<nb;i++)vals.push(0);
D.stat.forEach(function(x){var a=now-x.ts;if(a<span){cur.push(x);var k=nb-1-Math.floor(a/(span/nb));if(k>=0&&k<nb)vals[k]++}else if(a<2*span)prev++});
return {cur:cur,vals:vals,prev:prev,pct:prev?Math.round((cur.length-prev)/prev*100):null}}
function chart(vals){var W=300,H=110,m=Math.max.apply(null,vals.concat([1])),pts=vals.map(function(v,i){return [8+i*(W-16)/(vals.length-1),H-12-v/m*(H-28)]});
var s='<svg class="ch" viewBox="0 0 '+W+' '+H+'">';pts.forEach(function(p){s+='<path d="M'+p[0]+' '+p[1]+'V'+(H-6)+'" stroke="#8b7bff44" stroke-width="1"/>'});
s+='<polyline fill="none" stroke="#cfc8ff" stroke-width="2" points="'+pts.map(function(p){return p[0]+","+p[1]}).join(" ")+'"/>';pts.forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.500" fill="#fff" stroke="#8b7bff" stroke-width="2"/>'});return s+"</svg>"}
function seg(){var sg=el("div","seg");[[7,"7 Hari"],[30,"30 Hari"],[365,"1 Tahun"]].forEach(function(o){var b=btn(RANGE===o[0]?"on":"",function(){RANGE=o[0];draw()});b.textContent=o[1];sg.appendChild(b)});return sg}
function pct(p){return p===null?null:el("span",p<0?"dn":"up",(p>0?"+":"")+p+"%")}
function golong(cur){var a=[["Pertanyaan","#c9c1ff",0],["Saran & fitur","#9fd0ff",0],["Laporan & teknis","#8b7bff",0],["Lainnya","#5b539f",0]];var peta={tanya:0,saran:1,fitur:1,lapor:2,teknis:2,lain:3};cur.forEach(function(x){a[peta[kat(x.k,x.t)]][2]++});return a}
function laporan(){V.appendChild(head("Laporan"));V.appendChild(hero("bars","Laporan & Statistik","Analisis data masukan pengguna."));V.appendChild(seg());var q=periode();
var bx=btn("bx",function(){go("rinci")});bx.style.display="block";bx.style.width="100%";bx.style.textAlign="left";bx.appendChild(el("b","","Total Masukan"));var n=el("div","num");add(n,el("b","",q.cur.length),pct(q.pct));bx.appendChild(n);var ch=el("div","");ch.innerHTML=chart(q.vals);bx.appendChild(ch);bx.appendChild(el("div","sm","Ketuk untuk detail"));V.appendChild(bx);
var d=el("div","bx");d.appendChild(el("b","","Jenis Masukan"));var w=el("div","donut"),a=golong(q.cur),tot=q.cur.length||1,off=25,s='<svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.915" fill="none" stroke="#221d55" stroke-width="7"/>';
a.forEach(function(x){var v=x[2]*100/tot;if(v)s+='<circle cx="21" cy="21" r="15.915" fill="none" stroke="'+x[1]+'" stroke-width="7" stroke-dasharray="'+v+' '+(100-v)+'" stroke-dashoffset="'+off+'"/>';off-=v});
var sv=el("div","");sv.innerHTML=s+"</svg>";var lg=el("div","lg");a.forEach(function(x){var r=el("div","");var i=el("i","");i.style.background=x[1];add(r,i,el("span","",x[0]),el("b","",Math.round(x[2]*100/tot)+"%"));lg.appendChild(r)});add(w,sv.firstChild,lg);d.appendChild(w);V.appendChild(d)}
function rinci(){V.appendChild(head("Detail Laporan"));V.appendChild(hero("bars","Detail Laporan","Statistik lengkap masukan pengguna."));V.appendChild(seg());var q=periode();
var k=el("div","kp2");k.style.marginTop="12px";var a=el("div","");add(a,el("b","",q.cur.length),el("span","","Total"));var b=el("div","");add(b,el("b",q.pct<0?"dn":"up",q.pct===null?"-":(q.pct>0?"+":"")+q.pct+"%"),el("span","","Dari periode lalu"));add(k,a,b);V.appendChild(k);
var c=el("div","bx");c.innerHTML=chart(q.vals);V.appendChild(c);V.appendChild(el("div","sec","Rincian"));var tot=q.cur.length||1;
golong(q.cur).forEach(function(x){var r=el("div","row");var t=el("div","t");t.appendChild(el("b","",x[0]));add(r,ic("info"),t,el("span","nn",x[2]+" ("+Math.round(x[2]*100/tot)+"%)"));V.appendChild(r)})}
function bintang(n,cls){var st=el("div","stars"+(cls?" "+cls:""));for(var i=1;i<=5;i++){var x=el("span",i<=Math.round(n)?"on":"");x.appendChild(ic("star"));st.appendChild(x)}return st}
function ulasan(r){var b=btn("row",function(){go("t"+r.id)});var av=el("div","av");av.appendChild(ic("user"));var t=el("div","t");add(t,el("b","",r.name||"Pengguna"),bintang(r.rating,"sm2"),el("small","",(r.body||"(tanpa ulasan)")),el("small","",wkt(r.ts)));t.children[1].style.justifyContent="flex-start";t.children[1].style.fontSize="15px";return add(b,av,t)}
function rating(semua){V.appendChild(head("Rating"));var a=rows(function(r){return r.auto_kind==="rating"&&r.rating});
if(!semua){V.appendChild(hero("star","Penilaian Pengguna","Rating dan ulasan dari pengguna Anderla AI."));var s=0,n=[0,0,0,0,0,0];a.forEach(function(r){s+=r.rating;n[r.rating]++});var av=a.length?(s/a.length).toFixed(1):"0";
var bx=el("div","bx");var h=el("div","avg");add(h,el("b","",av),el("span",""," / 5"),bintang(Number(av),"sm2"),el("div","sm","Dari "+a.length+" penilaian"));bx.appendChild(h);
for(var i=5;i>=1;i--){var p=a.length?Math.round(n[i]*100/a.length):0;var br=el("div","br");var d=el("div","");var u=el("u","");u.style.width=p+"%";d.appendChild(u);add(br,el("em","",i+" "+String.fromCharCode(9733)),d,el("b","",p+"%"));bx.appendChild(br)}V.appendChild(bx)}
var sh=el("div","sh");sh.appendChild(el("b","",semua?"Semua Ulasan":"Ulasan Terbaru"));if(!semua&&a.length>3){var l=btn("",function(){go("ulasan")});l.textContent="Lihat Semua";sh.appendChild(l)}V.appendChild(sh);
if(!a.length)V.appendChild(el("div","no","Belum ada ulasan."));(semua?a:a.slice(0,3)).forEach(function(r){V.appendChild(ulasan(r))})}
function bantuan(){V.appendChild(head("Bantuan"));V.appendChild(hero("head","Pusat Bantuan","Temukan jawaban dari pertanyaan yang sering muncul."));
var i=el("input","");i.placeholder="Cari bantuan...";i.value=Q;V.appendChild(i);var box=el("div","");V.appendChild(box);
function isi(){box.textContent="";var ada=0;ANS.forEach(function(a){if(Q&&(a[0]+" "+a[1]).toLowerCase().indexOf(Q.toLowerCase())<0)return;ada++;var d=el("details","acc");var s=el("summary","");add(s,el("span","",a[0]),ic("down"));add(d,s,el("p","",a[1]));box.appendChild(d)});if(!ada)box.appendChild(el("div","no","Tidak ada yang cocok."))}
i.oninput=function(){Q=i.value;isi()};isi();
var h=el("div","bx");h.style.textAlign="center";add(h,el("div","","Butuh bantuan lebih lanjut?"),el("div","sm","Hubungi tim lewat grup WhatsApp."));h.appendChild(goBtn("send","Hubungi Tim",function(){window.open("https://wa.me/?text="+encodeURIComponent("Halo tim Anderla AI, admin butuh bantuan."),"_blank","noopener")}));V.appendChild(h);
V.appendChild(el("div","sec","Pertanyaan dari pengguna"));list(rows(function(r){return r.auto_kind==="bantuan"&&r.title!=="Prompt pengelola"}),"Belum ada pertanyaan.")}
function keamanan(){V.appendChild(head("Keamanan"));V.appendChild(hero("shield","Keamanan Akun","Jaga akun Anda tetap aman dengan tips berikut."));["Gunakan password kuat","Jangan bagikan akun atau kunci admin","Aktifkan verifikasi 2 langkah di email dan Cloudflare"].forEach(function(t){var l=el("div","li");add(l,ic("check"),el("span","",t));V.appendChild(l)});
var bx=el("div","bx");bx.appendChild(el("b","","Aktivitas Terakhir"));if(!D.log.length)bx.appendChild(el("div","sm","Belum ada catatan masuk."));D.log.slice(0,3).forEach(function(x,i){var t=el("div","tip");t.style.marginTop="10px";var s=el("div","");add(s,el("div","",i===0?"Login terakhir:":"Sebelumnya:"),el("div","sm",wkt(x.ts)+" WITA"),el("div","sm","IP: "+x.ip));s.style.overflowWrap="anywhere";add(t,ic("user"),s);bx.appendChild(t)});V.appendChild(bx);
V.appendChild(goBtn("shield","Kelola Keamanan",function(){window.open("https://admin.contoh.my.id","_blank","noopener")},"alt"));
V.appendChild(el("div","sec","Laporan keamanan dari pengguna"));list(rows(function(r){return r.auto_kind==="keamanan"}),"Tidak ada laporan keamanan.")}
function profil(){V.appendChild(head("Profil"));var g=el("div","big");g.appendChild(ic("user"));g.appendChild(ic("crown"));V.appendChild(g);var p=el("div","pf");add(p,el("h2","",D.me.nama),el("p","","Admin Anderla AI"),el("span","pill","Administrator"));V.appendChild(p);
function info(i,a,b){var r=el("div","li");var s=el("div","");add(s,el("div","",a),el("div","sm",b));add(r,ic(i),s);V.appendChild(r)}
if(D.me.email)info("mail","Email",D.me.email);if(D.me.sejak)info("clock","Bergabung",D.me.sejak);info("doc","Hak Akses","Penuh");
var more=el("div","bx","Kunci admin diganti lewat Cloudflare, di Secret HELP_BOSS_KEY pada worker bantuan. Jangan pernah mengirim kunci lewat chat.");more.style.display="none";
V.appendChild(goBtn("shield","Pengaturan Akun",function(){more.style.display=more.style.display==="none"?"block":"none"}));V.appendChild(more);
V.appendChild(goBtn("next","Keluar",function(){try{localStorage.removeItem("hkb")}catch(e){}location.hash="";location.reload()},"alt"))}
function draw(){
tutup();V.textContent="";NAV.style.display="block";var v=view();
if(v==="masuk"){V.appendChild(head("Masuk dari Pengelola"));V.appendChild(hero("kirim","Masukan dari Pengelola","Daftar masukan yang dikirim langsung oleh pengelola."));var a=masuk();list(a,"Belum ada masukan dari pengelola.");V.appendChild(el("div","tot","Total: "+a.length+" masukan"))}
else if(v==="grup"){V.appendChild(head("Sudah ke Grup"));V.appendChild(hero("group","Kiriman ke Grup","Riwayat kiriman yang sudah diteruskan ke grup."));var b=grup();list(b,"Belum ada kiriman ke grup.");V.appendChild(el("div","tot","Total: "+b.length+" kiriman"))}
else if(v==="jenis"){V.appendChild(head("Semua Jenis"));V.appendChild(hero("doc","Semua Jenis Masukan","Lihat semua jenis masukan dari pengguna."));JEN.forEach(function(j){var n=rows(function(r){return katr(r)===j[0]}).length;var r=btn("row",function(){go("j-"+j[0])});var t=el("div","t");t.appendChild(el("b","",j[2]));add(r,ic(j[1]),t,el("span","nn",n),chev());V.appendChild(r)})}
else if(v.indexOf("j-")===0){var k=v.slice(2),jj=JEN.filter(function(j){return j[0]===k})[0]||JEN[5];V.appendChild(head(jj[2]));list(rows(function(r){return katr(r)===jj[0]}),"Belum ada masukan jenis ini.")}
else if(v==="laporan")laporan();else if(v==="rinci")rinci();else if(v==="rating")rating(false);else if(v==="ulasan")rating(true);
else if(v==="bantuan")bantuan();else if(v==="keamanan")keamanan();else if(v==="profil")profil();
else if(v==="riwayat"){V.appendChild(head("Riwayat"));V.appendChild(hero("clock","Riwayat","Yang sudah diteruskan atau ditandai selesai."));list(rows(function(r){return r.stage==="di_grup"||r.status==="selesai"}),"Riwayat masih kosong.")}
else if(v==="notif"){V.appendChild(head("Notifikasi"));V.appendChild(hero("bell","Notifikasi","Masukan yang menunggu diteruskan."));list(masuk(),"Tidak ada notifikasi baru.")}
else if(v.charAt(0)==="t"&&Number(v.slice(1)))tiket(Number(v.slice(1)));
else home();
NI.textContent="";var w=masuk().length,c=view();[["beranda","home","Beranda"],["riwayat","clock","Riwayat"],["notif","bell","Notifikasi"],["profil","user","Profil"]].forEach(function(x){var on=c===x[0]||(x[0]==="beranda"&&["riwayat","notif","profil"].indexOf(c)<0);var b=btn(on?"on":"",function(){go(x[0])});var s=el("span","w");s.appendChild(ic(x[1]));if(x[0]==="notif"&&w)s.appendChild(el("span","dot",w>99?"99+":w));add(b,s,el("span","",x[2]));NI.appendChild(b)})}
function login(err){tutup();V.textContent="";NAV.style.display="none";V.appendChild(hero("shield","Masuk Admin","Masukkan kunci akses untuk melanjutkan."));var i=el("input","");i.type="password";i.placeholder="Kunci admin";i.autocomplete="off";V.appendChild(i);var g=btn("go",function(){KEY=i.value.trim();if(!KEY)return;g.disabled=true;api("masuk",{dev:(navigator.userAgent||"").slice(0,120)}).then(function(){try{localStorage.setItem("hkb",KEY)}catch(e){}location.hash="";return load()}).catch(function(e){login(e.message)})});g.textContent="Masuk";V.appendChild(g);if(err)V.appendChild(el("div","msg er",err))}
try{KEY=localStorage.getItem("hkb")||""}catch(e){}
if(KEY){V.appendChild(el("div","no","Memuat..."));load()}else login("");
})();
`;
    const ADMIN_BARU = DOC("Admin - Help Center Anderla AI", ADMIN_BODY, ADMIN_JS, true);

    const H_PAGE1 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      if (typeof ADMINPG === "string" && html === ADMINPG) return H_PAGE1(ADMIN_BARU);
      return H_PAGE1(html);
    };

    const init8 = async (/** @type {any} */ env) => {
      try {
        await env.DB.prepare("ALTER TABLE fb ADD COLUMN grp TEXT").run();
      } catch (e) {}
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS hlog (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, ip TEXT, dev TEXT)",
      ).run();
    };
    const H_STAFF1 = handleStaff;
    // @ts-ignore
    handleStaff = async function (
      /** @type {any} */ request,
      /** @type {any} */ env,
      /** @type {any} */ url,
      /** @type {boolean} */ boss,
    ) {
      const act = url.pathname.slice("/api/boss/".length);
      if (!boss || ["semua", "masuk", "teruskan", "batal", "selesai"].indexOf(act) < 0)
        return H_STAFF1(request, env, url, boss);
      const a = await authedWith(request, env, "HELP_BOSS_KEY", "b");
      if (a === "off")
        return json({ error: "Kunci belum diatur di Secret HELP_BOSS_KEY (minimal 8 karakter)." }, 503);
      if (a === "limit") return json({ error: "Terlalu banyak percobaan. Tunggu 15 menit." }, 429);
      if (a !== "ok") return json({ error: "Kunci salah." }, 401);
      await init8(env);
      if (act === "semua" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT " + COLS + ", ts2, grp FROM fb WHERE status != 'sembunyi' ORDER BY ts DESC LIMIT 500",
        ).all();
        const stat = await env.DB.prepare(
          "SELECT ts, auto_kind, body, title FROM fb WHERE status != 'sembunyi' AND ts > ? ORDER BY ts DESC LIMIT 5000",
        )
          .bind(Date.now() - 731 * 86400000)
          .all();
        const log = await env.DB.prepare("SELECT ts, ip, dev FROM hlog ORDER BY id DESC LIMIT 5").all();
        return json({
          rows: rows.results || [],
          stat: (stat.results || []).map((/** @type {any} */ r) => ({
            ts: r.ts,
            k: r.auto_kind,
            t: ((r.title || "") + " " + (r.body || "")).slice(0, 160),
          })),
          log: log.results || [],
          me: {
            nama: String(env.ADMIN_NAME || "Andi Erlangga"),
            email: String(env.ADMIN_EMAIL || ""),
            sejak: String(env.ADMIN_SINCE || ""),
          },
        });
      }
      if (request.method !== "POST") return json({ error: "Tidak ditemukan." }, 404);
      /** @type {any} */
      let d = {};
      try {
        d = (await request.json()) || {};
      } catch (e) {}
      if (act === "masuk") {
        await env.DB.prepare("INSERT INTO hlog (ts, ip, dev) VALUES (?,?,?)")
          .bind(
            Date.now(),
            String(request.headers.get("cf-connecting-ip") || "").slice(0, 60),
            clean(d.dev, 120),
          )
          .run();
        await env.DB.prepare(
          "DELETE FROM hlog WHERE id NOT IN (SELECT id FROM hlog ORDER BY id DESC LIMIT 20)",
        ).run();
        return json({ ok: true });
      }
      const id = parseInt(d.id, 10);
      if (!id) return json({ error: "Data tidak valid." }, 400);
      if (act === "teruskan") {
        const p = clean(d.sol_prompt, 6000);
        if (p.length < 10) return json({ error: "Prompt terlalu pendek." }, 400);
        await env.DB.prepare("UPDATE fb SET sol_prompt = ?, grp = ?, stage = 'di_grup', ts2 = ? WHERE id = ?")
          .bind(p, clean(d.grup, 40), Date.now(), id)
          .run();
      } else if (act === "batal") {
        await env.DB.prepare("UPDATE fb SET stage = 'di_admin', grp = NULL WHERE id = ?").bind(id).run();
      } else {
        await env.DB.prepare("UPDATE fb SET status = ? WHERE id = ?")
          .bind(d.aktif ? "baru" : "selesai", id)
          .run();
      }
      return json({ ok: true });
    };
  }
}
