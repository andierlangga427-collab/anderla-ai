// Beranda produk dan halaman Tentang
// "/" = beranda produk Anderla AI. "/tentang" = profil pendiri + portofolio. Aplikasi tetap di "/?app=1".
const PFG_IMG = Object.assign(
  {},
  typeof PFN_IMG_1 === "undefined" ? {} : PFN_IMG_1,
  typeof PFN_IMG_2 === "undefined" ? {} : PFN_IMG_2,
  typeof PFN_IMG_3 === "undefined" ? {} : PFN_IMG_3,
  typeof PFN_IMG_4 === "undefined" ? {} : PFN_IMG_4,
);
const PFG_BYTES = {};
function pfgBytes(name) {
  if (PFG_BYTES[name]) return PFG_BYTES[name];
  const b64 = PFG_IMG[name];
  if (!b64) return null;
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  PFG_BYTES[name] = u;
  return u;
}

const PFG_CSS =
  ":root{--bg:#05030d;--p1:#8b5cf6;--p2:#a78bfa;--p3:#c4b5fd;--tx:#f5f3ff;--mu:#b9b4d4;--ln:rgba(196,181,253,.22);--gl:rgba(20,12,40,.62)}\n" +
  "*{box-sizing:border-box;margin:0;padding:0}\n" +
  "html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}\n" +
  'body{background:var(--bg);color:var(--tx);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.6;overflow-x:hidden;opacity:0;transition:opacity .5s ease}\n' +
  "body.rdy{opacity:1}\n" +
  "noscript~*{opacity:1}\n" +
  "a{color:inherit;text-decoration:none}\n" +
  "#sky{position:fixed;inset:0;z-index:-2;width:100%;height:100%}\n" +
  ".neb{position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(60vmax 45vmax at 85% 8%,rgba(139,92,246,.28),transparent 60%),radial-gradient(55vmax 40vmax at 8% 55%,rgba(91,52,190,.22),transparent 62%),radial-gradient(50vmax 40vmax at 90% 95%,rgba(167,139,250,.14),transparent 60%)}\n" +
  ".wrap{max-width:1040px;margin:0 auto;padding:0 20px}\n" +
  "header{position:sticky;top:0;z-index:50;background:rgba(5,3,13,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--ln)}\n" +
  ".hb{display:flex;align-items:center;justify-content:space-between;height:64px}\n" +
  ".brand{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:.16em;font-size:15px}\n" +
  ".brand img{width:38px;height:38px;border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.35),0 0 16px rgba(167,139,250,.55)}\n" +
  ".mb{width:46px;height:46px;border-radius:50%;border:1px solid var(--ln);background:rgba(255,255,255,.05);color:var(--tx);display:flex;align-items:center;justify-content:center;cursor:pointer}\n" +
  ".mb svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}\n" +
  ".mb .x{display:none}\n" +
  ".mo .mb .x{display:block}.mo .mb .b{display:none}\n" +
  "nav{display:none;border-top:1px solid var(--ln);padding:8px 20px 22px;max-width:1040px;margin:0 auto}\n" +
  ".mo nav{display:block;animation:dn .25s ease both}\n" +
  "@keyframes dn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}\n" +
  "nav a.l{display:block;padding:15px 4px;font-size:17px;font-weight:600;border-bottom:1px solid rgba(196,181,253,.12)}\n" +
  "nav a.in{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:16px;padding:15px;border-radius:999px;background:linear-gradient(135deg,#fff,#d9ccff);color:#140a2e;font-weight:800}\n" +
  "nav a.in svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}\n" +
  "section{padding:64px 0}\n" +
  ".hero{padding:44px 0 56px;text-align:center}\n" +
  ".ph{position:relative;width:198px;height:198px;margin:0 auto 26px}\n" +
  '.ph:before{content:"";position:absolute;inset:-6px;border-radius:50%;background:conic-gradient(from 0deg,#8b5cf6,#fff,#6d28d9,#c4b5fd,#8b5cf6);animation:sp 9s linear infinite;filter:blur(.3px)}\n' +
  '.ph:after{content:"";position:absolute;inset:-26px;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,.45),transparent 68%);z-index:-1}\n' +
  ".ph img{position:relative;width:100%;height:100%;border-radius:50%;object-fit:cover;border:4px solid var(--bg);display:block}\n" +
  "@keyframes sp{to{transform:rotate(360deg)}}\n" +
  ".badge{display:inline-block;padding:7px 16px;border-radius:999px;border:1px solid var(--ln);background:var(--gl);font-size:12px;font-weight:700;letter-spacing:.2em;color:var(--p3);margin-bottom:16px}\n" +
  "h1{font-size:clamp(34px,10vw,56px);line-height:1.08;font-weight:800;letter-spacing:-.01em}\n" +
  "h1 em{font-style:normal;background:linear-gradient(90deg,#fff,#c4b5fd 55%,#8b5cf6);-webkit-background-clip:text;background-clip:text;color:transparent}\n" +
  ".role{margin-top:10px;font-size:18px;color:var(--p3);font-weight:600}\n" +
  ".info{list-style:none;margin:26px auto 0;max-width:460px;text-align:left;display:flex;flex-direction:column;gap:10px}\n" +
  ".info li{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border-radius:16px;border:1px solid var(--ln);background:var(--gl)}\n" +
  ".info svg{flex:none;width:22px;height:22px;margin-top:2px;stroke:var(--p2);fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}\n" +
  ".info small{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--mu)}\n" +
  ".info span{font-size:15.5px;font-weight:600;word-break:break-word}\n" +
  ".cta{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:28px}\n" +
  ".btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:15px 26px;border-radius:999px;font-weight:800;font-size:16px;border:1px solid var(--ln);cursor:pointer}\n" +
  ".btn.p{background:linear-gradient(135deg,#fff,#d9ccff);color:#140a2e;border-color:transparent;box-shadow:0 10px 34px rgba(139,92,246,.4)}\n" +
  ".btn.g{background:rgba(255,255,255,.05);color:var(--tx)}\n" +
  ".btn svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}\n" +
  ".tag{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid rgba(167,139,250,.5);background:rgba(139,92,246,.12);color:var(--p3);font-size:12px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;margin-bottom:14px}\n" +
  "h2{font-size:clamp(27px,7.4vw,40px);line-height:1.15;font-weight:800;margin-bottom:14px}\n" +
  ".lead{color:var(--mu);font-size:17px;max-width:640px}\n" +
  ".cards{display:grid;gap:16px;margin-top:30px}\n" +
  ".card{padding:24px;border-radius:22px;border:1px solid var(--ln);background:var(--gl);box-shadow:0 14px 40px rgba(0,0,0,.35)}\n" +
  ".card svg{width:34px;height:34px;stroke:var(--p2);fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;margin-bottom:14px}\n" +
  ".card h3{font-size:20px;margin-bottom:8px}\n" +
  ".card p{color:var(--mu);font-size:15.5px}\n" +
  ".chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}\n" +
  ".chips span{padding:9px 16px;border-radius:999px;border:1px solid var(--ln);background:rgba(255,255,255,.05);font-size:14px;font-weight:600}\n" +
  ".gal{margin-top:30px;display:flex;gap:16px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:6px 20px 22px;margin-left:-20px;margin-right:-20px;scrollbar-width:none}\n" +
  ".gal::-webkit-scrollbar{display:none}\n" +
  ".it{flex:none;width:min(78vw,320px);border-radius:22px;overflow:hidden;border:1px solid var(--ln);background:var(--gl);box-shadow:0 14px 40px rgba(0,0,0,.4)}\n" +
  ".it .im{height:230px;background:#120a26 center/cover no-repeat}\n" +
  ".it p{padding:16px 18px;font-weight:700;font-size:15.5px}\n" +
  ".it p small{display:block;font-weight:500;color:var(--mu);margin-top:2px;font-size:13px}\n" +
  ".proj{margin-top:30px;padding:26px;border-radius:24px;border:1px solid rgba(167,139,250,.45);background:linear-gradient(150deg,rgba(139,92,246,.2),rgba(20,12,40,.7))}\n" +
  ".proj h3{font-size:22px;margin-bottom:8px}\n" +
  ".proj p{color:var(--mu)}\n" +
  ".end{text-align:center;padding:70px 0}\n" +
  "footer{border-top:1px solid var(--ln);background:rgba(3,2,9,.8);padding:46px 0 36px}\n" +
  ".fg{display:grid;gap:28px}\n" +
  "footer h4{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--mu);margin-bottom:12px}\n" +
  "footer a.f{display:block;padding:7px 0;color:#e6e1fa}\n" +
  "footer p{color:var(--mu);font-size:15px}\n" +
  ".cp{margin-top:30px;padding-top:20px;border-top:1px solid var(--ln);color:var(--mu);font-size:13.5px}\n" +
  ".rv{opacity:0;transform:translateY(22px);transition:opacity .7s ease,transform .7s ease}\n" +
  ".rv.on{opacity:1;transform:none}\n" +
  "@media(min-width:760px){.cards{grid-template-columns:repeat(2,1fr)}.fg{grid-template-columns:1.4fr 1fr 1fr}.hero{padding:70px 0 80px}.ph{width:230px;height:230px}.it{width:340px}}\n" +
  "@media(prefers-reduced-motion:reduce){.ph:before{animation:none}.rv{opacity:1;transform:none;transition:none}html{scroll-behavior:auto}}\n" +
  ".hero2{padding:36px 0 56px;text-align:center}\n" +
  ".lg{position:relative;width:min(70vw,290px);margin:0 auto 22px}\n" +
  '.lg:before{content:"";position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,.5),transparent 66%);z-index:-1;animation:pl 5s ease-in-out infinite}\n' +
  ".lg img{display:block;width:100%;height:auto;border-radius:50%;animation:fl 6s ease-in-out infinite}\n" +
  "@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}\n" +
  "@keyframes pl{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}\n" +
  ".sub{margin:16px auto 0;max-width:600px;color:var(--mu);font-size:17px}\n" +
  ".two{display:grid;gap:30px;align-items:center}\n" +
  ".mk{position:relative;width:min(62vw,260px);margin:0 auto}\n" +
  '.mk:before{content:"";position:absolute;inset:-12%;border-radius:50%;background:radial-gradient(circle,rgba(96,140,255,.38),transparent 66%);z-index:-1}\n' +
  ".mk img{display:block;width:100%;height:auto;animation:fl 5s ease-in-out infinite}\n" +
  ".ul{list-style:none;margin-top:20px;display:flex;flex-direction:column;gap:10px}\n" +
  ".ul li{display:flex;gap:12px;align-items:flex-start;color:#e6e1fa;font-size:16px}\n" +
  '.ul li:before{content:"";flex:none;width:9px;height:9px;margin-top:9px;border-radius:50%;background:var(--p2);box-shadow:0 0 10px var(--p2)}\n' +
  ".mem{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:28px}\n" +
  ".mem figure{border-radius:20px;overflow:hidden;border:1px solid var(--ln);background:var(--gl)}\n" +
  ".mem img{display:block;width:100%;height:auto}\n" +
  ".mem figcaption{padding:10px 12px;text-align:center;font-size:13.5px;font-weight:700;color:var(--p3);letter-spacing:.1em}\n" +
  ".fnd{display:flex;gap:18px;align-items:center;padding:20px;border-radius:24px;border:1px solid rgba(167,139,250,.45);background:linear-gradient(150deg,rgba(139,92,246,.2),rgba(20,12,40,.7));margin-top:26px}\n" +
  ".fnd img{flex:none;width:96px;height:96px;border-radius:18px;object-fit:cover}\n" +
  ".fnd h3{font-size:19px}.fnd p{color:var(--mu);font-size:14.5px;margin:4px 0 10px}\n" +
  ".fnd a{font-weight:800;color:var(--p3)}\n" +
  ".fa{position:relative;width:min(72vw,300px);margin:0 auto 26px}\n" +
  '.fa:before{content:"";position:absolute;inset:-12%;border-radius:40px;background:radial-gradient(circle,rgba(139,92,246,.45),transparent 68%);z-index:-1}\n' +
  ".fa img{display:block;width:100%;height:auto;border-radius:28px;border:1px solid rgba(196,181,253,.4)}\n" +
  "nav a.l.cur{color:var(--p3)}\n" +
  "@media(min-width:760px){.two{grid-template-columns:1fr 1fr;gap:50px}.mem{max-width:520px}}\n" +
  "@media(prefers-reduced-motion:reduce){.lg img,.mk img,.lg:before{animation:none}}\n" +
  ".hero2.top{padding:54px 0 56px}\n" +
  ".note{margin-top:20px;font-size:13.5px;color:var(--mu);max-width:640px}\n" +
  ".plans{display:grid;gap:18px;margin-top:30px}\n" +
  ".pc{position:relative;padding:26px 22px;border-radius:26px;border:1px solid var(--ln);background:linear-gradient(160deg,rgba(40,24,80,.55),rgba(12,8,28,.85));box-shadow:0 14px 40px rgba(0,0,0,.4)}\n" +
  ".pc.hot{border-color:rgba(196,181,253,.8);box-shadow:0 0 0 1px rgba(167,139,250,.35),0 18px 50px rgba(139,92,246,.35)}\n" +
  ".bd{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid var(--ln);background:rgba(255,255,255,.06);font-size:12px;font-weight:800;letter-spacing:.14em;margin-bottom:14px}\n" +
  ".bd.hot{background:linear-gradient(135deg,#8b5cf6,#c4b5fd);color:#140a2e;border-color:transparent}\n" +
  ".bd.pre{color:#fde68a;border-color:rgba(253,230,138,.5)}\n" +
  ".pc h3{font-size:24px}.pd{color:var(--mu);font-size:15px;margin-top:4px}\n" +
  ".pr{margin:18px 0;display:flex;align-items:baseline;gap:6px}\n" +
  ".pr b{font-size:36px;font-weight:800;letter-spacing:-.01em}.pr small{color:var(--mu);font-size:14px}\n" +
  ".pl{list-style:none;display:flex;flex-direction:column;gap:11px;margin-bottom:24px}\n" +
  ".pl li{display:flex;gap:11px;align-items:center;font-size:15.5px}\n" +
  ".pl svg{flex:none;width:20px;height:20px;stroke:var(--p2);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n" +
  ".pc .btn{width:100%}\n" +
  "@media(min-width:900px){.plans{grid-template-columns:repeat(3,1fr);align-items:stretch}.pc.hot{transform:translateY(-8px)}}\n" +
  ".shot{margin:26px auto 0;width:min(78vw,300px);text-align:center}\n" +
  ".shot img{display:block;width:100%;height:auto;border-radius:26px;border:1px solid rgba(196,181,253,.4);box-shadow:0 18px 50px rgba(139,92,246,.3)}\n" +
  ".shot figcaption{margin-top:10px;font-size:13px;color:var(--mu)}\n" +
  "";
