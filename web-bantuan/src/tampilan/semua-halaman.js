// Desain semua halaman
// Isi: gaya SaaS modern, tombol Terang/Gelap. Fungsi, kunci, dan data tidak diubah.
if (!globalThis.__h137 && typeof page === "function") {
  globalThis.__h137 = 1;
  {
    const HEAD137 =
      "<scr" +
      'ipt>(function(){var t="";try{t=localStorage.getItem("anderla_tema")||""}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-tema",t)})()</scr' +
      "ipt>";

    const CSS137 = `
html[data-tema="light"]{color-scheme:light;--bg:#ffffff;--sf:#fafafa;--card:#ffffff;--line:#e5e7eb;--tx:#09090b;--mu:#52525b;--ac:#2563eb;--ac2:#1d4ed8;--acx:#1d4ed8;--acbg:#eff6ff;--dot:#d4d4d8;--hdr:rgba(255,255,255,.94);--off:#d4d4d8}
html[data-tema="dark"]{color-scheme:dark;--bg:#09090b;--sf:#0e0e10;--card:#121214;--line:#27272a;--tx:#fafafa;--mu:#a1a1aa;--ac:#2563eb;--ac2:#1e40af;--acx:#93c5fd;--acbg:#101c33;--dot:#2a2a30;--hdr:rgba(9,9,11,.94);--off:#3f3f46}
@@ body{background:var(--bg);background-image:none;color:var(--tx);font-family:Geist,Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
@@ .arc{display:none}
@@ a:focus-visible,@@ button:focus-visible,@@ summary:focus-visible{outline:2px solid var(--ac);outline-offset:2px}

@@ .ib,@@ .tm137{width:42px;height:42px;flex:none;padding:0;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--line);display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer}
@@ .tm137 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@@ .tm137.fx{position:fixed;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;z-index:8}
@@ .ib .dot{top:-6px;right:-6px}
@@ .top{gap:10px;padding:2px 0 16px}
@@ svg.planet{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:url(https://www.anderla-ai.my.id/img/logo.webp) center/cover}
@@ svg.planet>*{display:none}
@@ .nm b{font-size:18px;letter-spacing:-.02em}
@@ .nm span{font-size:13px;color:var(--mu)}
@@ .hd{gap:10px;margin-bottom:14px}
@@ .hd b{font-size:16px;letter-spacing:-.01em}

@@ .hero{border-radius:16px;border:1px solid var(--line);background-color:var(--sf);background-image:radial-gradient(var(--dot) 1px,transparent 1.6px);background-size:22px 22px;box-shadow:none;padding:24px 20px}
@@ .hero h1{font-size:28px;letter-spacing:-.04em;line-height:1.1}
@@ .hero p{color:var(--mu)}
@@ .mh b{font-size:16px;letter-spacing:-.02em}
@@ .mh b>svg{color:var(--acx)}
@@ .mh small,@@ .sm{color:var(--mu)}
@@ .sec{color:var(--tx);letter-spacing:-.01em}

@@ .g3{gap:10px}
@@ .tl{border-radius:14px;border:1px solid var(--line);background:var(--card);box-shadow:none;color:var(--tx);min-width:0}
@@ .tl:active,@@ .tl.on,@@ .tl:hover{border-color:var(--ac);box-shadow:none}
@@ .tl>svg{width:42px;height:42px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--sf);color:var(--tx);filter:none;margin-bottom:8px}
@@ .tl b{font-size:13.5px;letter-spacing:-.01em;overflow-wrap:anywhere}
@@ .tl small{color:var(--mu);font-size:11.5px}
@@ .ct{background:var(--acbg);color:var(--acx);border-color:transparent;font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace}

@@ .info,@@ .bx,@@ .row,@@ .acc,@@ .det,@@ .kp2 div,@@ .pill{border:1px solid var(--line);background:var(--card);border-radius:14px;color:var(--tx)}
@@ .info>svg,@@ .tip>svg{color:var(--mu);font-size:26px}
@@ .row:hover{border-color:var(--ac)}
@@ .av{background:var(--sf);border:1px solid var(--line);border-radius:10px;width:42px;height:42px;font-size:22px}
@@ .row .t small{color:var(--mu)}
@@ .acc p,@@ .cen p,@@ .tot,@@ .pf p,@@ .avg>span{color:var(--mu)}
@@ .acc[open]{border-color:var(--ac)}
@@ .li>svg{color:var(--acx);font-size:21px}

@@ .big{width:72px;height:72px;margin:8px auto 16px;border-radius:16px;border:1px solid var(--line);background:var(--card);box-shadow:0 3px 0 var(--line)}
@@ .big:before{display:none}
@@ .big>svg{font-size:32px;color:var(--tx);filter:none}
@@ .big>svg.cr{font-size:20px;top:-10px;right:-8px;color:#f59e0b}
@@ .cen h2,@@ .pf h2{font-size:24px;letter-spacing:-.035em}

@@ textarea,@@ input{background:var(--sf);border:1px solid var(--line);color:var(--tx);border-radius:10px;font-size:16px}
@@ .det textarea{font-size:13.5px}
@@ textarea:focus,@@ input:focus{border-color:var(--ac);box-shadow:0 0 0 3px var(--acbg)}
@@ .cn{color:var(--mu);font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;font-size:11.5px}

@@ .go{border-radius:10px;border:1px solid var(--ac);background:var(--ac);color:#fff;box-shadow:0 3px 0 var(--ac2);font-size:15px;font-weight:700}
@@ .go:active,@@ .sb.pr:active{transform:translateY(2px);box-shadow:none}
@@ .go.alt{background:var(--card);color:var(--tx);border:1px solid var(--line);box-shadow:0 3px 0 var(--line)}
@@ .sb{border:1px solid var(--line);background:var(--card);color:var(--tx);border-radius:8px;box-shadow:0 2px 0 var(--line);font-weight:600}
@@ .sb.pr{background:var(--ac);color:#fff;border:1px solid var(--ac);box-shadow:0 2px 0 var(--ac2)}
@@ .seg{gap:8px}
@@ .seg button{border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--tx)}
@@ .seg button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}
@@ .sh button{color:var(--acx)}

@@ .nav{background:var(--hdr);border-top:1px solid var(--line);border-radius:0}
@@ .nav button{color:var(--mu);font-size:12px}
@@ .nav button span.w{font-size:21px}
@@ .nav button.on{color:var(--acx)}
@@ .nav button.on:after{background:var(--ac)}
@@ .nav .dot{top:-6px;right:-12px}

@@ .bd{border-radius:6px}
@@[data-tema="light"] .bd.w{background:#fef3c7;color:#92400e}
@@[data-tema="light"] .bd.p{background:#dbeafe;color:#1e40af}
@@[data-tema="light"] .bd.s{background:#dcfce7;color:#166534}
@@[data-tema="light"] .bd.m{background:#f4f4f5;color:#3f3f46}
@@[data-tema="dark"] .bd.m{background:#27272a;color:#e4e4e7}
@@[data-tema="light"] .msg.ok{background:#f0fdf4;border-color:#86efac;color:#166534}
@@[data-tema="light"] .msg.er{background:#fef2f2;border-color:#fca5a5;color:#991b1b}
@@[data-tema="light"] .up{color:#15803d}
@@[data-tema="light"] .dn{color:#b91c1c}

@@ .num b,@@ .kp2 b,@@ .avg>b,@@ .row .nn,@@ .lg b,@@ .br b{font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;letter-spacing:-.04em}
@@ .stars button,@@ .stars span{color:var(--off)}
@@ .stars .on{color:#f59e0b;filter:none}
@@ .br em{color:var(--mu)}
@@ .br div{background:var(--line)}
@@ .br div u{background:var(--ac)}
@@ .ch path{stroke:var(--line)}
@@ .ch polyline{stroke:var(--ac)}
@@ .ch circle{fill:var(--card);stroke:var(--ac)}
@@ .donut svg circle:first-child{stroke:var(--line)}
@@ .donut svg circle[stroke="#c9c1ff"]{stroke:#2563eb}
@@ .donut svg circle[stroke="#9fd0ff"]{stroke:#60a5fa}
@@ .donut svg circle[stroke="#8b7bff"]{stroke:#93c5fd}
@@ .donut svg circle[stroke="#5b539f"]{stroke:#a1a1aa}
@@ .lg div:nth-child(1) i{background:#2563eb!important}
@@ .lg div:nth-child(2) i{background:#60a5fa!important}
@@ .lg div:nth-child(3) i{background:#93c5fd!important}
@@ .lg div:nth-child(4) i{background:#a1a1aa!important}
@@ .sheet>div{background:var(--card);border:1px solid var(--line);color:var(--tx)}

@media(max-width:360px){
@@ .hero h1{font-size:22px}
@@ .mh small{display:none}
}
@media(min-width:900px){
@@ .wrap{max-width:640px;padding-top:28px}
@@ .wrap:has(.top){max-width:920px}
@@ .hero{padding:36px 32px;min-height:220px}
@@ .hero h1{font-size:40px}
@@ .g3:has(#wa){grid-template-columns:repeat(6,minmax(0,1fr))}
}
`
      .split("@@[")
      .join("html[")
      .split("@@ ")
      .join("html[data-tema] ");

    const JS137 =
      "<scr" +
      "ipt>" +
      `(function(){
if(window.__t137)return;window.__t137=1;
var D=document,R=D.documentElement;
var SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var b=D.createElement("button");b.type="button";
function paint(){var d=R.getAttribute("data-tema")==="dark";b.innerHTML=d?SUN:MOON;b.setAttribute("aria-label",d?"Pakai tema terang":"Pakai tema gelap");var m=D.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?"#09090b":"#ffffff")}
b.addEventListener("click",function(){var n=R.getAttribute("data-tema")==="dark"?"light":"dark";R.setAttribute("data-tema",n);try{localStorage.setItem("anderla_tema",n)}catch(e){}paint()});
function taruh(){var h=D.querySelector(".top,.hd");
if(h){if(b.parentNode!==h){b.className="tm137";h.insertBefore(b,h.lastElementChild)}}
else if(b.parentNode!==D.body){b.className="tm137 fx";D.body.appendChild(b)}}
paint();taruh();
new MutationObserver(taruh).observe(D.body,{childList:true,subtree:true});
})();` +
      "</scr" +
      "ipt>";

    const H_PAGE137 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      return Promise.resolve(H_PAGE137(html)).then((/** @type {any} */ r) =>
        r.text().then((/** @type {string} */ t) => {
          if (t.indexOf('id="s137"') < 0 && t.indexOf("</head>") >= 0) {
            t = t
              .replace("<head>", () => "<head>" + HEAD137)
              .replace("</head>", () => '<style id="s137">' + CSS137 + "</style></head>");
            const i = t.lastIndexOf("</body>");
            t = i >= 0 ? t.slice(0, i) + JS137 + t.slice(i) : t + JS137;
          }
          return new Response(t, { status: r.status, headers: r.headers });
        }),
      );
    };
  }
}
