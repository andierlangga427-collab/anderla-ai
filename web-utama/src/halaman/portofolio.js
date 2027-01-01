// Halaman portofolio
// "/" menampilkan portofolio pendiri. Aplikasi ada di "/?app=1" (tombol Masuk). Alamat yang membawa parameter aplikasi
// (login Google: code/state/error, kunci peluncuran: lp, dll.) tetap membuka aplikasi seperti biasa.
const PF_IMG2 = Object.assign(
  {},
  typeof PF_IMG_1 === "undefined" ? {} : PF_IMG_1,
  typeof PF_IMG_2 === "undefined" ? {} : PF_IMG_2,
  typeof PF_IMG_3 === "undefined" ? {} : PF_IMG_3,
);
const PF_BYTES = {};
function pfBytes(name) {
  if (PF_BYTES[name]) return PF_BYTES[name];
  const b64 = PF_IMG2[name];
  if (!b64) return null;
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  PF_BYTES[name] = u;
  return u;
}

const PF_HTML = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Anderla AI - Asisten AI Bahasa Indonesia | Pendiri: Andi Erlangga</title>
<meta name="description" content="Anderla AI adalah asisten AI berbahasa Indonesia untuk belajar, bertanya, dan ngobrol lewat suara. Kenali pendirinya, Andi Erlangga, dan lihat portofolionya.">
<link rel="canonical" href="__SITE__/">
<meta name="theme-color" content="#05030d">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Anderla AI">
<meta property="og:title" content="Anderla AI - Asisten AI Bahasa Indonesia">
<meta property="og:description" content="Portofolio pendiri dan asisten AI berbahasa Indonesia, Anderla AI.">
<meta property="og:url" content="__SITE__/">
<meta property="og:image" content="__SITE__/img/founder.webp">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/img/logo.webp" type="image/webp">
<script type="application/ld+json">__LD__</script>
<style>
:root{--bg:#05030d;--p1:#8b5cf6;--p2:#a78bfa;--p3:#c4b5fd;--tx:#f5f3ff;--mu:#b9b4d4;--ln:rgba(196,181,253,.22);--gl:rgba(20,12,40,.62)}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--tx);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.6;overflow-x:hidden;opacity:0;transition:opacity .5s ease}
body.rdy{opacity:1}
noscript~*{opacity:1}
a{color:inherit;text-decoration:none}
#sky{position:fixed;inset:0;z-index:-2;width:100%;height:100%}
.neb{position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(60vmax 45vmax at 85% 8%,rgba(139,92,246,.28),transparent 60%),radial-gradient(55vmax 40vmax at 8% 55%,rgba(91,52,190,.22),transparent 62%),radial-gradient(50vmax 40vmax at 90% 95%,rgba(167,139,250,.14),transparent 60%)}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
header{position:sticky;top:0;z-index:50;background:rgba(5,3,13,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--ln)}
.hb{display:flex;align-items:center;justify-content:space-between;height:64px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:.16em;font-size:15px}
.brand img{width:38px;height:38px;border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.35),0 0 16px rgba(167,139,250,.55)}
.mb{width:46px;height:46px;border-radius:50%;border:1px solid var(--ln);background:rgba(255,255,255,.05);color:var(--tx);display:flex;align-items:center;justify-content:center;cursor:pointer}
.mb svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}
.mb .x{display:none}
.mo .mb .x{display:block}.mo .mb .b{display:none}
nav{display:none;border-top:1px solid var(--ln);padding:8px 20px 22px;max-width:1040px;margin:0 auto}
.mo nav{display:block;animation:dn .25s ease both}
@keyframes dn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
nav a.l{display:block;padding:15px 4px;font-size:17px;font-weight:600;border-bottom:1px solid rgba(196,181,253,.12)}
nav a.in{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:16px;padding:15px;border-radius:999px;background:linear-gradient(135deg,#fff,#d9ccff);color:#140a2e;font-weight:800}
nav a.in svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
section{padding:64px 0}
.hero{padding:44px 0 56px;text-align:center}
.ph{position:relative;width:198px;height:198px;margin:0 auto 26px}
.ph:before{content:"";position:absolute;inset:-6px;border-radius:50%;background:conic-gradient(from 0deg,#8b5cf6,#fff,#6d28d9,#c4b5fd,#8b5cf6);animation:sp 9s linear infinite;filter:blur(.3px)}
.ph:after{content:"";position:absolute;inset:-26px;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,.45),transparent 68%);z-index:-1}
.ph img{position:relative;width:100%;height:100%;border-radius:50%;object-fit:cover;border:4px solid var(--bg);display:block}
@keyframes sp{to{transform:rotate(360deg)}}
.badge{display:inline-block;padding:7px 16px;border-radius:999px;border:1px solid var(--ln);background:var(--gl);font-size:12px;font-weight:700;letter-spacing:.2em;color:var(--p3);margin-bottom:16px}
h1{font-size:clamp(34px,10vw,56px);line-height:1.08;font-weight:800;letter-spacing:-.01em}
h1 em{font-style:normal;background:linear-gradient(90deg,#fff,#c4b5fd 55%,#8b5cf6);-webkit-background-clip:text;background-clip:text;color:transparent}
.role{margin-top:10px;font-size:18px;color:var(--p3);font-weight:600}
.info{list-style:none;margin:26px auto 0;max-width:460px;text-align:left;display:flex;flex-direction:column;gap:10px}
.info li{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border-radius:16px;border:1px solid var(--ln);background:var(--gl)}
.info svg{flex:none;width:22px;height:22px;margin-top:2px;stroke:var(--p2);fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.info small{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--mu)}
.info span{font-size:15.5px;font-weight:600;word-break:break-word}
.cta{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:28px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:15px 26px;border-radius:999px;font-weight:800;font-size:16px;border:1px solid var(--ln);cursor:pointer}
.btn.p{background:linear-gradient(135deg,#fff,#d9ccff);color:#140a2e;border-color:transparent;box-shadow:0 10px 34px rgba(139,92,246,.4)}
.btn.g{background:rgba(255,255,255,.05);color:var(--tx)}
.btn svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.tag{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid rgba(167,139,250,.5);background:rgba(139,92,246,.12);color:var(--p3);font-size:12px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;margin-bottom:14px}
h2{font-size:clamp(27px,7.4vw,40px);line-height:1.15;font-weight:800;margin-bottom:14px}
.lead{color:var(--mu);font-size:17px;max-width:640px}
.cards{display:grid;gap:16px;margin-top:30px}
.card{padding:24px;border-radius:22px;border:1px solid var(--ln);background:var(--gl);box-shadow:0 14px 40px rgba(0,0,0,.35)}
.card svg{width:34px;height:34px;stroke:var(--p2);fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;margin-bottom:14px}
.card h3{font-size:20px;margin-bottom:8px}
.card p{color:var(--mu);font-size:15.5px}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.chips span{padding:9px 16px;border-radius:999px;border:1px solid var(--ln);background:rgba(255,255,255,.05);font-size:14px;font-weight:600}
.gal{margin-top:30px;display:flex;gap:16px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:6px 20px 22px;margin-left:-20px;margin-right:-20px;scrollbar-width:none}
.gal::-webkit-scrollbar{display:none}
.it{flex:none;width:min(78vw,320px);border-radius:22px;overflow:hidden;border:1px solid var(--ln);background:var(--gl);box-shadow:0 14px 40px rgba(0,0,0,.4)}
.it .im{height:230px;background:#120a26 center/cover no-repeat}
.it p{padding:16px 18px;font-weight:700;font-size:15.5px}
.it p small{display:block;font-weight:500;color:var(--mu);margin-top:2px;font-size:13px}
.proj{margin-top:30px;padding:26px;border-radius:24px;border:1px solid rgba(167,139,250,.45);background:linear-gradient(150deg,rgba(139,92,246,.2),rgba(20,12,40,.7))}
.proj h3{font-size:22px;margin-bottom:8px}
.proj p{color:var(--mu)}
.end{text-align:center;padding:70px 0}
footer{border-top:1px solid var(--ln);background:rgba(3,2,9,.8);padding:46px 0 36px}
.fg{display:grid;gap:28px}
footer h4{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--mu);margin-bottom:12px}
footer a.f{display:block;padding:7px 0;color:#e6e1fa}
footer p{color:var(--mu);font-size:15px}
.cp{margin-top:30px;padding-top:20px;border-top:1px solid var(--ln);color:var(--mu);font-size:13.5px}
.rv{opacity:0;transform:translateY(22px);transition:opacity .7s ease,transform .7s ease}
.rv.on{opacity:1;transform:none}
@media(min-width:760px){.cards{grid-template-columns:repeat(2,1fr)}.fg{grid-template-columns:1.4fr 1fr 1fr}.hero{padding:70px 0 80px}.ph{width:230px;height:230px}.it{width:340px}}
@media(prefers-reduced-motion:reduce){.ph:before{animation:none}.rv{opacity:1;transform:none;transition:none}html{scroll-behavior:auto}}
</style>
<noscript><style>body{opacity:1}.rv{opacity:1;transform:none}</style></noscript>
<script>
(function(){
var h=location.hash||"";
if(h.indexOf("access_token")>=0||h.indexOf("error")>=0||h.indexOf("refresh_token")>=0||h.indexOf("type=")>=0){location.replace("/?app=1"+h)}
})();
</script>
</head>
<body>
<canvas id="sky"></canvas><div class="neb"></div>
<header id="hd">
<div class="wrap hb">
<a class="brand" href="/" aria-label="Anderla AI"><img src="/img/logo.webp" alt="" width="38" height="38"><span>ANDERLA AI</span></a>
<button class="mb" id="mb" type="button" aria-label="Menu" aria-expanded="false"><svg class="b" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
</div>
<nav id="nv" aria-label="Menu utama">
<a class="l" href="#beranda">Pendiri</a>
<a class="l" href="#anderla">Anderla AI</a>
<a class="l" href="#portofolio">Portofolio</a>
<a class="l" href="#kontak">Kontak</a>
<a class="in" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Masuk ke Anderla AI</a>
</nav>
</header>

<main>
<section class="hero" id="beranda"><div class="wrap">
<div class="ph rv"><img src="/img/founder.webp" alt="Andi Erlangga, pendiri Anderla AI" width="230" height="230"></div>
<div class="badge rv">PENDIRI ANDERLA AI</div>
<h1 class="rv"><em>Andi Erlangga</em></h1>
<p class="role rv">Junior Technical Support</p>
<ul class="info rv">
<li><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><div><small>Email</small><span><a href="mailto:kontak@contoh.com">kontak@contoh.com</a></span></div></li>
<li><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg><div><small>Tahun lahir</small><span>2008</span></div></li>
<li><svg viewBox="0 0 24 24"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/></svg><div><small>Studi</small><span>SMKN 2 Luwu, Teknik Komputer dan Jaringan</span></div></li>
</ul>
<div class="cta rv">
<a class="btn p" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Coba Anderla AI</a>
<a class="btn g" href="#portofolio">Lihat portofolio</a>
</div>
</div></section>

<section id="anderla"><div class="wrap">
<div class="tag rv">Anderla AI</div>
<h2 class="rv">Asisten AI berbahasa Indonesia, dibuat untuk belajar dan ngobrol.</h2>
<p class="lead rv">Anderla AI dibangun dan dikelola langsung oleh pendirinya. Tanya apa saja, minta penjelasan, atau ngobrol lewat suara.</p>
<div class="cards">
<div class="card rv"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><h3>Tanya jawab dan belajar</h3><p>Minta penjelasan materi, soal latihan, atau bantuan menulis dan kode, dijawab dalam bahasa Indonesia.</p></div>
<div class="card rv"><svg viewBox="0 0 24 24"><path d="M4 8v8M8 5v14M12 9v6M16 6v12M20 10v4"/></svg><h3>Mode Ngobrol</h3><p>Ngobrol lewat suara dengan maskot yang ekspresif. Jawabannya singkat dan mudah dipahami.</p></div>
<div class="card rv"><svg viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="M3 13l9 5 9-5"/></svg><h3>Anderla Member</h3><p>Sumbangkan pengetahuanmu. Jawaban yang baik ditinjau dulu, lalu membantu pengguna lain.</p></div>
<div class="card rv"><svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .9-5.1 4.9 1.3 7L12 17.8 5.8 21.3l1.3-7L2 9.4l7-.9L12 2z"/></svg><h3>Paket Gratis, Go, dan Plus</h3><p>Mulai gratis. Naik paket kalau kamu butuh lebih banyak percakapan setiap hari.</p></div>
</div>
</div></section>

<section id="portofolio"><div class="wrap">
<div class="tag rv">Portofolio</div>
<h2 class="rv">Kegiatan dan karya.</h2>
<p class="lead rv">Praktik jaringan komputer, presentasi, dan proyek yang sedang dikerjakan. Geser untuk melihat lebih banyak.</p>
</div>
<div class="wrap"><div class="gal" id="gal">
<div class="it"><div class="im" style="background-image:url(/img/presentasi.webp)"></div><p>Presentasi materi<small>Control Panel Hosting</small></p></div>
<div class="it"><div class="im" style="background-image:url(/img/jaringan.webp)"></div><p>Praktik jaringan<small>Instalasi perangkat dan kabel</small></p></div>
<div class="it"><div class="im" style="background-image:url(/img/kerja.webp)"></div><p>Laboratorium komputer<small>Praktik teknik komputer dan jaringan</small></p></div>
<div class="it"><div class="im" style="background-image:url(/img/acara.webp)"></div><p>Kegiatan sekolah<small>Tampil di depan teman dan guru</small></p></div>
</div></div>
<div class="wrap">
<div class="chips rv"><span>Teknik Komputer dan Jaringan</span><span>Technical Support</span><span>Pengembangan Web</span><span>Kecerdasan Buatan</span></div>
<div class="proj rv"><h3>Proyek: Anderla AI</h3><p>Aplikasi web asisten AI berbahasa Indonesia dengan tanya jawab, mode suara, sistem member, dan paket langganan. Dikembangkan dan dikelola oleh pendiri.</p></div>
</div></section>

<section class="end"><div class="wrap">
<h2 class="rv">Siap mencoba Anderla AI?</h2>
<p class="lead rv" style="margin:0 auto 24px">Masuk dan mulai bertanya sekarang.</p>
<a class="btn p rv" href="/?app=1"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Masuk ke Anderla AI</a>
</div></section>
</main>

<footer id="kontak"><div class="wrap">
<div class="fg">
<div><a class="brand" href="/"><img src="/img/logo.webp" alt="" width="38" height="38"><span>ANDERLA AI</span></a><p style="margin-top:14px">Asisten AI berbahasa Indonesia untuk belajar, bertanya, dan ngobrol.</p></div>
<div><h4>Halaman</h4><a class="f" href="#beranda">Pendiri</a><a class="f" href="#anderla">Anderla AI</a><a class="f" href="#portofolio">Portofolio</a><a class="f" href="/?app=1">Masuk</a></div>
<div><h4>Kontak</h4><a class="f" href="mailto:kontak@contoh.com">kontak@contoh.com</a><a class="f" href="/syarat">Syarat Layanan</a><a class="f" href="/privasi">Kebijakan Privasi</a></div>
</div>
<div class="cp">&copy; 2026 Anderla AI. Semua hak dilindungi.</div>
</div></footer>

<script>
(function(){
var b=document.body,hd=document.getElementById("hd"),mb=document.getElementById("mb");
function show(){b.classList.add("rdy")}
setTimeout(show,900);
try{
fetch("/api/launch",{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(d){
if(d&&d.enabled&&!d.bypass&&d.launch_at&&Date.parse(d.launch_at)>Date.parse(d.now||new Date().toISOString())){location.replace("/?app=1");return}
show()}).catch(show)}catch(e){show()}
mb.addEventListener("click",function(){var o=hd.classList.toggle("mo");mb.setAttribute("aria-expanded",o?"true":"false")});
hd.addEventListener("click",function(e){var t=e.target;while(t&&t!==hd){if(t.tagName==="A"&&t.classList.contains("l")){hd.classList.remove("mo");mb.setAttribute("aria-expanded","false");break}t=t.parentNode}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){hd.classList.remove("mo")}});
// langit bintang
var cv=document.getElementById("sky"),cx=cv.getContext("2d"),W=0,H=0,st=[],dpr=Math.min(window.devicePixelRatio||1,2),rm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function sz(){W=window.innerWidth;H=window.innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);
var n=Math.round(Math.min(170,Math.max(80,W*H/6500)));st=[];
for(var i=0;i<n;i++){var c=Math.random();st.push({x:Math.random()*W,y:Math.random()*H,r:.4+Math.random()*1.3,p:Math.random()*6.28,s:.5+Math.random()*1.8,c:c<.15?"196,181,253":(c<.3?"167,139,250":"245,243,255"),v:2+Math.random()*7})}}
sz();window.addEventListener("resize",sz);
var last=0;
function dr(ts){
var dt=Math.min(.05,last?(ts-last)/1000:.016);last=ts;
cx.clearRect(0,0,W,H);
for(var i=0;i<st.length;i++){var s=st[i];if(!rm){s.y-=s.v*dt;if(s.y<-2){s.y=H+2;s.x=Math.random()*W}}
var a=.35+.65*(.5+.5*Math.sin(ts/1000*s.s+s.p));cx.fillStyle="rgba("+s.c+","+a.toFixed(3)+")";cx.fillRect(s.x,s.y,s.r,s.r)}
if(!rm)requestAnimationFrame(dr)}
requestAnimationFrame(dr);
// muncul saat digulir
var rv=document.querySelectorAll(".rv");
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(el){io.observe(el)})}
else rv.forEach(function(el){el.classList.add("on")});
// galeri bergeser sendiri, berhenti saat disentuh
var g=document.getElementById("gal"),hold=false,acc=0;
function stop(){hold=true}function go(){setTimeout(function(){hold=false},2500)}
g.addEventListener("touchstart",stop,{passive:true});g.addEventListener("touchend",go,{passive:true});
g.addEventListener("mouseenter",stop);g.addEventListener("mouseleave",go);g.addEventListener("wheel",stop,{passive:true});
function sc(){
if(!hold&&!rm){acc+=.4;if(acc>=1){var d=Math.floor(acc);acc-=d;var m=g.scrollWidth-g.clientWidth;if(g.scrollLeft>=m-1){g.scrollLeft=0}else g.scrollLeft+=d}}
requestAnimationFrame(sc)}
requestAnimationFrame(sc);
})();
</script>
</body>
</html>
`;

function pfSite(env) {
  const s = String(env.SITE_URL || "https://www.anderla-ai.my.id")
    .trim()
    .replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9.-]+$/i.test(s) ? s : "https://www.anderla-ai.my.id";
}

const PF_APP_KEYS = [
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
function pfIsApp(url) {
  for (const k of PF_APP_KEYS) if (url.searchParams.has(k)) return true;
  return false;
}

HOOKS.unshift(async (request, env, url) => {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const p = url.pathname;
  if (p.indexOf("/img/") === 0) {
    const u = pfBytes(p.slice(5));
    if (!u) return null;
    return new Response(request.method === "HEAD" ? null : u, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  if (p === "/" && !pfIsApp(url)) {
    const site = pfSite(env);
    const ld = JSON.stringify([
      {
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Andi Erlangga",
        jobTitle: "Junior Technical Support",
        email: "kontak@contoh.com",
        image: site + "/img/founder.webp",
        url: site + "/",
        worksFor: { "@type": "Organization", name: "Anderla AI", url: site + "/" },
      },
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Anderla AI",
        url: site + "/",
        inLanguage: "id",
      },
    ]).replace(/</g, "\\u003c");
    const html = PF_HTML.split("__SITE__").join(site).split("__LD__").join(ld);
    return new Response(request.method === "HEAD" ? null : html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      },
    });
  }
  return null;
});
