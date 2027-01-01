// Desain aplikasi
if (!globalThis.__x135) {
  globalThis.__x135 = true;

  const CSS135 = `
html[data-theme="light"]{color-scheme:light;--bg:#ffffff;--fg:#09090b;--muted:#52525b;--line:#e5e7eb;--card:#ffffff;--field:#f4f4f5;--bu:#2563eb;--ba:#ffffff;--dr:#ffffff;--capbg:#ffffff;--btnbg:#2563eb;--btnfg:#ffffff;--code:#f4f4f5;--hov:#f4f4f5;--xa:#2563eb;--xa2:#1d4ed8;--sf:#fafafa}
html[data-theme="dark"]{color-scheme:dark;--bg:#09090b;--fg:#fafafa;--muted:#a1a1aa;--line:#27272a;--card:#121214;--field:#18181b;--bu:#2563eb;--ba:#121214;--dr:#0e0e10;--capbg:#121214;--btnbg:#2563eb;--btnfg:#ffffff;--code:#18181b;--hov:#1c1c1f;--xa:#2563eb;--xa2:#1e40af;--sf:#0e0e10}
@@ body,@@ #ms83,@@ #bl114{font-family:Geist,Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
@@ .th135{width:40px;height:40px;flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--fg);box-shadow:0 2px 0 var(--line);padding:0;cursor:pointer}
@@ .th135 svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@@ #auth .th135{position:absolute;top:calc(env(safe-area-inset-top) + 14px);right:14px}

@@ #chat .top{justify-content:flex-start;gap:10px;padding:calc(env(safe-area-inset-top) + 8px) 12px 9px;border-bottom:1px solid var(--line);background:var(--bg)}
@@ #chat .top .ttl{margin-right:auto;letter-spacing:-.01em;font-weight:700}
@@ #chat .top .ib{width:40px!important;height:40px!important;border-radius:10px!important;border:1px solid var(--line)!important;background:var(--card)!important;box-shadow:0 2px 0 var(--line)!important}
@@ #chat .top .hcap{display:flex;gap:8px;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;backdrop-filter:none!important}
@@[data-theme="light"] .top .ttl .mk img,@@[data-theme="light"] #empty img,@@[data-theme="light"] #auth .mini{filter:brightness(0)!important}

@@ #empty h2{font-size:25px;font-weight:700;letter-spacing:-.035em}
@@ .sug button{border-radius:10px;border:1px solid var(--line);background:var(--card);box-shadow:0 2px 0 var(--line);font-weight:500}
@@ .mw .m{border-radius:14px}
@@ .mw.u .m.u{background:var(--xa)!important;color:#fff!important;border:0!important;box-shadow:none!important;border-bottom-right-radius:4px}
@@ .mw.a .m.a{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;box-shadow:none!important;backdrop-filter:none;border-bottom-left-radius:4px}
@@ .mw.a .m.a.load{background:none!important;border:0!important}
@@ .mw.a .m.a.err{border-color:#ef4444!important}
@@ .m code,@@ .m pre{font-family:"Geist Mono",ui-monospace,Menlo,Consolas,monospace}

@@ .capwrap .glow,@@ .capsule>.spin{display:none!important}
@@ .capwrap .capsule{background:var(--line)!important;padding:1px!important;border-radius:16px!important;box-shadow:0 12px 30px -22px rgba(0,0,0,.45)!important}
@@ .capwrap .capsule:focus-within{background:var(--xa)!important}
@@ .capsule .capin{background:var(--capbg)!important;border-radius:15px!important;backdrop-filter:none}
@@ .capin #plus,@@ .capin #mic,@@ .capin .slot .ib{border-radius:10px!important}
@@ .capin #plus,@@ .capin #mic{border:1px solid var(--line)!important;background:var(--card)!important;box-shadow:none!important}
@@ .quota{font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:11px}

@@ #drawer{background:var(--dr);backdrop-filter:none}
@@ #drawer .nav{background:none;border:0;border-radius:0;padding:0}
@@ #drawer .nav .ni{border-radius:10px;border:1px solid transparent;font-weight:500}
@@ #drawer .nav .ni.on{background:var(--hov);border-color:var(--line);font-weight:700}
@@ #drawer .nav .ni .ptag,@@ #drawer .nav .ni em{background:var(--card);border:1px solid var(--line);color:var(--muted);border-radius:6px;font-family:"Geist Mono",ui-monospace,monospace;font-size:10.5px;font-weight:600}
@@ #drawer .nav .ni .bg83:not(:empty){background:var(--xa)!important;color:#fff!important;border-radius:6px}
@@ #drawer .sect{text-transform:none;letter-spacing:0;font-size:13px;color:var(--muted)}
@@ #hmenu,@@ #amenu,@@ #pm,@@ #toast{background:var(--dr)!important;border:1px solid var(--line);border-radius:12px;backdrop-filter:none;color:var(--fg);box-shadow:0 18px 40px -20px rgba(0,0,0,.5)}
@@ .ptag{background:var(--field);color:var(--muted);border:1px solid var(--line);border-radius:6px}

@@ #auth .card{border-radius:16px;background:var(--card);border:1px solid var(--line);box-shadow:0 28px 50px -34px rgba(0,0,0,.55);backdrop-filter:none}
@@ #auth .card h1{font-size:24px;letter-spacing:-.03em;font-weight:700}
@@ #auth .field{border-radius:10px;background:var(--card);border:1px solid var(--line);color:var(--fg)}
@@ #auth .field:focus{border-color:var(--xa);box-shadow:0 0 0 3px rgba(37,99,235,.18)}
@@ #auth .card .btn{border-radius:10px;font-weight:700}
@@ #auth .card .btn.primary{background:var(--xa)!important;color:#fff!important;box-shadow:0 3px 0 var(--xa2)!important;border:0}
@@ #auth .card .btn.ghost{background:var(--card);color:var(--fg);border:1px solid var(--line);box-shadow:0 3px 0 var(--line)}

@@ #upg{background:var(--bg)}
@@ #upg .uh button{border-radius:10px;border:1px solid var(--line);background:var(--card)}
@@ #upg .cur,@@ #upg .box,@@ #upg .amt,@@ #upg .orow{background:var(--card);border-radius:12px}

@@ #pm83{background:var(--card)!important;color:var(--fg);border:1px solid var(--line)!important;border-radius:14px;box-shadow:0 22px 44px -24px rgba(0,0,0,.55)!important}
@@ #pm83 small{color:var(--muted)}
@@ #pm83 .ic{background:var(--xa);color:#fff;border-radius:10px}
@@ #pm83 .bt button{border-radius:10px;border:1px solid var(--line);color:var(--fg)}
@@ #pm83 .bt button.go{background:var(--xa);border-color:var(--xa);color:#fff}

@@ .ck70,@@ .jm70{border-radius:14px!important;border:1px solid var(--line)!important;background:var(--card)!important;box-shadow:0 22px 44px -24px rgba(0,0,0,.5)!important}
@@ .ck70{bottom:calc(env(safe-area-inset-bottom) + 150px)!important}
@@ .ck70 .em button,@@ .jm70 .em button{border-radius:10px}
@@ body:has(#drawer.on) .ck70,@@ body:has(#prf.on) .ck70,@@ body:has(#ms83.on) .ck70,@@ body:has(#upg.on) .ck70,@@ body:has(#bl114) .ck70,@@ body:has(#vm.on) .ck70,@@ body:has(#hmenu.on) .ck70,@@ body:has(#ngb.on) .ck70{display:none!important}

@@ #prf .prc,@@ #prf .lb114{border-radius:14px;border:1px solid var(--line)}
@@[data-theme="dark"] #prf .prc,@@[data-theme="dark"] #prf .lb114{background:rgba(18,18,20,.8)}
@@ #prf .prbt{border-radius:10px;background:var(--xa);color:#fff;box-shadow:0 3px 0 var(--xa2);border:0}
@@ #prf .prbt.ghost{background:var(--card);color:var(--fg);border:1px solid var(--line);box-shadow:0 3px 0 var(--line)}
@@ #prf .prk{border-radius:8px}
@@ #prf .prg b,@@ #prf .prp b{font-family:"Geist Mono",ui-monospace,Menlo,monospace;letter-spacing:-.03em}
@@ #prf .lb114 .tr{background:var(--xa);color:#fff;border-radius:10px}
@@ #prf .lb114 .ch button{border-radius:8px;border:1px solid var(--line)}
@@ #prf .lb114 .ch button.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
@@ #prf .lb114 .ct{background:var(--xa);color:#fff;border-radius:10px}
@@ #prf .lb114 .mr{border-radius:10px;border-color:var(--line)}
@@ #prf .lb114 .you{background:rgba(37,99,235,.12);border-color:rgba(37,99,235,.45);border-radius:10px}
@@ #prf .lb114 .rw.me{outline-color:var(--xa)}
@@ #prf .lb114 .rw b,@@ #prf .lb114 .pc.me .nm{color:var(--xa)}
@@ #prf .prnav{background:var(--dr);border-top:1px solid var(--line)}

@@[data-theme="light"] #prf{background:#ffffff!important;color:#09090b}
@@[data-theme="light"] #prf #prC{display:none}
@@[data-theme="light"] #prf .prc,@@[data-theme="light"] #prf .lb114{background:#ffffff;backdrop-filter:none}
@@[data-theme="light"] #prf .ph66,@@[data-theme="light"] #prf .prn b,@@[data-theme="light"] #prf h3{color:#09090b}
@@[data-theme="light"] #prf .prn small,@@[data-theme="light"] #prf .prp span,@@[data-theme="light"] #prf .prg small,@@[data-theme="light"] #prf .prc h3,@@[data-theme="light"] #prf .lb114 p,@@[data-theme="light"] #prf .lb114 .pc .sc,@@[data-theme="light"] #prf small{color:#52525b}
@@[data-theme="light"] #prf .prp svg,@@[data-theme="light"] #prf .prg svg{stroke:#09090b}
@@[data-theme="light"] #prf .pra{border-color:#e5e7eb;box-shadow:none;background-color:#09090b;color:#fff}
@@[data-theme="light"] #prf .prg,@@[data-theme="light"] #prf .prg>div+div{border-color:#e5e7eb}
@@[data-theme="light"] #prf .prbar{background:#e5e7eb}
@@[data-theme="light"] #prf .prbar i{background:#2563eb}
@@[data-theme="light"] #prf .lb114 .ch button:not(.on),@@[data-theme="light"] #prf .lb114 .mr{color:#09090b}
@@[data-theme="light"] #prf .lb114 .wk,@@[data-theme="light"] #prf .lb114 .rw{background:#f4f4f5;color:#09090b}
@@[data-theme="light"] #prf .prnav button{color:#71717a}
@@[data-theme="light"] #prf .prnav button.on{color:#09090b}
@@[data-theme="light"] #prf .prnav button.on:after{background:#09090b}
@@[data-theme="light"] #prf .prsg{border-color:#e5e7eb}
@@[data-theme="light"] #prf .prsg button{color:#52525b}
@@[data-theme="light"] #prf .prsg button.on{background:#09090b;color:#fff}
@@[data-theme="light"] #prf .prsw{border-color:#d4d4d8;background:#e4e4e7}
@@[data-theme="light"] #prf .prsw[aria-checked="true"]{background:#2563eb}
@@[data-theme="light"] #prf .prsw i{background:#fff}

@@ #ms83 .sr input,@@ #ms83 .fi,@@ #ms83 .btn{border-radius:10px}
@@ #ms83 .tabs button{border-radius:8px}
@@ #ms83 .row.ai{border-radius:12px;background:var(--card);border:1px solid var(--line)}
@@ #ms83 .btn.pri,@@ #ms83 .cm .snd{background:var(--xa);color:#fff;border-color:var(--xa)}
@@ #ms83 .bdg{background:var(--xa);color:#fff}
@@ #ms83 #v83c .me .bb{background:var(--xa);border:0;box-shadow:none;color:#fff;border-radius:14px;border-bottom-right-radius:4px}
@@ #ms83 #v83c .th2 .bb{background:var(--card);border:1px solid var(--line);box-shadow:none;border-radius:14px;border-bottom-left-radius:4px}
@@ #ms83 #bn94{border-radius:16px;border:1px solid var(--line);background:var(--dr);box-shadow:0 18px 36px -20px rgba(0,0,0,.55)}
@@ #ms83 #bn94 button{border-radius:12px}
@@ #ms83 #bn94 button.on{background:var(--hov);border-color:var(--line);color:var(--fg);box-shadow:none}
@@[data-theme="dark"] #ms83{background:#09090b}
@@[data-theme="light"] #ms83{background:#ffffff;color:#09090b}
@@[data-theme="light"] #ms83 #v83p{background:#09090b;color:#f4f5f8}
@@[data-theme="light"] #ms83 :is(#v83l,#v83c,#rw94,#sw94) .hd{background:#ffffff;border-color:#e5e7eb;color:#09090b}
@@[data-theme="light"] #ms83 :is(#v83l,#v83c,#rw94,#sw94) .ib{background:#f4f4f5;color:#09090b}
@@[data-theme="light"] #ms83 :is(#v83l,#v83c,#rw94,#sw94) :is(.sr input,.cm textarea,.fi){background:#f4f4f5;border-color:#e5e7eb;color:#09090b}
@@[data-theme="light"] #ms83 :is(#v83l,#rw94,#sw94) .tabs button:not(.on){color:#52525b;border-color:#e5e7eb;background:#fff}
@@[data-theme="light"] #ms83 :is(#v83l,#rw94,#sw94) .tabs button.on{background:#09090b;color:#fff;border-color:#09090b}
@@[data-theme="light"] #ms83 :is(#v83l,#rw94,#sw94) .row.ai{background:#fafafa}
@@[data-theme="light"] #ms83 :is(#v83l,#v83c,#rw94,#sw94) :is(.mid small,.meta,.empty,.sec,.intro,.mt,.lb,.tg small){color:#71717a}
@@[data-theme="light"] #ms83 :is(#v83l,#v83c,#rw94,#sw94) :is(.mid b,.tg,.more,.chip:not(.ok)){color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #ms83 #v83c .day{background:#f4f4f5;color:#52525b}
@@[data-theme="light"] #ms83 #v83c .me .mt{color:rgba(255,255,255,.8)}
@@[data-theme="light"] #ms83 #v83c .th2 .bb{background:#f4f4f5;color:#09090b}
@@[data-theme="light"] #ms83 #v83c .rq{background:rgba(127,127,127,.16);color:inherit;border-left-color:#2563eb}
@@[data-theme="light"] #ms83 #v83c :is(.cm,.rp){background:#ffffff;border-color:#e5e7eb;color:#09090b}
@@[data-theme="light"] #ms83 #v83c .rp span{color:#52525b}
@@[data-theme="light"] #ms83 :is(.sheet>div,.amen,.rbar){background:#ffffff;border-color:#e5e7eb;color:#09090b}
@@[data-theme="light"] #ms83 :is(.amen button,.rbar button){color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #ms83 .amen button.red,@@[data-theme="light"] #ms83 .sheet .btn.red{color:#dc2626}
@@[data-theme="light"] #ms83 .sheet :is(.un,p,.lb){color:#52525b}
@@[data-theme="light"] #ms83 .sheet .btn:not(.pri):not(.red){color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #ms83 .sheet .fi{background:#f4f4f5;border-color:#e5e7eb;color:#09090b}
@@[data-theme="light"] #ms83 #bn94 button:not(.on){color:#71717a}

@@ #bl114{--ac:#3b82f6!important;--ac2:#60a5fa!important;--bg:#09090b!important}
@@ #bl114 .bg{display:none}
@@ #bl114 .ib,@@ #bl114 .cr,@@ #bl114 .tp,@@ #bl114 .row{background:var(--card);border:1px solid var(--line);border-radius:12px}
@@ #bl114 .cd{border-radius:10px;border-color:var(--line);background:var(--card)}
@@ #bl114 .cd b{font-family:"Geist Mono",ui-monospace,monospace}
@@ #bl114 .hero{background:var(--sf);border-color:var(--line)}
@@ #bl114 .big{font-family:"Geist Mono",ui-monospace,monospace;letter-spacing:-.04em}
@@ #bl114 .bar i{background:var(--xa)}
@@ #bl114 .tb{background:var(--dr);border-top:1px solid var(--line)}
@@ #bl114 .tb button{border-radius:10px}
@@ #bl114 .tp .nm{border-radius:10px;background:var(--field);color:var(--fg)}
@@ #bl114 .btn{border-radius:10px;background:var(--xa);color:#fff;box-shadow:0 3px 0 var(--xa2)}
@@ #bl114 .btn.g{background:var(--card);color:var(--fg);border:1px solid var(--line);box-shadow:0 3px 0 var(--line)}
@@ #bl114 .btn.r{background:#dc2626;box-shadow:0 3px 0 #991b1b}
@@ #bl114 .q .n,@@ #bl114 .chip.on{color:#fff}
@@[data-theme="light"] #bl114{--ac:#1d4ed8!important;--ac2:#2563eb!important;--bg:#ffffff!important;color:#09090b}
@@[data-theme="light"] #bl114 .ib,@@[data-theme="light"] #bl114 .tp,@@[data-theme="light"] #bl114 .row{color:#09090b}
@@[data-theme="light"] #bl114 :is(.cr p,.tp span,label,.s1,.s3,.s4,.s6,.s7,.s8,.pod span){color:#52525b}
@@[data-theme="light"] #bl114 :is(.s2,.cr h3){color:#09090b}
@@[data-theme="light"] #bl114 .bar{background:#e5e7eb}
@@[data-theme="light"] #bl114 :is(input,select,textarea){background:#fff;color:#09090b;border-color:#d4d4d8}
@@[data-theme="light"] #bl114 .tb button:not(.on){color:#71717a}
@@[data-theme="light"] #bl114 .tb button.on{background:#eff6ff;color:#1d4ed8}
@@[data-theme="light"] #bl114 .chip:not(.on){background:#fff;border-color:#e5e7eb;color:#09090b}
@@[data-theme="light"] #bl114 .pod div{background:#fafafa;border-color:#e5e7eb}
@@[data-theme="light"] #bl114 .ok{color:#15803d}
@@[data-theme="light"] #bl114 .no{color:#dc2626}
@@[data-theme="light"] #sh114 .bx{background:#fff;color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #sh114 :is(.x,.pg,.it,.jq){background:#f4f4f5;color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #sh114 :is(.tbs button:not(.on),.lv button:not(.on)){color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #sh114 :is(.tbs button.on,.lv button.on){background:#09090b;color:#fff}
@@[data-theme="light"] #sh114 .s2{color:#09090b}
@@[data-theme="light"] #md114>div{background:#fff;color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #md114 p{color:#52525b}
@@ #drawer{background:var(--dr)!important}
@@ body:has(#pm.on) .ck70,@@ body:has(#amenu.on) .ck70{display:none!important}
@@[data-theme="light"] #ms83 .vf circle{fill:#2563eb}
@@[data-theme="light"] #ms83 .vf path{stroke:#fff}
@@ #upg .pcard{background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:none}
@@ #upg .pcard.hot{border:2px solid var(--xa);box-shadow:0 5px 0 var(--xa)}
@@ #upg .pcard .pr{font-family:"Geist Mono",ui-monospace,Menlo,monospace;letter-spacing:-.04em}
@@ #upg .pcard .tag{background:var(--xa);color:#fff;border-radius:8px}
@@ .ubtn{background:var(--xa);color:#fff;border-radius:10px;box-shadow:0 3px 0 var(--xa2)}
@@ .ubtn.ghost{background:var(--card);color:inherit;border:1px solid var(--line);box-shadow:0 3px 0 var(--line)}
@@ #upg .lnk{color:var(--xa)}
@@[data-theme="dark"] #upg .lnk{color:#93c5fd}
@@ #ngb .ngh{background:var(--dr);border-bottom:1px solid var(--line)}
@@ #ngb .ngm .ngb{border-radius:14px;box-shadow:none;padding:11px 14px 8px}
@@ #ngb .ngm .ngb.a{background:var(--card);border:1px solid var(--line);border-bottom-left-radius:4px}
@@ #ngb .ngm .ngb.u{background:var(--xa);color:#fff;border:0;border-bottom-right-radius:4px}
@@ #ngb .ngf{border-radius:14px;background:var(--card);border:1px solid var(--line)}
@@ #ngb .ngc>button{background:var(--xa);color:#fff;border-radius:12px;border:0}
@@[data-theme="dark"] #ngb{background:#09090b}
@@[data-theme="light"] #ngb{background:#ffffff;color:#09090b}
@@[data-theme="light"] #ngb canvas{display:none}
@@[data-theme="light"] #ngb :is(.ngh button,.ngf button:not(.rec),.ngf textarea){color:#09090b}
@@[data-theme="light"] #ngb .ngh :is(small,.ngs){color:#52525b}
@@[data-theme="light"] #ngb .ngd{background:#f4f4f5;border-color:#e5e7eb;color:#52525b}
@@[data-theme="light"] #ngb .ngb.a{color:#09090b;background:#fafafa}
@@[data-theme="light"] #ngb .ngmn,@@[data-theme="light"] #ngb .ngsh{background:#ffffff;border-color:#e5e7eb}
@@[data-theme="light"] #ngb :is(.ngmn button,.ngsh button):not(.bad){color:#09090b;border-color:#e5e7eb}
@@[data-theme="light"] #ngb .rxc83{background:#ffffff;border-color:#e5e7eb}
@@[data-theme="light"] #ms83:has(#v83p.on){background:#09090b}
@@[data-theme="light"] #ms83:has(#v83p.on) #bn94{background:#0e0e10;border-color:#27272a}
@@[data-theme="light"] #ms83:has(#v83p.on) #bn94 button{color:#a1a1aa}
@@[data-theme="light"] #ms83:has(#v83p.on) #bn94 button.on{background:#1c1c1f;color:#fafafa;border-color:#27272a}
@@[data-theme="light"] #prf #prOut{color:#dc2626;border-color:#fecaca}
@media(min-width:900px){
@@ #upg .ub{padding-left:calc((100% - 720px)/2);padding-right:calc((100% - 720px)/2)}
@@ #prf>:not(canvas):not(.prnav):not(nav){width:100%;max-width:760px;margin-left:auto;margin-right:auto}
}
`
    .split("@@[")
    .join("html[")
    .split("@@ ")
    .join("html[data-theme] ");

  const JS135 =
    "<scr" +
    "ipt>" +
    `(function(){
if(window.__t135)return;window.__t135=1;
var D=document,R=D.documentElement;
var SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var list=[];
function paint(){var d=R.getAttribute("data-theme")!=="light";for(var i=0;i<list.length;i++){list[i].innerHTML=d?SUN:MOON;list[i].setAttribute("aria-label",d?"Pakai tema terang":"Pakai tema gelap")}}
function ganti(e){e.preventDefault();var n=R.getAttribute("data-theme")==="light"?"dark":"light";try{savedTheme=n}catch(x){}try{localStorage.setItem("anderla:theme",n);localStorage.setItem("anderla_tema",n)}catch(x){}if(typeof applyTheme==="function")applyTheme(n);else R.setAttribute("data-theme",n);var s=D.getElementById("seg");if(s)for(var i=0;i<s.children.length;i++)s.children[i].classList.toggle("on",s.children[i].getAttribute("data-t")===n);paint()}
function mk(){var b=D.createElement("button");b.type="button";b.className="th135";b.addEventListener("click",ganti);list.push(b);return b}
var nb=D.getElementById("newBtn");if(nb)nb.parentNode.insertBefore(mk(),nb);
var au=D.getElementById("auth");if(au)au.appendChild(mk());
paint();
if(window.MutationObserver)new MutationObserver(paint).observe(R,{attributes:true,attributeFilter:["data-theme"]});
})();` +
    "</scr" +
    "ipt>";

  const FONT135 =
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@500;700&display=swap">';

  // Perubahan kecil pada kode tampilan aplikasi: warna latar, tema layar masuk, dan pilihan tema disamakan dengan halaman depan.
  const GANTI135 = [
    ['applyTheme(name==="chat"?savedTheme:"dark")', 'applyTheme(name==="splash"?"dark":savedTheme)'],
    [
      'savedTheme=localStorage.getItem("anderla:theme")||"dark"',
      'savedTheme=localStorage.getItem("anderla_tema")||localStorage.getItem("anderla:theme")||(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark")',
    ],
    [
      'localStorage.setItem("anderla:theme",t)',
      'localStorage.setItem("anderla:theme",t);localStorage.setItem("anderla_tema",t)',
    ],
    [
      'localStorage.setItem("anderla:theme",th)',
      'localStorage.setItem("anderla:theme",th);localStorage.setItem("anderla_tema",th)',
    ],
    [
      'lg.addColorStop(0,"#f3f5fc");lg.addColorStop(1,"#dde3f4")',
      'lg.addColorStop(0,"#ffffff");lg.addColorStop(1,"#fafafa")',
    ],
    ['else s.fillStyle="#02030a";', 'else s.fillStyle="#09090b";'],
    ["function neb(x,y,r,c){", 'function neb(x,y,r,c){if(theme==="light"||curScreen==="chat")return;'],
    [
      "for(var i=0;i<stars.length;i++){\nvar o=stars[i],tw=",
      "for(var i=0;i<(light?0:stars.length);i++){\nvar o=stars[i],tw=",
    ],
    ['t==="light"?"#eef1f8":"#02030a"', 't==="light"?"#ffffff":"#09090b"'],
    ['if(!gal||curScreen==="chat")return;', 'if(!gal||light||curScreen==="chat")return;'],
  ];

  const SEEN135 = new WeakSet();
  const self135 = async (request, env, url) => {
    if (
      request.method !== "GET" ||
      (url.pathname !== "/" && url.pathname !== "") ||
      url.searchParams.get("app") !== "1"
    )
      return null;
    if (SEEN135.has(request) || typeof route !== "function") return null;
    SEEN135.add(request);
    let res = null;
    for (const h of HOOKS) {
      if (h === self135) continue;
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
    if (html.indexOf('id="chat"') >= 0 && html.indexOf('id="s135"') < 0) {
      for (const [a, b] of GANTI135) html = html.split(a).join(b);
      const h = html.indexOf("</head>");
      if (h >= 0)
        html = html.slice(0, h) + FONT135 + '<style id="s135">' + CSS135 + "</style>" + html.slice(h);
      const i = html.lastIndexOf("</body>");
      html = i >= 0 ? html.slice(0, i) + JS135 + html.slice(i) : html + JS135;
    }
    return new Response(html, { status: res.status, headers: hd });
  };
  HOOKS.unshift(self135);
}
