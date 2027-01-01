// Desain halaman publik
// Isi: halaman Tentang, Privasi, Syarat, Pasang, dan Cek Sertifikat, lengkap dengan tombol Terang/Gelap.
if (!globalThis.__x136) {
  globalThis.__x136 = true;

  const HEAD136 =
    "<scr" +
    'ipt>(function(){var t="";try{t=localStorage.getItem("anderla_tema")||""}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-tema",t)})()</scr' +
    "ipt>";

  const DASAR136 = `
html[data-tema="light"]{color-scheme:light;--bg:#ffffff;--sf:#fafafa;--card:#ffffff;--ln:#e5e7eb;--tx:#09090b;--mu:#52525b;--gl:#ffffff;--ac:#2563eb;--ac2:#1d4ed8;--acx:#1d4ed8;--acbg:#eff6ff;--p1:#2563eb;--p2:#2563eb;--p3:#1d4ed8;--dot:#d4d4d8;--hdr:rgba(255,255,255,.92)}
html[data-tema="dark"]{color-scheme:dark;--bg:#09090b;--sf:#0e0e10;--card:#121214;--ln:#27272a;--tx:#fafafa;--mu:#a1a1aa;--gl:#121214;--ac:#2563eb;--ac2:#1e40af;--acx:#93c5fd;--acbg:#101c33;--p1:#3b82f6;--p2:#60a5fa;--p3:#93c5fd;--dot:#2a2a30;--hdr:rgba(9,9,11,.9)}
@@ *{box-sizing:border-box}
@@ body{background:var(--bg);color:var(--tx);font-family:Geist,Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
@@ .tm136{width:42px;height:42px;flex:none;border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--ln);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;margin:0}
@@ .tm136 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@@ .tm136.fx{position:fixed;top:calc(env(safe-area-inset-top,0px) + 14px);right:14px;z-index:60}
@@ a:focus-visible,@@ button:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
`;

  const TENTANG136 = `
@@ #sky,@@ .neb{display:none}
@@ .rv{opacity:1;transform:none;transition:none}
@@ .wrap{max-width:1080px}
@@ section{padding:52px 0}
@@ header{background:var(--hdr);border-bottom:1px solid var(--ln)}
@@ .hb{gap:10px}
@@ .brand{letter-spacing:-.01em;font-size:18px;font-weight:800}
@@ .brand img{box-shadow:0 0 0 1px var(--ln);width:36px;height:36px}
@@ .mb{width:42px;height:42px;flex:none;border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--ln)}
@@ header .tm136{margin-left:auto}
@@ nav{border-top:1px solid var(--ln)}
@@ nav a.l{border-bottom:1px solid var(--ln);color:var(--tx)}
@@ nav a.l.cur,@@ nav a.l:hover{color:var(--acx)}
@@ nav a.in{border-radius:10px;background:var(--ac);color:#fff;box-shadow:0 3px 0 var(--ac2)}
@@ .ib112 a{border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--ln)}

@@ .hero2.top{position:relative;text-align:left;padding:40px 0 36px;isolation:isolate}
@@ .hero2.top::before{content:"";position:absolute;inset:0;z-index:-1;background-image:radial-gradient(var(--dot) 1px,transparent 1.6px);background-size:22px 22px;-webkit-mask-image:linear-gradient(200deg,#000 5%,transparent 62%);mask-image:linear-gradient(200deg,#000 5%,transparent 62%)}
@@ .badge{display:inline-flex;align-items:center;gap:8px;letter-spacing:0;font-size:13.5px;font-weight:600;background:var(--card);border:1px solid var(--ln);color:var(--tx);margin-bottom:20px}
@@ .badge::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ac)}
@@ h1{font-size:clamp(44px,13vw,76px);line-height:1;letter-spacing:-.045em}
@@ h1 em{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--tx)}
@@ .role{margin-top:12px;color:var(--mu);font-weight:500}
@@ .info{margin:24px 0 0;max-width:520px;gap:0;border:1px solid var(--ln);border-radius:14px;background:var(--card);overflow:hidden}
@@ .info li{border:0;border-radius:0;background:none;padding:14px 16px}
@@ .info li+li{border-top:1px solid var(--ln)}
@@ .info svg{stroke:var(--mu)}
@@ .info small{letter-spacing:0;text-transform:none;font-size:12.5px}
@@ .info a{color:var(--tx)}
@@ .hero2 .cta{justify-content:flex-start;margin-top:24px}
@@ .btn{border-radius:10px;padding:14px 22px;font-weight:700}
@@ .btn.p{background:var(--ac);color:#fff;border:1px solid var(--ac);box-shadow:0 3px 0 var(--ac2)}
@@ .btn.g{background:var(--card);color:var(--tx);border:1px solid var(--ln);box-shadow:0 3px 0 var(--ln)}
@@ .btn:active{transform:translateY(2px);box-shadow:none}

@@ .tag{text-transform:none;letter-spacing:0;font-size:13px;font-weight:600;background:var(--acbg);border:0;color:var(--acx);padding:5px 12px}
@@ h2{letter-spacing:-.035em;font-size:clamp(28px,7.6vw,42px);line-height:1.12}
@@ .lead{color:var(--mu)}
@@ #portofolio{border-top:1px solid var(--ln);background:var(--sf)}
@@ .it{border-radius:14px;background:var(--card);border:1px solid var(--ln);box-shadow:none}
@@ .it .im{background-color:var(--sf);border-bottom:1px solid var(--ln)}
@@ .it p{font-weight:700;letter-spacing:-.01em;margin:0}
@@ .chips{gap:8px}
@@ .chips span{border-radius:8px;border:1px solid var(--ln);background:var(--card);font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;font-weight:500;padding:8px 12px}
@@ .proj{border-radius:14px;border:1px solid var(--ln);background:var(--card)}
@@ .proj h3{letter-spacing:-.02em}
@@ .end{padding:44px 20px}
@@ .end .wrap{max-width:1040px;border:1px solid var(--ln);border-radius:20px;padding:44px 22px;background-color:var(--sf);background-image:radial-gradient(var(--dot) 1px,transparent 1.6px);background-size:22px 22px}

@@ footer{background:var(--sf);border-top:1px solid var(--ln)}
@@ .fg{grid-template-columns:minmax(0,1fr) minmax(0,1.55fr);gap:26px 20px}
@@ .fg>div:first-child{grid-column:1/-1}
@@ footer h4{text-transform:none;letter-spacing:0;font-size:14px;color:var(--mu)}
@@ footer a.f{color:var(--tx);font-size:14.5px;overflow-wrap:anywhere}
@@ footer a.f:hover{color:var(--acx)}
@@ .cp{border-top:1px solid var(--ln);color:var(--mu)}

@media(min-width:760px){
@@ .gal{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px;overflow:visible;margin:30px 0 0;padding:0}
@@ .gal .it{width:auto;min-width:0;grid-column:span 2}
@@ .gal .it:nth-child(-n+2){grid-column:span 3}
@@ .gal .it:nth-child(-n+2) .im{height:300px}
@@ .g136{display:none}
@@ .fg{grid-template-columns:1.4fr 1fr 1.2fr}
@@ .fg>div:first-child{grid-column:auto}
}
@media(min-width:900px){
@@ #profil .wrap{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);grid-template-areas:"a i" "b i" "c i" "d i";column-gap:56px;align-content:center;justify-items:start}
@@ #profil .badge{grid-area:a}@@ #profil h1{grid-area:b}@@ #profil .role{grid-area:c}@@ #profil .cta{grid-area:d;align-self:start}
@@ #profil .info{grid-area:i;align-self:center;justify-self:stretch;margin:0;max-width:none}
@@ #profil .info li{padding:22px 24px}
}
@media(min-width:1000px){
@@ header{display:flex;align-items:center;justify-content:center;padding:0 20px;gap:14px}
@@ header .hb{display:contents}
@@ .brand{order:1}
@@ header nav{order:2;display:flex;align-items:center;justify-content:flex-end;gap:6px;flex:1;max-width:900px;margin:0;padding:11px 0;border:0;animation:none}
@@ header nav a.l{border:0;padding:8px 10px;font-size:14.5px;font-weight:500}
@@ header nav .ib112{width:auto;margin:0}
@@ header nav .ib112 a{min-height:40px;padding:0 14px;font-size:14px}
@@ header nav .ib112 svg{width:18px;height:18px}
@@ header nav a.in{margin:0;padding:10px 16px;font-size:14px}
@@ header nav a.in svg{width:17px;height:17px}
@@ header .tm136{order:3;margin:0}
@@ .mb{display:none}
}
`;

  const LEGAL136 = `
@@ body{background:var(--bg);color:var(--tx)}
@@ .box{max-width:760px;padding:0 20px 56px}
@@ .nav{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin:0 -20px 30px;padding:12px 20px;background:var(--hdr);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--ln)}
@@ .nav a{display:flex;align-items:center;min-height:42px;padding:6px 12px;border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);text-decoration:none;font-size:13px;font-weight:600;line-height:1.25;box-shadow:0 2px 0 var(--ln)}
@@ .nav .tm136{margin-left:auto}
@@ h1{font-size:clamp(32px,9vw,46px);line-height:1.08;letter-spacing:-.04em;margin:0 0 14px}
@@ .up{display:inline-block;opacity:1;color:var(--mu);font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;font-size:12px;border:1px solid var(--ln);border-radius:8px;background:var(--sf);padding:5px 10px}
@@ h2{font-size:18px;letter-spacing:-.02em;margin:30px 0 10px;padding-top:24px;border-top:1px solid var(--ln);scroll-margin-top:76px}
@@ p{opacity:1;color:var(--mu);font-size:15.5px;line-height:1.75}
@@ li{color:var(--mu)}
@@ b,@@ strong{color:var(--tx)}
@@ .box a{overflow-wrap:anywhere}
@@ .box p a,@@ footer a{color:var(--acx)}
@@ footer{border-top:1px solid var(--ln);color:var(--mu)}
@@ .toc136{display:none}
@media(min-width:1220px){
@@ .toc136{display:block;position:fixed;top:92px;left:calc(50% - 610px);width:200px;max-height:calc(100vh - 120px);overflow:auto;font-size:13px}
@@ .toc136 b{display:block;margin-bottom:8px;font-size:13px}
@@ .toc136 a{display:block;padding:5px 0 5px 12px;border-left:1px solid var(--ln);color:var(--mu);text-decoration:none;line-height:1.4}
@@ .toc136 a:hover{color:var(--tx);border-left-color:var(--ac)}
}
`;

  const PASANG136 = `
@@ body{background:var(--bg);color:var(--tx);padding:28px 16px}
@@ .w{max-width:560px;display:flex;flex-direction:column;align-self:flex-start;margin:0 auto}
@@ .w>*{order:1}
@@ .w>.top{order:0;text-align:left;padding:44px 0 6px}
@@ .top img{width:64px;height:64px;border-radius:16px;border:1px solid var(--ln)}
@@ h1{font-size:clamp(30px,8.6vw,42px);line-height:1.08;letter-spacing:-.04em;margin:18px 0 8px}
@@ p.s{color:var(--mu)}
@@ .c{background:var(--card);border:1px solid var(--ln);border-radius:14px;margin:8px 0;padding:20px}
@@ h2{font-size:17px;letter-spacing:-.015em}
@@ ol{color:var(--mu);font-size:14.5px;margin-bottom:0}
@@ ol b{color:var(--tx)}
@@ .btn{font-family:inherit;border-radius:10px;font-weight:700;font-size:15px}
@@ a.btn{background:var(--tx);color:var(--bg)}
@@ .btn.alt{background:var(--ac);color:#fff;border:1px solid var(--ac);box-shadow:0 3px 0 var(--ac2);margin-bottom:4px}
@@ .btn.alt:active{transform:translateY(2px);box-shadow:none}
@@ .btn.dis{background:var(--sf);color:var(--mu);border:1px dashed var(--ln);box-shadow:none;cursor:default}
@@ .c:has(.btn.dis) ol{display:none}
@@ .w>.c:has(.btn.dis){order:2}
@@ .meta{color:var(--mu)}
@@ a.home{order:3;color:var(--tx);border:1px solid var(--ln);background:var(--card);border-radius:10px;padding:13px 16px;text-decoration:none;font-weight:600;font-size:15px;box-shadow:0 3px 0 var(--ln)}
`;

  const CEK136 = `
@@ body{display:flex;align-items:center;justify-content:center;min-height:100vh;padding:76px 16px 32px;text-align:left;background-color:var(--bg);background-image:radial-gradient(var(--dot) 1px,transparent 1.6px);background-size:22px 22px;color:var(--tx)}
@@ .c136{width:100%;max-width:460px;background:var(--card);border:1px solid var(--ln);border-radius:16px;padding:24px 20px}
@@ .c136 h1{display:flex;align-items:center;gap:10px;max-width:none;margin:0 0 14px;font-size:22px;letter-spacing:-.03em}
@@ .c136 h1::before{content:"";width:10px;height:10px;flex:none;border-radius:50%;background:#ef4444}
@@ .c136.ok h1::before{background:#22c55e}
@@ .c136 p{max-width:none;margin:0;color:var(--mu);font-size:14.5px}
@@ .c136.ok p:has(>b){display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:10px 0;border-top:1px solid var(--ln)}
@@ .c136 p>b{color:var(--tx);text-align:right;min-width:0;font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;font-size:13.5px}
@@ .c136 small{display:block;color:var(--mu);border-top:1px solid var(--ln);padding-top:12px;line-height:1.55}
@@ .c136 a{display:block;text-align:center;margin-top:18px;border:1px solid var(--ln);border-radius:10px;background:var(--card);color:var(--tx);box-shadow:0 3px 0 var(--ln);font-weight:600}
`;

  const JS136 =
    "<scr" +
    "ipt>" +
    `(function(){
if(window.__t136)return;window.__t136=1;
var D=document,R=D.documentElement;
var SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var b=D.createElement("button");b.type="button";b.className="tm136";
function paint(){var d=R.getAttribute("data-tema")==="dark";b.innerHTML=d?SUN:MOON;b.setAttribute("aria-label",d?"Pakai tema terang":"Pakai tema gelap");var m=D.querySelector('meta[name="theme-color"]');if(!m){m=D.createElement("meta");m.name="theme-color";D.head.appendChild(m)}m.setAttribute("content",d?"#09090b":"#ffffff")}
b.addEventListener("click",function(){var n=R.getAttribute("data-tema")==="dark"?"light":"dark";R.setAttribute("data-tema",n);try{localStorage.setItem("anderla_tema",n);localStorage.setItem("anderla:theme",n)}catch(e){}paint()});
var mb=D.getElementById("mb"),nv=D.querySelector(".box .nav");
if(mb){mb.parentNode.insertBefore(b,mb)}else if(nv){nv.appendChild(b)}else{b.className="tm136 fx";D.body.appendChild(b)}
paint();
var h=D.querySelectorAll(".box h2");
if(h.length>2){var n=D.createElement("div");n.className="toc136";var t=D.createElement("b");t.textContent="Di halaman ini";n.appendChild(t);for(var i=0;i<h.length;i++){if(!h[i].id)h[i].id="bag"+(i+1);var a=D.createElement("a");a.href="#"+h[i].id;a.textContent=h[i].textContent;n.appendChild(a)}D.body.appendChild(n)}
})();` +
    "</scr" +
    "ipt>";

  const FONT136 =
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@500;700&display=swap">';
  const gaya136 = (css) =>
    FONT136 + '<style id="s136">' + (DASAR136 + css).split("@@ ").join("html[data-tema] ") + "</style>";

  const HALAMAN136 = {
    "/tentang": TENTANG136,
    "/privasi": LEGAL136,
    "/syarat": LEGAL136,
    "/pasang": PASANG136,
    "/cek": CEK136,
  };

  const SEEN136 = new WeakSet();
  const self136 = async (request, env, url) => {
    if (request.method !== "GET") return null;
    const path =
      url.pathname.length > 1 && url.pathname.endsWith("/") ? url.pathname.slice(0, -1) : url.pathname;
    if (!Object.prototype.hasOwnProperty.call(HALAMAN136, path)) return null;
    if (SEEN136.has(request) || typeof route !== "function") return null;
    SEEN136.add(request);
    let res = null;
    for (const h of HOOKS) {
      if (h === self136) continue;
      const r = await h(request, env, url);
      if (r) {
        res = r;
        break;
      }
    }
    if (!res) res = await route(request, env, url);
    if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0)
      return res;
    let html = await res.text();
    const hd = new Headers(res.headers);
    hd.delete("content-length");
    if (html.indexOf("</head>") >= 0 && html.indexOf('id="s136"') < 0) {
      if (path === "/cek") {
        const ok = html.indexOf("<h1>Sertifikat valid</h1>") >= 0;
        html = html
          .replace("<body>", () => '<body><main class="c136' + (ok ? " ok" : "") + '">')
          .replace("</body>", () => "</main></body>");
      }
      if (path === "/tentang") {
        html = html.replace(
          "Geser untuk melihat lebih banyak.",
          () => '<span class="g136">Geser untuk melihat lebih banyak.</span>',
        );
      }
      html = html.replace("<head>", () => "<head>" + HEAD136);
      html = html.replace("</head>", () => gaya136(HALAMAN136[path]) + "</head>");
      const i = html.lastIndexOf("</body>");
      html = i >= 0 ? html.slice(0, i) + JS136 + html.slice(i) : html + JS136;
    }
    return new Response(html, { status: res.status, headers: hd });
  };
  HOOKS.unshift(self136);
}
