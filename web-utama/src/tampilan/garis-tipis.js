// Garis tipis dan layar obrolan
if (!globalThis.__x139) {
  globalThis.__x139 = true;

  // Latar titik-titik (halftone) dari pojok kiri atas, digambar oleh kode.
  const TITIK139 = (() => {
    const S = 14,
      N = 420;
    let c = "";
    for (let j = 0, y = 4; y < N; j++, y += S) {
      for (let x = 4 + (j % 2) * (S / 2); x < N; x += S) {
        const d = Math.sqrt(x * x + y * y) / 400;
        const r = (1 - d) * 4.4;
        if (r >= 0.6) c += "<circle cx='" + x + "' cy='" + y + "' r='" + r.toFixed(1) + "'/>";
      }
    }
    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><g fill='#3b82f6' fill-opacity='.3'>" +
      c +
      "</g></svg>";
    return (
      ':root{--bg139:url("data:image/svg+xml,' +
      encodeURIComponent(svg) +
      '"),radial-gradient(circle at 0 0,rgba(37,99,235,.2),rgba(37,99,235,0) 440px)}'
    );
  })();

  const CSS139 = `
html[data-theme="light"]{--line:rgba(9,9,11,.075)}
html[data-theme="dark"]{--line:rgba(255,255,255,.085)}
@@ #chat,@@ #auth,@@ #drawer,@@ #upg,@@ #bl114,@@ #ngb,@@ #ms83 #v83l,@@ #ms83 #v83c,@@ #ms83 #rw94,@@ #ms83 #sw94{background-image:var(--bg139)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important}
@@ #chat .top,@@ #ngb .ngh,@@ #ms83 :is(#v83l,#v83c,#rw94,#sw94) .hd{background:transparent!important;border-bottom-color:var(--line)!important}
@@ .th135{display:none!important}
@@[data-theme="light"] #prf{background-image:var(--bg139)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important}
@@[data-theme="dark"] #vm.on{background-color:#07080d!important}
@@ #ms83 #lb101{background:var(--card)!important;border:1px solid var(--line)!important;border-radius:10px;margin:8px 12px 0}
@@[data-theme="light"] #ms83 #lb101,@@[data-theme="light"] #ms83 #lb101 *{color:#b45309!important}
@@[data-theme="light"] #hmenu button.red{color:#dc2626}
@@ #ms83 :is(#v83l,#rw94,#sw94) .sr input{background:var(--field)!important}

@@ button:not(#vbtn){box-shadow:none!important}
@@ .ck70,@@ .jm70,@@ #pm83,@@ #auth .card,@@ .capwrap .capsule{box-shadow:0 10px 30px -26px rgba(15,23,42,.3)!important;border-color:var(--line)!important}
@@ #hmenu,@@ #amenu,@@ #pm,@@ #toast,@@ #ms83 .amen,@@ #ms83 .rbar,@@ #ms83 .pk,@@ #ngb .ngmn,@@ #ngb .ngsh,@@ #ms83 #bn94{box-shadow:0 10px 28px -20px rgba(15,23,42,.4)!important;border:1px solid var(--line)!important}
@@ .sug button,@@ .ck70 .em button,@@ .jm70 .em button,@@ #chat .top .ib,@@ .capin #plus,@@ .capin #mic{border-color:var(--line)!important}

@@ #ms83 .cm{border-top:1px solid var(--line)!important}
@@ #ms83 .cm .pill{box-shadow:none!important;border:1px solid var(--line)!important}
@@[data-theme="light"] #ms83 .cm .pill{background:#ffffff!important}
@@[data-theme="dark"] #ms83 .cm .pill{background:#18181b!important}
@@ #ms83 .cm .pill textarea{background:transparent!important;border:0!important}
@@[data-theme="light"] #ms83 .cm .pi{color:#71717a}

@@[data-theme="light"] #ms83 .mcol .mw .bb{background:#ffffff!important;color:#09090b!important;border:1px solid var(--line)!important;box-shadow:none!important;filter:none!important}
@@[data-theme="dark"] #ms83 .mcol .mw .bb{background:#18181b!important;color:#fafafa!important;border:1px solid var(--line)!important;box-shadow:none!important;filter:none!important}
@@ #ms83 .mcol .mw.me .bb{background:var(--xa)!important;color:#ffffff!important;border:0!important}
@@[data-theme="light"] #ms83 .mcol .mw .mt{color:#71717a!important}
@@ #ms83 .mcol .mw.me .mt{color:rgba(255,255,255,.85)!important}
@@ #ms83 .amen button{border-color:var(--line)!important}

@@[data-theme="light"] #ms83 .ep{background:#fafafa!important;border-top:1px solid var(--line)!important}
@@[data-theme="light"] #ms83 :is(.eg,.et) button{color:#09090b}
@@[data-theme="light"] #ms83 .et{border-top:1px solid var(--line)}
@@[data-theme="light"] #ms83 .et button.on{background:rgba(9,9,11,.08)}
@@[data-theme="light"] #ms83 .et .bk svg{stroke:#52525b}

@@[data-theme="light"] #bar113{background:#ffffff!important;color:#09090b!important;border-bottom:1px solid var(--line)!important}
@@[data-theme="light"] #bar113 .x113{background:#f4f4f5!important;color:#09090b!important}
@@ #bar113 :is(.a113,.b113){background:transparent!important;border:1px solid rgba(220,38,38,.35)!important;color:#ef4444!important}

@@[data-theme="light"] #cl83 :is(.bar83,.pk83){background:#ffffff!important;border:1px solid var(--line)!important;box-shadow:0 10px 28px -20px rgba(15,23,42,.4)!important}
@@[data-theme="light"] #cl83 :is(.bar83,.pk83) button{color:#09090b}
@@[data-theme="light"] #cl83 .bar83 button.pl83{background:#f4f4f5}
@@[data-theme="light"] #cl83 .ngb.a{background:#ffffff!important;color:#09090b!important;border:1px solid var(--line)!important}
@@ #cl83 .ngb.u{background:var(--xa)!important;color:#ffffff!important;border:0!important}
@@ #cl83 .ngb.u *{color:inherit!important}
@@[data-theme="light"] #md83 .c83{background:#ffffff;color:#09090b;border-color:var(--line)}
@@[data-theme="light"] #md83 :is(.ln,.it){border-color:var(--line)}
@@[data-theme="light"] #md83 .ln span:first-child,@@[data-theme="light"] #md83 .it small{color:#71717a}
@@[data-theme="light"] #md83 button.cl{color:#09090b;border-color:var(--line)}
@@[data-theme="light"] #ngb :is(.ngmn,.ngsh) button.bad{color:#dc2626!important}
@@[data-theme="light"] #md83 button.rm{color:#dc2626}

html:not(.kb139) #chat #empty.fold:not(.hide){opacity:1!important;transform:none!important;filter:none!important;pointer-events:auto!important}
`
    .split("@@[")
    .join("html[")
    .split("@@ ")
    .join("html[data-theme] ");

  const CSSPUB139 = `
@@ body{background-image:var(--bg139)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important}
@@ :is(a,button){box-shadow:none!important}
@@ .pc.hot{border-width:1px;box-shadow:none}
@@ .shot img{box-shadow:0 16px 36px -30px rgba(15,23,42,.35)}
`
    .split("@@ ")
    .join("html[data-tema] ");

  const JS139 =
    "<scr" +
    "ipt>" +
    `(function(){
if(window.__t139)return;window.__t139=1;
var D=document,R=D.documentElement;

// Sapaan hanya disembunyikan bila keyboard HP benar-benar terbuka.
var vv=window.visualViewport,max=0,lw=0;
function kb(){var h=vv?vv.height:window.innerHeight,w=vv?vv.width:window.innerWidth;if(w!==lw){lw=w;max=0}if(h>max)max=h;R.classList.toggle("kb139",max-h>140)}
kb();if(vv)vv.addEventListener("resize",kb);window.addEventListener("resize",kb);

// Pilihan tema dipindah ke menu titik tiga.
var SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function ganti(){var n=R.getAttribute("data-theme")==="light"?"dark":"light";try{savedTheme=n}catch(x){}try{localStorage.setItem("anderla:theme",n);localStorage.setItem("anderla_tema",n)}catch(x){}if(typeof applyTheme==="function")applyTheme(n);else R.setAttribute("data-theme",n);var s=D.getElementById("seg");if(s)for(var i=0;i<s.children.length;i++)s.children[i].classList.toggle("on",s.children[i].getAttribute("data-t")===n)}
var hm=D.getElementById("hmenu");
function pasang(){if(!hm||!hm.firstChild||hm.querySelector("[data-k=t139]"))return;var d=R.getAttribute("data-theme")!=="light";var b=D.createElement("button");b.type="button";b.setAttribute("data-k","t139");b.innerHTML=(d?SUN:MOON)+"<span></span>";b.querySelector("span").textContent=d?"Mode terang":"Mode gelap";b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();ganti();var s=D.getElementById("hscrim");if(s)s.click()});hm.appendChild(b)}
if(hm&&window.MutationObserver){new MutationObserver(pasang).observe(hm,{childList:true});pasang()}

// Di obrolan Anderla AI: tanda bintang ganda dari AI ditampilkan sebagai huruf tebal.
var M=D.getElementById("ngM");
function tebal(){var list=M.querySelectorAll(".ngb.a");for(var i=0;i<list.length;i++){if(list[i].textContent.indexOf("**")<0)continue;var w=D.createTreeWalker(list[i],4),n,semua=[];while((n=w.nextNode()))if(n.nodeValue.indexOf("**")>=0)semua.push(n);for(var k=0;k<semua.length;k++){var p=semua[k].nodeValue.split("**");if(p.length<3)continue;var f=D.createDocumentFragment();for(var j=0;j<p.length;j++){if(j%2===1&&j<p.length-1){var t=D.createElement("b");t.textContent=p[j];f.appendChild(t)}else f.appendChild(D.createTextNode((j%2===1?"**":"")+p[j]))}semua[k].parentNode.replaceChild(f,semua[k])}}}
if(M&&window.MutationObserver){new MutationObserver(tebal).observe(M,{childList:true,subtree:true,characterData:true});tebal()}
})();` +
    "</scr" +
    "ipt>";

  const HAL139 = ["", "/", "/tentang", "/privasi", "/syarat", "/pasang", "/cek"];
  const SEEN139 = new WeakSet();
  const self139 = async (request, env, url) => {
    if (request.method !== "GET" || HAL139.indexOf(url.pathname) < 0) return null;
    if (SEEN139.has(request) || typeof route !== "function") return null;
    SEEN139.add(request);
    let res = null;
    for (const h of HOOKS) {
      if (h === self139) continue;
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
    if (html.indexOf('id="s139"') < 0) {
      const app = html.indexOf('id="chat"') >= 0;
      // Buang bayangan tebal bergaya tombol timbul, dan buat semua garis kotak jadi samar.
      html = html
        .replace(/box-shadow:0 [2-5]px 0 var\(--(?:ln|line|xa|xa2|ac|ac2)\)/g, "box-shadow:none")
        .replace(/#e5e7eb/g, "rgba(9,9,11,.075)")
        .replace(/#27272a/g, "rgba(255,255,255,.085)");
      const css = '<style id="s139">' + TITIK139 + (app ? CSS139 : CSSPUB139) + "</style>";
      const h = html.indexOf("</head>");
      if (h >= 0) html = html.slice(0, h) + css + html.slice(h);
      else html = css + html;
      if (app) {
        const i = html.lastIndexOf("</body>");
        html = i >= 0 ? html.slice(0, i) + JS139 + html.slice(i) : html + JS139;
      }
    }
    return new Response(html, { status: res.status, headers: hd });
  };
  HOOKS.unshift(self139);
}