const PFG_JS =
  "(function(){\n" +
  'var b=document.body,hd=document.getElementById("hd"),mb=document.getElementById("mb");\n' +
  'function show(){b.classList.add("rdy")}\n' +
  "setTimeout(show,900);\n" +
  "try{\n" +
  'fetch("/api/launch",{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(d){\n' +
  'if(d&&d.enabled&&!d.bypass&&d.launch_at&&Date.parse(d.launch_at)>Date.parse(d.now||new Date().toISOString())){location.replace("/?app=1");return}\n' +
  "show()}).catch(show)}catch(e){show()}\n" +
  'mb.addEventListener("click",function(){var o=hd.classList.toggle("mo");mb.setAttribute("aria-expanded",o?"true":"false")});\n' +
  'hd.addEventListener("click",function(e){var t=e.target;while(t&&t!==hd){if(t.tagName==="A"&&t.classList.contains("l")){hd.classList.remove("mo");mb.setAttribute("aria-expanded","false");break}t=t.parentNode}});\n' +
  'document.addEventListener("keydown",function(e){if(e.key==="Escape"){hd.classList.remove("mo")}});\n' +
  "// langit bintang\n" +
  'var cv=document.getElementById("sky"),cx=cv.getContext("2d"),W=0,H=0,st=[],dpr=Math.min(window.devicePixelRatio||1,2),rm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n' +
  "function sz(){W=window.innerWidth;H=window.innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);\n" +
  "var n=Math.round(Math.min(170,Math.max(80,W*H/6500)));st=[];\n" +
  'for(var i=0;i<n;i++){var c=Math.random();st.push({x:Math.random()*W,y:Math.random()*H,r:.4+Math.random()*1.3,p:Math.random()*6.28,s:.5+Math.random()*1.8,c:c<.15?"196,181,253":(c<.3?"167,139,250":"245,243,255"),v:2+Math.random()*7})}}\n' +
  'sz();window.addEventListener("resize",sz);\n' +
  "var last=0;\n" +
  "function dr(ts){\n" +
  "var dt=Math.min(.05,last?(ts-last)/1000:.016);last=ts;\n" +
  "cx.clearRect(0,0,W,H);\n" +
  "for(var i=0;i<st.length;i++){var s=st[i];if(!rm){s.y-=s.v*dt;if(s.y<-2){s.y=H+2;s.x=Math.random()*W}}\n" +
  'var a=.35+.65*(.5+.5*Math.sin(ts/1000*s.s+s.p));cx.fillStyle="rgba("+s.c+","+a.toFixed(3)+")";cx.fillRect(s.x,s.y,s.r,s.r)}\n' +
  "if(!rm)requestAnimationFrame(dr)}\n" +
  "requestAnimationFrame(dr);\n" +
  "// muncul saat digulir\n" +
  'var rv=document.querySelectorAll(".rv");\n' +
  'if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(el){io.observe(el)})}\n' +
  'else rv.forEach(function(el){el.classList.add("on")});\n' +
  "// galeri bergeser sendiri, berhenti saat disentuh\n" +
  'var g=document.getElementById("gal");if(!g)return;var hold=false,acc=0;\n' +
  "function stop(){hold=true}function go(){setTimeout(function(){hold=false},2500)}\n" +
  'g.addEventListener("touchstart",stop,{passive:true});g.addEventListener("touchend",go,{passive:true});\n' +
  'g.addEventListener("mouseenter",stop);g.addEventListener("mouseleave",go);g.addEventListener("wheel",stop,{passive:true});\n' +
  "function sc(){\n" +
  "if(!hold&&!rm){acc+=.4;if(acc>=1){var d=Math.floor(acc);acc-=d;var m=g.scrollWidth-g.clientWidth;if(g.scrollLeft>=m-1){g.scrollLeft=0}else g.scrollLeft+=d}}\n" +
  "requestAnimationFrame(sc)}\n" +
  "requestAnimationFrame(sc);\n" +
  "})();\n" +
  "";
