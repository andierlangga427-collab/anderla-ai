// Kerangka desain
// Isi: halaman depan gaya SaaS modern, tombol Terang/Gelap, galaksi berputar di layar obrolan dihilangkan.
if (!globalThis.__x134) {
  globalThis.__x134 = true;

  const HEAD134 =
    "<scr" +
    'ipt>(function(){var t="";try{t=localStorage.getItem("anderla_tema")||""}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-tema",t)})()</scr' +
    "ipt>";

  const CSS134 = `
html[data-tema="light"]{color-scheme:light;--bg:#ffffff;--sf:#fafafa;--card:#ffffff;--ln:#e5e7eb;--tx:#09090b;--mu:#52525b;--gl:#ffffff;--ac:#2563eb;--ac2:#1d4ed8;--acx:#1d4ed8;--acbg:#eff6ff;--p1:#2563eb;--p2:#2563eb;--p3:#1d4ed8;--dot:#d4d4d8;--hdr:rgba(255,255,255,.92)}
html[data-tema="dark"]{color-scheme:dark;--bg:#09090b;--sf:#0e0e10;--card:#121214;--ln:#27272a;--tx:#fafafa;--mu:#a1a1aa;--gl:#121214;--ac:#2563eb;--ac2:#1e40af;--acx:#93c5fd;--acbg:#101c33;--p1:#3b82f6;--p2:#60a5fa;--p3:#93c5fd;--dot:#2a2a30;--hdr:rgba(9,9,11,.9)}
@@ body{background:var(--bg);color:var(--tx);font-family:Geist,Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
@@ #sky,@@ .neb{display:none}
@@ .rv{opacity:1;transform:none;transition:none}
@@ .wrap{max-width:1080px}
@@ section{padding:52px 0}

@@ header{background:var(--hdr);border-bottom:1px solid var(--ln)}
@@ .hb{gap:10px}
@@ .brand{letter-spacing:-.01em;font-size:18px;font-weight:800}
@@ .brand img{box-shadow:0 0 0 1px var(--ln);width:36px;height:36px}
@@ .tm134,@@ .mb{width:42px;height:42px;flex:none;border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--ln);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
@@ .tm134{margin-left:auto}
@@ .tm134 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@@ nav{border-top:1px solid var(--ln)}
@@ nav a.l{border-bottom:1px solid var(--ln);color:var(--tx)}
@@ nav a.in{border-radius:10px;background:var(--ac);color:#fff;box-shadow:0 3px 0 var(--ac2)}
@@ .ib112 a{border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--ln)}

@@ main{display:flex;flex-direction:column}
@@ #beranda{order:1}@@ #demo{order:2}@@ #konsep{order:3}@@ #fitur{order:4}@@ #teman{order:5}@@ #maskot{order:6}@@ #paket{order:7}@@ #komunitas{order:8}@@ #faq{order:9}
@@ .hero2.top{position:relative;text-align:left;padding:44px 0 34px;isolation:isolate}
@@ .hero2.top::before{content:"";position:absolute;inset:0;z-index:-1;background-image:radial-gradient(var(--dot) 1px,transparent 1.6px);background-size:22px 22px;-webkit-mask-image:linear-gradient(200deg,#000 5%,transparent 62%);mask-image:linear-gradient(200deg,#000 5%,transparent 62%)}
@@ .badge{display:inline-flex;align-items:center;gap:8px;letter-spacing:0;font-size:13.5px;font-weight:600;background:var(--card);border:1px solid var(--ln);color:var(--tx);margin-bottom:22px}
@@ .badge::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ac)}
@@ h1{font-size:clamp(54px,17vw,92px);line-height:.98;letter-spacing:-.05em;font-weight:800}
@@ h1 em{background:none;color:var(--tx)}
@@ .sub{margin:20px 0 0;font-size:18px;line-height:1.6;max-width:31em;color:var(--mu)}
@@ .hero2 .cta{justify-content:flex-start;margin-top:26px}
@@ .btn{border-radius:10px;padding:14px 22px;font-weight:700}
@@ .btn.p{background:var(--ac);color:#fff;border:1px solid var(--ac);box-shadow:0 3px 0 var(--ac2)}
@@ .btn.g{background:var(--card);color:var(--tx);border:1px solid var(--ln);box-shadow:0 3px 0 var(--ln)}
@@ .btn:active{transform:translateY(2px);box-shadow:none}

@@ .tag{text-transform:none;letter-spacing:0;font-size:13px;font-weight:600;background:var(--acbg);border:0;color:var(--acx);padding:5px 12px}
@@ h2{letter-spacing:-.035em;font-size:clamp(28px,7.6vw,42px);line-height:1.12}
@@ .lead,@@ .note{color:var(--mu)}

@@ #demo{padding-top:12px}
@@ .dm73 .tabs button{border-radius:8px;border:1px solid var(--ln);background:var(--card);color:var(--tx);box-shadow:0 2px 0 var(--ln)}
@@ .dm73 .tabs button.on{background:var(--tx);color:var(--bg);border-color:var(--tx)}
@@ .dm73 .ch{max-width:640px;min-height:320px;padding:0 16px 8px;border-radius:16px;background:#121214;border:1px solid #27272a;color:#fafafa;box-shadow:0 24px 44px -26px rgba(0,0,0,.55)}
@@ .dm73 .ch::before{content:"Anderla AI";display:block;padding:14px 0 13px 18px;margin-bottom:14px;border-bottom:1px solid #27272a;font-weight:700;font-size:14px;background:radial-gradient(circle at 5px 50%,#22c55e 4px,transparent 4.6px)}
@@ .dm73 .bb{border-radius:12px}
@@ .dm73 .bb.u{background:var(--ac);color:#fff;border-bottom-right-radius:3px}
@@ .dm73 .bb.a{background:#27272a;color:#fafafa;border-bottom-left-radius:3px}
@@ .dm73 .cp{font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace}
@@ .dm73 .nt73{color:var(--mu)}
@@ .dm73 .ac a,@@ .dm73 .ac button{border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);box-shadow:0 3px 0 var(--ln)}
@@ .dm73 .ac a.p{background:var(--ac);color:#fff;border-color:var(--ac);box-shadow:0 3px 0 var(--ac2)}

@@ .chips span{border-radius:8px;border:1px solid var(--ln);background:var(--card);font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;font-weight:500}
@@ .cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@@ .card{min-width:0;background:var(--card);border:1px solid var(--ln);border-radius:14px;box-shadow:none;padding:16px}
@@ .card:first-child{grid-column:1/-1;background:var(--sf);padding:20px}
@@ .card:hover{border-color:var(--ac)}
@@ .card svg{width:40px;height:40px;padding:8px;border:1px solid var(--ln);border-radius:10px;background:var(--bg);stroke:var(--tx);margin-bottom:14px}
@@ .card h3{font-size:16px;line-height:1.3;letter-spacing:-.015em;margin-bottom:6px;overflow-wrap:break-word}
@@ .card p{font-size:13.5px;line-height:1.55;color:var(--mu)}

@@ .ul li{color:var(--tx)}
@@ .ul li:before{width:8px;height:8px;border-radius:2px;background:var(--ac);box-shadow:none}
@@ .shot img{border:1px solid var(--ln);border-radius:18px;box-shadow:0 24px 44px -28px rgba(0,0,0,.5)}
@@ .shot figcaption{color:var(--mu)}
@@ .mk{width:100%;max-width:380px;padding:28px;border-radius:16px;border:1px solid var(--ln);background:var(--sf)}
@@ .mk:before{display:none}
@@ .mk img{animation:none;max-width:210px;margin:0 auto}

@@ .pc{background:var(--card);border:1px solid var(--ln);border-radius:16px;box-shadow:none}
@@ .pc.hot{border:2px solid var(--ac);box-shadow:0 5px 0 var(--ac)}
@@ .bd{letter-spacing:.02em;border-radius:8px;border:1px solid var(--ln);background:var(--sf);color:var(--tx)}
@@ .bd.hot{background:var(--ac);border-color:var(--ac);color:#fff}
@@ .pd,@@ .pr small{color:var(--mu)}
@@ .pr b{font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace;font-size:31px;letter-spacing:-.05em}
@@ .pl svg{stroke:var(--ac)}

@@ .mem figure,@@ .fnd{background:var(--card);border:1px solid var(--ln);border-radius:14px}
@@ .mem figcaption{color:var(--mu);letter-spacing:.04em}
@@ .fnd a{color:var(--acx)}
@@ .fq73 details{background:var(--card);border:1px solid var(--ln);border-radius:12px}
@@ .fq73 summary:after{color:var(--mu)}
@@ .fq73 details p{color:var(--mu)}

@@ #kp111{max-width:1080px;margin:8px auto;padding:0 20px;display:grid;gap:12px}
@@ #kp111 .k{margin:0;border:1px solid var(--ln);background:var(--card);border-radius:14px;padding:20px}
@@ #kp111 h2{font-size:20px;letter-spacing:-.02em}
@@ #kp111 a.b{background:var(--tx);color:var(--bg);border:1px solid var(--tx);border-radius:9px}
@@ #kp111 a.b.o{background:var(--card);color:var(--tx);border:1px solid var(--ln);box-shadow:0 2px 0 var(--ln)}
@@ #kp111 a.b.w{background:#22c55e;border-color:#22c55e;color:#052e16}
@@ #kp111 .rv{border-top:1px solid var(--ln)}
@@ .end{padding:40px 20px}
@@ .end .wrap{max-width:1040px;border:1px solid var(--ln);border-radius:20px;padding:44px 22px;background-color:var(--sf);background-image:radial-gradient(var(--dot) 1px,transparent 1.6px);background-size:22px 22px}

@@ footer{background:var(--sf);border-top:1px solid var(--ln)}
@@ .fg{grid-template-columns:minmax(0,1fr) minmax(0,1.55fr);gap:26px 20px}
@@ .fg>div:first-child{grid-column:1/-1}
@@ footer h4{text-transform:none;letter-spacing:0;font-size:14px;color:var(--mu)}
@@ footer a.f{color:var(--tx);font-size:14.5px;overflow-wrap:anywhere}
@@ footer a.f:hover,@@ nav a.l:hover{color:var(--acx)}
@@ .cp{border-top:1px solid var(--ln);color:var(--mu)}
@@ a:focus-visible,@@ button:focus-visible,@@ summary:focus-visible{outline:2px solid var(--ac);outline-offset:3px}

@media(min-width:760px){
@@ .cards{grid-template-columns:repeat(2,minmax(0,1fr))}
@@ #kp111{grid-template-columns:1fr 1fr}
@@ .fg{grid-template-columns:1.4fr 1fr 1.2fr}
@@ .fg>div:first-child{grid-column:auto}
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
@@ .tm134{order:3;margin:0}
@@ .mb{display:none}
@@ main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
@@ main>section{grid-column:1/-1}
@@ main>#beranda{grid-column:1;grid-row:1;align-self:center}
@@ main>#demo{grid-column:2;grid-row:1;padding:44px 0}
@@ #beranda .wrap{max-width:540px;margin:0 0 0 auto}
@@ #demo .wrap{max-width:540px;margin:0 auto 0 0}
@@ #demo h2{font-size:28px}
@@ main>#konsep{grid-row:2}@@ main>#fitur{grid-row:3}@@ main>#teman{grid-row:4}@@ main>#maskot{grid-row:5}@@ main>#paket{grid-row:6}@@ main>#komunitas{grid-row:7}@@ main>#faq{grid-row:8}
@@ .cards{grid-template-columns:repeat(4,minmax(0,1fr))}
@@ .card:first-child{grid-column:span 2;grid-row:span 2;padding:28px}
@@ .card:first-child h3{font-size:24px}
@@ .card:first-child p{font-size:16px}
@@ .card:nth-child(2),@@ .card:nth-child(3){grid-column:span 2}
}
`
    .split("@@ ")
    .join("html[data-tema] ");

  const STYLE134 =
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@500;700&display=swap"><style id="s134">' +
    CSS134 +
    "</style>";

  const JS134 =
    "<scr" +
    "ipt>" +
    `(function(){
if(window.__t134)return;window.__t134=1;
var D=document,R=D.documentElement,mb=D.getElementById("mb");
if(!mb)return;
var SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var b=D.createElement("button");b.type="button";b.className="tm134";
function paint(){var d=R.getAttribute("data-tema")==="dark";b.innerHTML=d?SUN:MOON;b.setAttribute("aria-label",d?"Pakai tema terang":"Pakai tema gelap");var m=D.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?"#09090b":"#ffffff")}
b.addEventListener("click",function(){var n=R.getAttribute("data-tema")==="dark"?"light":"dark";R.setAttribute("data-tema",n);try{localStorage.setItem("anderla_tema",n)}catch(e){}paint()});
mb.parentNode.insertBefore(b,mb);paint();
})();` +
    "</scr" +
    "ipt>";

  const GAL134 = 'var gal=gals[light?"l":"d"];if(!gal)return;';

  const SEEN134 = new WeakSet();
  const self134 = async (request, env, url) => {
    if (request.method !== "GET" || (url.pathname !== "/" && url.pathname !== "")) return null;
    if (SEEN134.has(request) || typeof route !== "function") return null;
    SEEN134.add(request);
    let res = null;
    for (const h of HOOKS) {
      if (h === self134) continue;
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
    if (url.searchParams.get("app") === "1") {
      // Galaksi berputar di layar obrolan tidak digambar lagi. Bintang dan layar pembuka tidak diubah.
      html = html.split(GAL134).join('var gal=gals[light?"l":"d"];if(!gal||curScreen==="chat")return;');
    } else if (
      html.indexOf('id="beranda"') >= 0 &&
      html.indexOf('id="mb"') >= 0 &&
      html.indexOf('id="s134"') < 0
    ) {
      html = html.replace("ASISTEN AI BERBAHASA INDONESIA", "Asisten AI berbahasa Indonesia");
      html = html.replace("<head>", () => "<head>" + HEAD134);
      html = html.replace("</head>", () => STYLE134 + "</head>");
      const i = html.lastIndexOf("</body>");
      html = i >= 0 ? html.slice(0, i) + JS134 + html.slice(i) : html + JS134;
    }
    return new Response(html, { status: res.status, headers: hd });
  };
  HOOKS.unshift(self134);
}