const PFG_HOME =
  "<!doctype html>\n" +
  '<html lang="id">\n' +
  "<head>\n" +
  '<meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
  "<title>Anderla AI - Asisten AI Berbahasa Indonesia</title>\n" +
  '<meta name="description" content="Anderla AI adalah asisten AI berbahasa Indonesia yang serba bisa: tanya jawab, belajar, menulis, kode, dan ngobrol lewat suara bersama maskot yang ekspresif.">\n' +
  '<link rel="canonical" href="__SITE__/">\n' +
  '<meta name="theme-color" content="#05030d">\n' +
  '<meta property="og:type" content="website">\n' +
  '<meta property="og:site_name" content="Anderla AI">\n' +
  '<meta property="og:title" content="Anderla AI - Asisten AI Berbahasa Indonesia">\n' +
  '<meta property="og:description" content="Asisten AI serba bisa berbahasa Indonesia. Tanya, belajar, dan ngobrol lewat suara.">\n' +
  '<meta property="og:url" content="__SITE__/">\n' +
  '<meta property="og:image" content="__SITE__/img/logo_besar.webp">\n' +
  '<meta name="twitter:card" content="summary">\n' +
  '<link rel="icon" href="/img/logo.webp" type="image/webp">\n' +
  '<script type="application/ld+json">__LD__</script>\n' +
  "<style>\n" +
  "__CSS__\n" +
  "</style>\n" +
  "<noscript><style>body{opacity:1}.rv{opacity:1;transform:none}</style></noscript>\n" +
  "<script>\n" +
  "(function(){\n" +
  'var h=location.hash||"";\n' +
  'if(h.indexOf("access_token")>=0||h.indexOf("error")>=0||h.indexOf("refresh_token")>=0||h.indexOf("type=")>=0){location.replace("/?app=1"+h)}\n' +
  "})();\n" +
  "</script>\n" +
  "</head>\n" +
  "<body>\n" +
  '<canvas id="sky"></canvas><div class="neb"></div>\n' +
  '<header id="hd">\n' +
  '<div class="wrap hb">\n' +
  '<a class="brand" href="/" aria-label="Anderla AI"><img src="/img/logo.webp" alt="" width="38" height="38"><span>ANDERLA AI</span></a>\n' +
  '<button class="mb" id="mb" type="button" aria-label="Menu" aria-expanded="false"><svg class="b" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>\n' +
  "</div>\n" +
  '<nav id="nv" aria-label="Menu utama">\n' +
  '<a class="l" href="#beranda">Beranda</a>\n' +
  '<a class="l" href="#fitur">Fitur</a>\n' +
  '<a class="l" href="#maskot">Maskot</a>\n' +
  '<a class="l" href="#paket">Paket</a>\n' +
  '<a class="l" href="/tentang">Tentang</a>\n' +
  '<a class="in" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Masuk ke Anderla AI</a>\n' +
  "</nav>\n" +
  "</header>\n" +
  "\n" +
  "<main>\n" +
  '<section class="hero2 top" id="beranda"><div class="wrap">\n' +
  '<div class="badge rv">ASISTEN AI BERBAHASA INDONESIA</div>\n' +
  '<h1 class="rv"><em>Anderla AI</em></h1>\n' +
  '<p class="sub rv">Teman bertanya yang paham bahasamu. Belajar, menulis, ngoding, sampai ngobrol lewat suara, semuanya dalam satu tempat.</p>\n' +
  '<div class="cta rv">\n' +
  '<a class="btn p" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Coba Anderla AI</a>\n' +
  '<a class="btn g" href="#fitur">Lihat fitur</a>\n' +
  "</div>\n" +
  "</div></section>\n" +
  "\n" +
  '<section id="konsep"><div class="wrap">\n' +
  '<div class="tag rv">Konsep</div>\n' +
  '<h2 class="rv">Satu asisten untuk banyak kebutuhan.</h2>\n' +
  '<p class="lead rv">Anderla AI dibuat supaya siapa saja bisa memakai AI dengan nyaman dalam bahasa Indonesia, tanpa ribet. Cukup tulis atau ucapkan pertanyaanmu, lalu dapatkan jawaban yang jelas dan mudah dipahami. Logonya, huruf A yang dikelilingi orbit, melambangkan ide yang terus bergerak mengelilingi satu tujuan: membantu kamu.</p>\n' +
  '<div class="chips rv"><span>Bahasa Indonesia</span><span>Tulis atau bicara</span><span>Gratis untuk mulai</span><span>Dibuat di Indonesia</span></div>\n' +
  "</div></section>\n" +
  "\n" +
  '<section id="teman"><div class="wrap">\n' +
  '<div class="tag rv">Teman ngobrol</div>\n' +
  '<h2 class="rv">Tempat ngobrol dan curhat.</h2>\n' +
  '<p class="lead rv">Anderla AI bukan cuma buat bertanya. Lagi bosan, penat, atau butuh teman cerita? Ketik atau ucapkan saja, Anderla mendengarkan dan menjawab dengan bahasa santai yang enak dibaca.</p>\n' +
  '<ul class="ul rv">\n' +
  "<li>Santai dan ramah, seperti ngobrol dengan teman.</li>\n" +
  "<li>Bisa dipakai kapan saja, tanpa antre dan tanpa dihakimi.</li>\n" +
  "<li>Ngobrol lewat suara di Mode Ngobrol, dengan maskot yang ikut berekspresi.</li>\n" +
  "</ul>\n" +
  '<figure class="shot rv"><img src="/img/chat_demo.webp" alt="Contoh obrolan santai dengan Anderla AI" width="330" height="653" loading="lazy"><figcaption>Contoh obrolan santai dengan Anderla</figcaption></figure>\n' +
  '<p class="note rv">Anderla AI adalah teman ngobrol, bukan pengganti psikolog atau tenaga profesional. Kalau kamu sedang sangat berat, ceritakan juga ke orang terdekat atau tenaga profesional.</p>\n' +
  "</div></section>\n" +
  "\n" +
  '<section id="fitur"><div class="wrap">\n' +
  '<div class="tag rv">Fitur</div>\n' +
  '<h2 class="rv">Yang bisa kamu lakukan.</h2>\n' +
  '<div class="cards">\n' +
  '<div class="card rv"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><h3>Tanya jawab dan belajar</h3><p>Minta penjelasan materi, soal latihan, atau bantuan menulis dan kode, dijawab dalam bahasa Indonesia.</p></div>\n' +
  '<div class="card rv"><svg viewBox="0 0 24 24"><path d="M4 8v8M8 5v14M12 9v6M16 6v12M20 10v4"/></svg><h3>Mode Ngobrol</h3><p>Ngobrol lewat suara dengan maskot yang ekspresif. Jawabannya singkat dan mudah dipahami.</p></div>\n' +
  '<div class="card rv"><svg viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/></svg><h3>Anderla Member</h3><p>Sumbangkan pengetahuanmu. Jawaban yang baik ditinjau dulu, lalu membantu pengguna lain.</p></div>\n' +
  '<div class="card rv"><svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .9-5.1 4.9 1.3 7L12 17.8 5.8 21.3l1.3-7L2 9.4l7-.9L12 2z"/></svg><h3>Paket Gratis, Go, dan Plus</h3><p>Mulai gratis. Naik paket kalau kamu butuh lebih banyak percakapan setiap hari.</p></div>\n' +
  "</div>\n" +
  "</div></section>\n" +
  "\n" +
  '<section id="maskot"><div class="wrap two">\n' +
  '<div class="mk rv"><img src="/img/maskot.webp" alt="Maskot Anderla AI" width="260" height="235"></div>\n' +
  "<div>\n" +
  '<div class="tag rv">Maskot</div>\n' +
  '<h2 class="rv">Kenalan dengan maskot Anderla.</h2>\n' +
  '<p class="lead rv">Dia asisten serba bisa yang selalu siap membantu. Wajahnya berubah mengikuti suasana obrolan, jadi terasa seperti ngobrol dengan teman.</p>\n' +
  '<ul class="ul rv">\n' +
  "<li>Menjawab pertanyaan dan menjelaskan pelajaran dengan bahasa yang mudah.</li>\n" +
  "<li>Membantu menulis, merangkum, dan membuat kode.</li>\n" +
  "<li>Diajak ngobrol lewat suara di Mode Ngobrol.</li>\n" +
  "<li>Berekspresi: senang, mikir, kaget, atau sedih sesuai obrolan.</li>\n" +
  "</ul>\n" +
  "</div>\n" +
  "</div></section>\n" +
  "\n" +
  '<section id="paket"><div class="wrap">\n' +
  '<div class="tag rv">Paket</div>\n' +
  '<h2 class="rv">Pilih paket yang pas untukmu.</h2>\n' +
  '<p class="lead rv">Mulai gratis, naik paket kalau kamu butuh lebih banyak percakapan setiap hari.</p>\n' +
  '<div class="plans">\n' +
  '<div class="pc  rv"><span class="bd">GRATIS</span><h3>Gratis</h3><p class="pd">Pas untuk mulai mencoba.</p><div class="pr"><b>__PRICE_free__</b><small>/bulan</small></div><ul class="pl"><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>__LIM_free__ pesan per hari</span></li><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>Tanya jawab dan belajar</span></li><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>Mode Ngobrol dan maskot</span></li><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>Anderla Member</span></li></ul><a class="btn g" href="/?app=1">Mulai gratis</a></div>\n' +
  '<div class="pc hot rv"><span class="bd hot">PALING POPULER</span><h3>Anderla Go</h3><p class="pd">Untuk yang sering ngobrol dan belajar.</p><div class="pr"><b>__PRICE_go__</b><small>/bulan</small></div><ul class="pl"><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>__LIM_go__ pesan per hari</span></li><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>Semua yang ada di Gratis</span></li><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>Batas harian lebih besar</span></li></ul><a class="btn p" href="/?app=1">Pilih Go</a></div>\n' +
  '<div class="pc  rv"><span class="bd pre">PREMIUM</span><h3>Anderla Plus</h3><p class="pd">Untuk pengguna berat.</p><div class="pr"><b>__PRICE_plus__</b><small>/bulan</small></div><ul class="pl"><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>__LIM_plus__ pesan per hari</span></li><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>Semua yang ada di Go</span></li><li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>Batas harian terbesar</span></li></ul><a class="btn g" href="/?app=1">Pilih Plus</a></div>\n' +
  "</div>\n" +
  '<p class="note rv">Harga per bulan. Pembayaran dan aktivasi paket dilakukan di dalam aplikasi, setelah kamu masuk.</p>\n' +
  "</div></section>\n" +
  "\n" +
  '<section id="komunitas"><div class="wrap">\n' +
  '<div class="tag rv">Komunitas</div>\n' +
  '<h2 class="rv">Anderla Member.</h2>\n' +
  '<p class="lead rv">Satu visi, satu tim, satu masa depan. Bergabunglah menjadi bagian dari komunitas Anderla.</p>\n' +
  '<div class="mem rv">\n' +
  '<figure><img src="/img/member_cowok.webp" alt="Anderla Member putra" width="300" height="300" loading="lazy"><figcaption>MEMBER</figcaption></figure>\n' +
  '<figure><img src="/img/member_cewek.webp" alt="Anderla Member putri" width="300" height="300" loading="lazy"><figcaption>MEMBER</figcaption></figure>\n' +
  "</div>\n" +
  '<div class="fnd rv">\n' +
  '<img src="/img/founder_art.webp" alt="Pendiri Anderla" width="96" height="96" loading="lazy">\n' +
  '<div><h3>Tentang pendiri</h3><p>Kenali Andi Erlangga, pembuat Anderla AI.</p><a href="/tentang">Lihat profil dan portofolio &rarr;</a></div>\n' +
  "</div>\n" +
  "</div></section>\n" +
  "\n" +
  '<section class="end"><div class="wrap">\n' +
  '<h2 class="rv">Siap mencoba Anderla AI?</h2>\n' +
  '<p class="lead rv" style="margin:0 auto 24px">Masuk dan mulai bertanya sekarang.</p>\n' +
  '<a class="btn p rv" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Coba Anderla AI</a>\n' +
  "</div></section>\n" +
  "</main>\n" +
  "\n" +
  '<footer id="kontak"><div class="wrap">\n' +
  '<div class="fg">\n' +
  '<div><a class="brand" href="/"><img src="/img/logo.webp" alt="" width="38" height="38"><span>ANDERLA AI</span></a><p style="margin-top:14px">Asisten AI berbahasa Indonesia untuk belajar, bertanya, dan ngobrol.</p></div>\n' +
  '<div><h4>Halaman</h4><a class="f" href="#fitur">Fitur</a><a class="f" href="#maskot">Maskot</a><a class="f" href="#paket">Paket</a><a class="f" href="/tentang">Tentang</a><a class="f" href="/?app=1">Masuk</a></div>\n' +
  '<div><h4>Kontak</h4><a class="f" href="mailto:kontak@contoh.com">kontak@contoh.com</a><a class="f" href="/syarat">Syarat Layanan</a><a class="f" href="/privasi">Kebijakan Privasi</a></div>\n' +
  "</div>\n" +
  '<div class="cp">&copy; 2026 Anderla AI. Semua hak dilindungi.</div>\n' +
  "</div></footer>\n" +
  "\n" +
  "<script>\n" +
  "__JS__\n" +
  "</script>\n" +
  "</body>\n" +
  "</html>\n" +
  "";
const PFG_ABOUT =
  "<!doctype html>\n" +
  '<html lang="id">\n' +
  "<head>\n" +
  '<meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
  "<title>Tentang - Andi Erlangga, Pendiri Anderla AI</title>\n" +
  '<meta name="description" content="Profil Andi Erlangga, pendiri Anderla AI, junior technical support dari SMKN 2 Luwu, beserta portofolio kegiatan dan karyanya.">\n' +
  '<link rel="canonical" href="__SITE__/tentang">\n' +
  '<meta name="theme-color" content="#05030d">\n' +
  '<meta property="og:type" content="website">\n' +
  '<meta property="og:site_name" content="Anderla AI">\n' +
  '<meta property="og:title" content="Tentang Andi Erlangga, Pendiri Anderla AI">\n' +
  '<meta property="og:description" content="Profil pendiri dan portofolio Anderla AI.">\n' +
  '<meta property="og:url" content="__SITE__/tentang">\n' +
  '<meta property="og:image" content="__SITE__/img/founder_art.webp">\n' +
  '<meta name="twitter:card" content="summary">\n' +
  '<link rel="icon" href="/img/logo.webp" type="image/webp">\n' +
  '<script type="application/ld+json">__LD__</script>\n' +
  "<style>\n" +
  "__CSS__\n" +
  "</style>\n" +
  "<noscript><style>body{opacity:1}.rv{opacity:1;transform:none}</style></noscript>\n" +
  "</head>\n" +
  "<body>\n" +
  '<canvas id="sky"></canvas><div class="neb"></div>\n' +
  '<header id="hd">\n' +
  '<div class="wrap hb">\n' +
  '<a class="brand" href="/" aria-label="Anderla AI"><img src="/img/logo.webp" alt="" width="38" height="38"><span>ANDERLA AI</span></a>\n' +
  '<button class="mb" id="mb" type="button" aria-label="Menu" aria-expanded="false"><svg class="b" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>\n' +
  "</div>\n" +
  '<nav id="nv" aria-label="Menu utama">\n' +
  '<a class="l" href="/">Beranda</a>\n' +
  '<a class="l" href="/#fitur">Fitur</a>\n' +
  '<a class="l" href="/#maskot">Maskot</a>\n' +
  '<a class="l cur" href="/tentang">Tentang</a>\n' +
  '<a class="in" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Masuk ke Anderla AI</a>\n' +
  "</nav>\n" +
  "</header>\n" +
  "\n" +
  "<main>\n" +
  '<section class="hero2 top" id="profil"><div class="wrap">\n' +
  '<div class="badge rv">PENDIRI ANDERLA AI</div>\n' +
  '<h1 class="rv"><em>Andi Erlangga</em></h1>\n' +
  '<p class="role rv">Junior Technical Support</p>\n' +
  '<ul class="info rv">\n' +
  '<li><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><div><small>Email</small><span><a href="mailto:kontak@contoh.com">kontak@contoh.com</a></span></div></li>\n' +
  '<li><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg><div><small>Tahun lahir</small><span>2008</span></div></li>\n' +
  '<li><svg viewBox="0 0 24 24"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/></svg><div><small>Studi</small><span>SMKN 2 Luwu, Teknik Komputer dan Jaringan</span></div></li>\n' +
  "</ul>\n" +
  '<div class="cta rv">\n' +
  '<a class="btn p" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Coba Anderla AI</a>\n' +
  '<a class="btn g" href="#portofolio">Lihat portofolio</a>\n' +
  "</div>\n" +
  "</div></section>\n" +
  "\n" +
  '<section id="portofolio"><div class="wrap">\n' +
  '<div class="tag rv">Portofolio</div>\n' +
  '<h2 class="rv">Kegiatan dan karya.</h2>\n' +
  '<p class="lead rv">Praktik jaringan komputer, presentasi, dan proyek yang sedang dikerjakan. Geser untuk melihat lebih banyak.</p>\n' +
  "</div>\n" +
  '<div class="wrap"><div class="gal" id="gal">\n' +
  '<div class="it"><div class="im" style="background-image:url(/img/founder.webp)"></div><p>Pendiri Anderla AI<small>Andi Erlangga</small></p></div>\n' +
  '<div class="it"><div class="im" style="background-image:url(/img/presentasi.webp)"></div><p>Presentasi materi<small>Control Panel Hosting</small></p></div>\n' +
  '<div class="it"><div class="im" style="background-image:url(/img/jaringan.webp)"></div><p>Praktik jaringan<small>Instalasi perangkat dan kabel</small></p></div>\n' +
  '<div class="it"><div class="im" style="background-image:url(/img/kerja.webp)"></div><p>Laboratorium komputer<small>Praktik teknik komputer dan jaringan</small></p></div>\n' +
  '<div class="it"><div class="im" style="background-image:url(/img/acara.webp)"></div><p>Kegiatan sekolah<small>Tampil di depan teman dan guru</small></p></div>\n' +
  "</div></div>\n" +
  '<div class="wrap">\n' +
  '<div class="chips rv"><span>Teknik Komputer dan Jaringan</span><span>Technical Support</span><span>Pengembangan Web</span><span>Kecerdasan Buatan</span></div>\n' +
  '<div class="proj rv"><h3>Proyek: Anderla AI</h3><p>Aplikasi web asisten AI berbahasa Indonesia dengan tanya jawab, mode suara, sistem member, dan paket langganan. Dikembangkan dan dikelola oleh pendiri.</p></div>\n' +
  "</div></section>\n" +
  "\n" +
  '<section class="end"><div class="wrap">\n' +
  '<h2 class="rv">Coba hasil karyanya.</h2>\n' +
  '<p class="lead rv" style="margin:0 auto 24px">Masuk ke Anderla AI dan mulai bertanya.</p>\n' +
  '<a class="btn p rv" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Coba Anderla AI</a>\n' +
  "</div></section>\n" +
  "</main>\n" +
  "\n" +
  '<footer id="kontak"><div class="wrap">\n' +
  '<div class="fg">\n' +
  '<div><a class="brand" href="/"><img src="/img/logo.webp" alt="" width="38" height="38"><span>ANDERLA AI</span></a><p style="margin-top:14px">Asisten AI berbahasa Indonesia untuk belajar, bertanya, dan ngobrol.</p></div>\n' +
  '<div><h4>Halaman</h4><a class="f" href="/">Beranda</a><a class="f" href="/#fitur">Fitur</a><a class="f" href="/tentang">Tentang</a><a class="f" href="/?app=1">Masuk</a></div>\n' +
  '<div><h4>Kontak</h4><a class="f" href="mailto:kontak@contoh.com">kontak@contoh.com</a><a class="f" href="/syarat">Syarat Layanan</a><a class="f" href="/privasi">Kebijakan Privasi</a></div>\n' +
  "</div>\n" +
  '<div class="cp">&copy; 2026 Anderla AI. Semua hak dilindungi.</div>\n' +
  "</div></footer>\n" +
  "\n" +
  "<script>\n" +
  "__JS__\n" +
  "</script>\n" +
  "</body>\n" +
  "</html>\n" +
  "";

function pfgSite(env) {
  const s = String(env.SITE_URL || "https://www.anderla-ai.my.id")
    .trim()
    .replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9.-]+$/i.test(s) ? s : "https://www.anderla-ai.my.id";
}
const PFG_APP_KEYS = [
  "app",
  "code",
  "lp",
  "state",
  "error",
  "error_description",
  "access_token",
  "refresh_token",
  "provider_token",
  "token_hash",
  "type",
];
function pfgIsApp(url) {
  for (const k of PFG_APP_KEYS) if (url.searchParams.has(k)) return true;
  return false;
}
const PFG_DEF = { free: [0, 15], go: [50000, 50], plus: [150000, 80] };
let PFG_PL = { t: 0, v: null };
function pfgRp(n) {
  if (!n) return "Rp 0";
  let s = String(Math.round(n)),
    o = "";
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 === 0) o += ".";
    o += s.charAt(i);
  }
  return "Rp " + o;
}
async function pfgPlans(env) {
  const now = Date.now();
  if (PFG_PL.v && now - PFG_PL.t < 300000) return PFG_PL.v;
  const m = {};
  for (const k in PFG_DEF) m[k] = PFG_DEF[k].slice();
  try {
    const rows =
      typeof planRest === "function" ? await planRest(env, "plans?select=id,daily_limit,price", null) : null;
    if (Array.isArray(rows)) {
      rows.forEach((r) => {
        if (m[r.id] && isFinite(r.price) && parseInt(r.daily_limit, 10) > 0)
          m[r.id] = [Number(r.price), parseInt(r.daily_limit, 10)];
      });
    }
  } catch (e) {}
  PFG_PL = { t: now, v: m };
  return m;
}
function pfgHtml(page, site, ld, pl) {
  for (const k in pl)
    page = page
      .split("__PRICE_" + k + "__")
      .join(pfgRp(pl[k][0]))
      .split("__LIM_" + k + "__")
      .join(String(pl[k][1]));
  return page
    .split("__CSS__")
    .join(PFG_CSS)
    .split("__JS__")
    .join(PFG_JS)
    .split("__SITE__")
    .join(site)
    .split("__LD__")
    .join(ld);
}

HOOKS.unshift(async (request, env, url) => {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const p = url.pathname;
  if (p.indexOf("/img/") === 0) {
    const u = pfgBytes(p.slice(5));
    if (!u) return null;
    return new Response(request.method === "HEAD" ? null : u, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  const isHome = p === "/" && !pfgIsApp(url);
  const isAbout = p === "/tentang" || p === "/tentang/";
  if (!isHome && !isAbout) return null;
  const site = pfgSite(env);
  const org = {
    "@type": "Organization",
    name: "Anderla AI",
    url: site + "/",
    logo: site + "/img/logo_besar.webp",
  };
  const data = isHome
    ? [
        Object.assign({ "@context": "https://schema.org" }, org),
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Anderla AI",
          url: site + "/",
          inLanguage: "id",
        },
      ]
    : [
        {
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Andi Erlangga",
          jobTitle: "Junior Technical Support",
          email: "kontak@contoh.com",
          image: site + "/img/founder_art.webp",
          url: site + "/tentang",
          worksFor: org,
        },
      ];
  const ld = JSON.stringify(data).replace(/</g, "\\u003c");
  const html = pfgHtml(isHome ? PFG_HOME : PFG_ABOUT, site, ld, isHome ? await pfgPlans(env) : {});
  return new Response(request.method === "HEAD" ? null : html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
});
