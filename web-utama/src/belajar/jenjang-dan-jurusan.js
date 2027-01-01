// Jenjang dan jurusan
ADDON.unshift(`<script>
(function(){
if(window.__bl114)return;window.__bl114=1;
var BID=[["Teknologi Konstruksi dan Bangunan",[[1,"Teknik Perawatan Gedung"],[2,"Konstruksi Jalan, Irigasi, dan Jembatan"],[3,"Konstruksi Jalan dan Jembatan"],[4,"Teknik Konstruksi dan Perumahan"],[5,"Konstruksi Gedung dan Sanitasi"],[6,"Desain Pemodelan dan Informasi Bangunan"],[7,"Desain Interior dan Teknik Furnitur"],[8,"Desain dan Teknik Furnitur"]]],["Teknologi Manufaktur dan Rekayasa",[[9,"Teknik Pemesinan"],[10,"Teknik Mekanik Industri"],[11,"Teknik Pengecoran Logam"],[12,"Desain Gambar Mesin"],[13,"Teknik Pemesinan Pesawat Udara (Aircraft Machining)"],[14,"Teknik Konstruksi Rangka Pesawat (Airframe Mechanic)"],[15,"Teknik Pemesinan Kapal"],[16,"Teknik Kendaraan Ringan"],[17,"Teknik Sepeda Motor"],[18,"Teknik Alat Berat"],[19,"Teknik Ototronik"],[20,"Teknik Bodi Kendaraan Ringan"],[21,"Teknik Pengelasan"],[22,"Teknik Pengelasan Kapal"],[23,"Teknik Konstruksi Badan Pesawat Udara (Aircraft Sheet Metal Forming)"],[24,"Teknik Fabrikasi Logam dan Manufaktur"],[25,"Teknik Pengendalian Produksi"],[26,"Teknik Logistik"],[27,"Teknik Audio Video"],[28,"Teknik Mekatronika"],[29,"Teknik Elektronika Industri"],[30,"Teknik Otomatisasi Industri"],[31,"Teknik Elektronika Komunikasi"],[32,"Instrumentasi Medik"],[33,"Teknik Elektronika Pesawat Udara (Aviation Electronics)"],[34,"Instrumentasi dan Otomatisasi Proses"],[35,"Airframe Powerplant"],[36,"Electrical Avionic"],[37,"Desain Rancang Bangun Kapal"],[38,"Konstruksi Kapal Baja"],[39,"Konstruksi Kapal Non Baja"],[40,"Interior Kapal"],[41,"Kimia Analisis"],[42,"Analisis Pengujian Laboratorium"],[43,"Teknik Kimia Industri"],[44,"Kimia Tekstil"],[45,"Teknik Pembuatan Serat Filamen"],[46,"Teknik Pembuatan Benang Stapel"],[47,"Teknik Pembuatan Kain"],[48,"Teknik Penyempurnaan Tekstil"]]],["Energi dan Pertambangan",[[49,"Teknik Instalasi Tenaga Listrik"],[50,"Teknik Pembangkit Tenaga Listrik"],[51,"Teknik Jaringan Tenaga Listrik"],[52,"Teknik Pemanasan, Tata Udara, dan Pendinginan (HVAC)"],[53,"Teknik Kelistrikan Pesawat Udara (Aircraft Electricity)"],[54,"Teknik Kelistrikan Kapal"],[55,"Teknik Energi Surya, Hidro, dan Angin"],[56,"Teknik Energi Biomassa"],[57,"Teknik Geomatika"],[58,"Informasi Geospasial"],[59,"Geologi Pertambangan"],[60,"Teknik Produksi Minyak dan Gas"],[61,"Teknik Pemboran Minyak dan Gas"],[62,"Teknik Pengolahan Minyak, Gas, dan Petrokimia"]]],["Teknologi Informasi",[[63,"Rekayasa Perangkat Lunak"],[64,"Pengembangan Gim"],[65,"Sistem Informasi, Jaringan, dan Aplikasi"],[66,"Teknik Komputer dan Jaringan"],[67,"Teknik Jaringan Akses Telekomunikasi"],[68,"Teknik Transmisi Telekomunikasi"]]],["Kesehatan dan Pekerjaan Sosial",[[69,"Asisten Keperawatan dan Caregiver"],[70,"Asisten Dental"],[71,"Asisten Teknik Laboratorium Medik"],[72,"Farmasi Klinis dan Komunitas"],[73,"Farmasi Industri"],[74,"Pekerjaan Sosial"]]],["Agribisnis dan Agriteknologi",[[75,"Agribisnis Tanaman Perkebunan"],[76,"Agribisnis Tanaman Pangan dan Hortikultura"],[77,"Agribisnis Pembenihan Tanaman"],[78,"Agribisnis Lanskap dan Pertamanan"],[79,"Agribisnis Ternak Ruminansia"],[80,"Agribisnis Ternak Unggas"],[81,"Kesehatan Hewan"],[82,"Agribisnis Ikan Hias"],[83,"Agribisnis Perikanan Payau dan Laut"],[84,"Agribisnis Perikanan Air Tawar"],[85,"Agribisnis Rumput Laut"],[86,"Usaha Pertanian Terpadu"],[87,"Mekanisasi Pertanian"],[88,"Agribisnis Pengolahan Hasil Pertanian"],[89,"Agribisnis Pengolahan Hasil Perikanan"],[90,"Pengawasan Mutu Hasil Pertanian"],[91,"Kehutanan"]]],["Kemaritiman",[[92,"Teknika Kapal Penangkap Ikan"],[93,"Nautika Kapal Penangkap Ikan"],[94,"Teknika Kapal Niaga"],[95,"Nautika Kapal Niaga"]]],["Bisnis dan Manajemen",[[96,"Bisnis Digital"],[97,"Bisnis Retail"],[98,"Manajemen Perkantoran"],[99,"Manajemen Logistik"],[100,"Layanan Perbankan"],[101,"Layanan Perbankan Syariah"],[102,"Akuntansi"]]],["Pariwisata",[[103,"Usaha Layanan Wisata"],[104,"Ekowisata"],[105,"Perhotelan"],[106,"Kuliner"],[107,"Tata Kecantikan Kulit dan Rambut"],[108,"Spa dan Beauty Therapy"]]],["Seni dan Ekonomi Kreatif",[[109,"Seni Lukis"],[110,"Seni Patung"],[111,"Desain Komunikasi Visual"],[112,"Teknik Grafika"],[113,"Kriya Kreatif Batik dan Tekstil"],[114,"Kriya Kreatif Kulit dan Imitasi"],[115,"Kriya Kreatif Keramik"],[116,"Kriya Kreatif Logam dan Perhiasan"],[117,"Kriya Kreatif Kayu dan Rotan"],[118,"Seni Musik"],[119,"Seni Tari"],[120,"Seni Karawitan"],[121,"Seni Pedalangan"],[122,"Seni Teater"],[123,"Tata Artistik Teater"],[124,"Produksi dan Siaran Program Radio"],[125,"Produksi dan Siaran Program Televisi"],[126,"Produksi Film"],[127,"Animasi"],[128,"Desain dan Produksi Busana"]]]];
var LV={
sd:{n:"SD",c:"#ffb020",c2:"#ff7a59",bg:"#1a1206",ic:"M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"},
smp:{n:"SMP",c:"#34d399",c2:"#22d3ee",bg:"#051710",ic:"M4 19V8l8-4 8 4v11M9 19v-6h6v6"},
sma:{n:"SMA/MA",c:"#60a5fa",c2:"#818cf8",bg:"#060c1c",ic:"M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"},
smkn:{n:"SMKN",c:"#a78bfa",c2:"#22d3ee",bg:"#0a0618",ic:"M4 6h16v9H4zM8 19h8M12 15v4"},
kuliah:{n:"Kuliah",c:"#fb7185",c2:"#f59e0b",bg:"#180710",ic:"M3 9l9-5 9 5-9 5zM7 11.5V16c2.5 2 7.5 2 10 0v-4.5"},
umum:{n:"Umum",c:"#2dd4bf",c2:"#94a3b8",bg:"#051413",ic:"M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"}
};
var ORDER=["sd","smp","sma","smkn","kuliah","umum"];
var BADD="";
function grp(l){return String(l||"").split("-")[0]}
var ST=null,OFF=0,LVL="umum",TAB="belajar",ROOT=null,TM=null,LOADING=false,MAIN_VIEW=null,EX={on:false};
try{var sv=localStorage.getItem("bl114_lvl");if(sv==="tkj")sv="smkn-tkj";if(sv==="smkn")sv="smkn-tkj";if(sv&&LV[grp(sv)])LVL=sv}catch(e){}
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;")}
function pad(n){return n<10?"0"+n:""+n}
function fmt(ms){
if(ms<0)ms=0;var s=Math.floor(ms/1000),d=Math.floor(s/86400);s=s%86400;
var h=Math.floor(s/3600);s=s%3600;var m=Math.floor(s/60);s=s%60;
return(d>0?d+" hari ":"")+pad(h)+":"+pad(m)+":"+pad(s)}
function nowS(){return Date.now()+OFF}
function tok(){try{return sb.auth.getSession().then(function(r){return r&&r.data&&r.data.session?r.data.session.access_token:""})}catch(e){return Promise.resolve("")}}
function api(path,body,keep){
return tok().then(function(t){
var o={headers:{Authorization:"Bearer "+t}};
if(body){o.method="POST";o.headers["Content-Type"]="application/json";o.body=JSON.stringify(body)}
if(keep)o.keepalive=true;
return fetch(path,o)}).then(function(r){return r.json().then(function(j){j.__st=r.status;return j})}).catch(function(){return{error:"Koneksi bermasalah. Coba lagi.",__st:0}})}
var CSS="";
CSS+="#bl114{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:var(--bg);color:#eef1f8;font-family:inherit;--ac:#2dd4bf;--ac2:#94a3b8;--bg:#051413}";
CSS+="#bl114 *{box-sizing:border-box}";
CSS+="#bl114 .bg{position:absolute;inset:0;background:radial-gradient(700px 360px at 90% -8%,color-mix(in srgb,var(--ac) 30%,transparent),transparent 70%),radial-gradient(600px 400px at -10% 30%,color-mix(in srgb,var(--ac2) 22%,transparent),transparent 70%);pointer-events:none}";
CSS+="#bl114 .hd{position:relative;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px}";
CSS+="#bl114 .ib{width:44px;height:44px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#fff;display:flex;align-items:center;justify-content:center;flex:none}";
CSS+="#bl114 .ib svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}";
CSS+="#bl114 .tt{flex:1;min-width:0}#bl114 .tt b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bl114 .tt span{font-size:12px;color:var(--ac)}";
CSS+="#bl114 .cd{flex:none;text-align:right;padding:6px 10px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ac) 55%,transparent);background:color-mix(in srgb,var(--ac) 14%,transparent)}";
CSS+="#bl114 .cd small{display:block;font-size:10px;opacity:.85}#bl114 .cd b{font-size:14px;font-variant-numeric:tabular-nums}";
CSS+="#bl114 .mn{position:relative;flex:1;overflow:auto;padding:6px 14px 96px;-webkit-overflow-scrolling:touch}";
CSS+="#bl114 .tb{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px 10px calc(env(safe-area-inset-bottom) + 8px);background:rgba(8,10,16,.92);border-top:1px solid rgba(255,255,255,.1)}";
CSS+="#bl114 .tb button{height:52px;border-radius:14px;border:0;background:transparent;color:#aab2c5;font-size:12px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}";
CSS+="#bl114 .tb button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}";
CSS+="#bl114 .tb button.on{background:color-mix(in srgb,var(--ac) 20%,transparent);color:var(--ac)}";
CSS+="#bl114 .cr{border-radius:18px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.055);padding:14px;margin:10px 0}";
CSS+="#bl114 .cr h3{margin:0 0 6px;font-size:16px}#bl114 .cr p{margin:4px 0;font-size:13.5px;line-height:1.55;color:#c9cfdd}";
CSS+="#bl114 .hero{background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 28%,transparent),color-mix(in srgb,var(--ac2) 18%,transparent));border-color:color-mix(in srgb,var(--ac) 40%,transparent)}";
CSS+="#bl114 .big{font-size:34px;font-weight:800;line-height:1.1}";
CSS+="#bl114 .bar{height:9px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin:8px 0}#bl114 .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--ac),var(--ac2));border-radius:9px}";
CSS+="#bl114 .btn{display:flex;align-items:center;justify-content:center;width:100%;height:50px;border-radius:15px;border:0;font-size:15px;font-weight:800;color:#06130f;background:linear-gradient(90deg,var(--ac),var(--ac2));margin-top:10px}";
CSS+="#bl114 .btn.g{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.16)}#bl114 .btn.r{background:#ef4444;color:#fff}#bl114 .btn:disabled{opacity:.4}";
CSS+="#bl114 .tp{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.055);color:#fff;margin:8px 0}";
CSS+="#bl114 .tp .nm{width:38px;height:38px;border-radius:12px;background:color-mix(in srgb,var(--ac) 25%,transparent);color:var(--ac);display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}";
CSS+="#bl114 .tp b{display:block;font-size:14.5px}#bl114 .tp span{font-size:12px;color:#aab2c5}";
CSS+="#bl114 label{display:block;font-size:12.5px;color:#aab2c5;margin:10px 0 5px}";
CSS+="#bl114 input,#bl114 select,#bl114 textarea{width:100%;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.35);color:#fff;padding:11px 12px;font-size:16px;font-family:inherit}";
CSS+="#bl114 textarea{min-height:104px;resize:vertical;line-height:1.45}";
CSS+="#bl114 .q{margin:12px 0}#bl114 .q .n{display:inline-block;min-width:26px;padding:2px 8px;border-radius:9px;background:var(--ac);color:#06130f;font-weight:800;font-size:12px;margin-right:6px}";
CSS+="#bl114 .clue{font-size:12.5px;color:var(--ac);margin:4px 0 6px}";
CSS+="#bl114 .ok{color:#4ade80}#bl114 .no{color:#f87171}";
CSS+="#bl114 .row{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);margin:6px 0;font-size:14px}";
CSS+="#bl114 .row.me{outline:2px solid var(--ac);background:color-mix(in srgb,var(--ac) 16%,transparent)}";
CSS+="#bl114 .row .rk{width:30px;font-weight:800;color:var(--ac)}#bl114 .row .nm2{flex:1}#bl114 .row .sc{font-weight:800}";
CSS+="#bl114 .pod{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:8px;align-items:end;margin:10px 0}";
CSS+="#bl114 .pod div{border-radius:16px;padding:12px 6px;text-align:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}";
CSS+="#bl114 .pod .p1{padding-top:22px;padding-bottom:22px;background:linear-gradient(180deg,rgba(250,204,21,.28),rgba(255,255,255,.05));border-color:rgba(250,204,21,.6)}";
CSS+="#bl114 .pod b{display:block;font-size:13px}#bl114 .pod span{font-size:11.5px;color:#cfd5e3}#bl114 .pod .md{font-size:26px;font-weight:800}";
CSS+="#bl114 .chips{display:flex;flex-wrap:wrap;gap:8px}#bl114 .chip{padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:13.5px;font-weight:700}#bl114 .chip.on{background:var(--ac);color:#06130f;border-color:transparent}";
CSS+="#sh114{position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}";
CSS+="#sh114 .bx{width:100%;max-width:560px;max-height:90vh;overflow:auto;background:#10131b;color:#eef1f8;border-radius:22px 22px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom) + 22px);border:1px solid rgba(255,255,255,.12)}";
CSS+="#sh114 h3{margin:0 0 8px;font-size:18px}#sh114 .x{float:right;width:38px;height:38px;border-radius:12px;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:18px}";
CSS+="#sh114 .pg{margin:12px 0;padding:12px;border-radius:14px;background:rgba(255,255,255,.05)}#sh114 .pg h4{margin:0 0 8px;font-size:12px;color:#8fa0c0;letter-spacing:.08em}";
CSS+="#sh114 .bp{margin:8px 0;font-size:14.5px;line-height:1.6;user-select:text;-webkit-user-select:text}#sh114 .bp i{font-style:normal;display:inline-block;min-width:24px;margin-right:6px;padding:1px 7px;border-radius:8px;background:#334155;color:#fff;font-size:11.5px;font-weight:800}";
CSS+="#sh114 .tbs{display:flex;gap:6px;overflow:auto;margin:8px 0}#sh114 .tbs button{flex:none;padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:transparent;color:#fff;font-size:12.5px}#sh114 .tbs button.on{background:#fff;color:#111}";
CSS+="#sh114 .lv{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#sh114 .lv button{padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-size:13.5px;font-weight:700}#sh114 .lv button.on{background:#fff;color:#111}";
CSS+="#sh114 .jq{width:100%;box-sizing:border-box;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;padding:0 12px;font-size:14.5px;margin:6px 0}#sh114 .jr{display:flex;align-items:center;justify-content:space-between;gap:8px}#sh114 .jr span{flex:1}#sh114 .jr em{font-style:normal;font-size:11px;color:#8fa0c0;flex:none}#sh114 .jr em.rdy{color:#34d399;font-weight:800}#sh114 .jr.off{opacity:.55}#sh114 .hid{display:none}";
CSS+="#sh114 .it{display:block;width:100%;text-align:left;padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#fff;margin:7px 0;font-size:14.5px;font-weight:700}";
CSS+="#ex114{position:fixed;inset:0;z-index:100001;background:#07090f;color:#eef1f8;display:flex;flex-direction:column}";
CSS+="#ex114 .eh{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 14px 10px;background:#0d1019;border-bottom:1px solid rgba(255,255,255,.12)}#ex114 .eh b{flex:1;font-size:15px}";
CSS+="#ex114 .tm{font-variant-numeric:tabular-nums;font-weight:800;padding:6px 10px;border-radius:10px;background:#1e293b}#ex114 .wn{padding:6px 10px;border-radius:10px;background:#3b1d1d;color:#fca5a5;font-size:12px;font-weight:800}";
CSS+="#ex114 .eb{flex:1;overflow:auto;padding:10px 14px 30px}";
CSS+="#ex114 .btn{display:flex;align-items:center;justify-content:center;width:100%;height:50px;border-radius:15px;border:0;font-size:15px;font-weight:800;color:#06130f;background:linear-gradient(90deg,#a78bfa,#22d3ee);margin-top:10px}#ex114 .btn.g{background:rgba(255,255,255,.1);color:#fff}";
CSS+="#ex114 .q{margin:14px 0;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}#ex114 .q .n{display:inline-block;padding:2px 9px;border-radius:9px;background:#a78bfa;color:#06130f;font-weight:800;font-size:12px;margin-right:6px}";
CSS+="#ex114 .clue{font-size:12.5px;color:#22d3ee;margin:5px 0 7px}#ex114 textarea{width:100%;min-height:104px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.4);color:#fff;padding:11px;font-size:16px;font-family:inherit;box-sizing:border-box}";
CSS+="#md114{position:fixed;inset:0;z-index:100004;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:22px}#md114 div{max-width:380px;width:100%;background:#151a26;border:1px solid rgba(255,255,255,.18);border-radius:20px;padding:20px;color:#fff;text-align:center}#md114 h3{margin:0 0 8px}#md114 p{margin:6px 0 14px;font-size:14px;line-height:1.55;color:#cbd2e1}#md114 button{width:100%;height:46px;border-radius:13px;border:0;font-weight:800;font-size:15px;background:#fff;color:#111;margin-top:6px}#md114 button.g{background:rgba(255,255,255,.12);color:#fff}";
CSS+=".nav .ni[data-k=learn] .ptag{display:none!important}";
CSS+="#bl114 .s1{color:#8fa0c0}#bl114 .s2,#sh114 .s2{color:#fff}#bl114 .s3{font-size:12px}#bl114 .s4,#sh114 .s4{font-size:12px;color:#8fa0c0}#sh114 .s5{font-size:12px;color:#8fa0c0;margin-top:10px}#bl114 .s6{font-size:12px;color:#8fa0c0;margin:10px 0 4px}#bl114 .s7{font-size:12px;color:#aab2c5}#bl114 .s8{font-size:12px;opacity:.85}#ex114 .s9{font-size:13px;color:#aab2c5}#bl114 .s10{font-size:15px;font-weight:600}#sh114 .s11{font-size:16px}#sh114 .s1{color:#8fa0c0}#sh114 .s3{font-size:12px}";
var stl=document.createElement("style");stl.id="css114";stl.textContent=CSS;document.head.appendChild(stl);
var IC={
menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h10M4 17h16"/></svg>',
book:'<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/></svg>',
quiz:'<svg viewBox="0 0 24 24"><path d="M9 9a3 3 0 115 2c-1 1-2 1.5-2 3M12 18h.01"/><circle cx="12" cy="12" r="9"/></svg>',
exam:'<svg viewBox="0 0 24 24"><path d="M8 3h8l3 3v15H5V3zM9 11h6M9 15h6"/></svg>',
rank:'<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 01-10 0zM5 5H3v2a3 3 0 003 3M19 5h2v2a3 3 0 01-3 3M12 14v4M8 21h8"/></svg>'
};
function theme(){var t=LV[grp(LVL)]||LV.umum;if(ROOT){ROOT.style.setProperty("--ac",t.c);ROOT.style.setProperty("--ac2",t.c2);ROOT.style.setProperty("--bg",t.bg)}}
function modal(title,txt,btns){
var m=document.createElement("div");m.id="md114";
var h='<div><h3>'+esc(title)+'</h3><p>'+esc(txt)+'</p>';
btns.forEach(function(b,i){h+='<button type="button" data-i="'+i+'" class="'+(b.g?"g":"")+'">'+esc(b.t)+'</button>'});
h+='</div>';m.innerHTML=h;document.body.appendChild(m);
m.onclick=function(e){var b=e.target.closest("button");if(!b)return;var i=+b.getAttribute("data-i");m.remove();if(btns[i].f)btns[i].f()}}
function sheet(html,wire){
var old=$("sh114");if(old)old.remove();
var s=document.createElement("div");s.id="sh114";s.innerHTML='<div class="bx">'+html+'</div>';
document.body.appendChild(s);
s.onclick=function(e){if(e.target===s||(e.target.closest&&e.target.closest(".x")))s.remove()};
if(wire)wire(s);return s}
function topics(){var l=ST&&ST.levels?ST.levels.filter(function(x){return x.id===LVL})[0]:null;return l?l.t:["Topik 1","Topik 2","Topik 3"]}
function levelName(){var l=ST&&ST.levels?ST.levels.filter(function(x){return x.id===LVL})[0]:null;if(l&&l.n)return l.n;return(LV[grp(LVL)]||LV.umum).n}
function load(){
if(LOADING)return Promise.resolve();LOADING=true;
return api("/api/bl/state?lvl="+LVL).then(function(j){
LOADING=false;
if(j.error){ST=null;view('<div class="cr"><h3>Belum bisa dimuat</h3><p>'+esc(j.error)+'</p><button class="btn" id="rt114" type="button">Coba lagi</button></div>');var r=$("rt114");if(r)r.onclick=load;return}
ST=j;OFF=j.now-Date.now();render()})}
function view(h){var m=$("mn114");if(m){m.innerHTML=h;var w=m.querySelectorAll("[data-w]");for(var i=0;i<w.length;i++)w[i].style.width=w[i].getAttribute("data-w")+"%"}}
function open(){
if(ROOT)return;
try{var dr=$("drawer"),sc=$("scrim");if(dr)dr.classList.remove("on");if(sc)sc.classList.remove("on")}catch(e){}
ROOT=document.createElement("div");ROOT.id="bl114";
ROOT.innerHTML='<div class="bg"></div><div class="hd"><button class="ib" id="mb114" type="button" aria-label="Menu">'+IC.menu+'</button><div class="tt"><b>Anderla Belajar</b><span id="lv114"></span></div><div class="cd" id="cdw114"><small id="cdl114">Memuat</small><b id="cd114">--:--:--</b></div></div><div class="mn" id="mn114"></div><div class="tb" id="tb114"></div>';
document.body.appendChild(ROOT);theme();
try{history.pushState({bl:1},"")}catch(e){}
$("mb114").onclick=menu;
$("cdw114").onclick=function(){TAB="ujian";render()};
view('<div class="cr"><p>Memuat...</p></div>');
clearInterval(TM);TM=setInterval(tick,1000);
load()}
function close(){
if(EX.on)return;
clearInterval(TM);if(ROOT){ROOT.remove();ROOT=null}
var s=$("sh114");if(s)s.remove()}
function tick(){
if(!ST||!ROOT)return;
var l=$("cdl114"),c=$("cd114");if(!c)return;
var left=ST.at?ST.at-nowS():0;
var lab={before:"Ujian dimulai dalam",open:"Ujian berakhir dalam",wait:"Pengumuman dalam",done:"Ujian minggu ini selesai"}[ST.phase]||"";
if(l)l.textContent=lab;
c.textContent=ST.phase==="done"?"--":fmt(left);
if(ST.at&&left<=-1500&&!LOADING)load()}
function menu(){
var h='<button class="x" type="button">x</button><h3>Menu belajar</h3><div class="s4">JENJANG</div><div class="lv">';
ORDER.forEach(function(k){h+='<button type="button" data-l="'+k+'" class="'+(k===grp(LVL)?"on":"")+'">'+esc(LV[k].n)+'</button>'});
h+='</div><div class="s5">TOPIK '+esc(levelName().toUpperCase())+'</div>';
topics().forEach(function(t,i){h+='<button class="it" type="button" data-t="'+i+'">'+esc(t)+'</button>'});
h+='<div class="s5">MAU BELAJAR BAGAIMANA?</div><button class="it" type="button" data-g="belajar">Baca materi</button><button class="it" type="button" data-g="kuis">Kuis harian</button><button class="it" type="button" data-g="ujian">Ujian mingguan</button><button class="it" type="button" data-g="peringkat">Peringkat</button><button class="it" type="button" data-g="tanya">Tanya Anderla bebas (kembali ke chat)</button>';
sheet(h,function(s){
s.addEventListener("click",function(e){
var b=e.target.closest("button");if(!b)return;
if(b.getAttribute("data-l")==="smkn"){s.remove();jurusan();return}
if(b.getAttribute("data-l")){LVL=b.getAttribute("data-l");try{localStorage.setItem("bl114_lvl",LVL)}catch(x){}s.remove();theme();load();return}
if(b.getAttribute("data-t")){var t=+b.getAttribute("data-t");s.remove();book([{t:t,n:topics()[t]}],t);return}
var g=b.getAttribute("data-g");
if(g==="tanya"){s.remove();close();return}
if(g){s.remove();TAB=g;render()}})})}
function jurusan(){
if(!window.__BID)window.__BID=BID;
var h='<button class="x" type="button">x</button><h3>Pilih jurusan SMKN</h3><p class="s4">Saat ini baru jurusan TKJ yang tersedia. Jurusan lain segera hadir.</p><input id="jq114" class="jq" type="text" placeholder="Cari jurusan...">';
window.__BID.forEach(function(g){
h+='<div class="jg"><div class="s5">'+esc(String(g[0]).toUpperCase())+'</div>';
g[1].forEach(function(j){
var on=j[0]===66;
h+='<button type="button" class="it jr'+(on?"":" off")+'" data-j="'+j[0]+'" data-n="'+esc(String(j[1]).toLowerCase())+'"><span>'+esc(j[1])+'</span>'+(on?'<em class="rdy">Tersedia</em>':'<em>Segera hadir</em>')+'</button>'});
h+='</div>'});
sheet(h,function(s){
var q=s.querySelector("#jq114");
q.oninput=function(){var v=String(q.value).toLowerCase().trim();
var b=s.querySelectorAll(".jr");for(var i=0;i<b.length;i++){var hit=!v||b[i].getAttribute("data-n").indexOf(v)>=0;if(hit)b[i].classList.remove("hid");else b[i].classList.add("hid")}
var g=s.querySelectorAll(".jg");for(var k=0;k<g.length;k++){var any=g[k].querySelectorAll(".jr:not(.hid)").length>0;if(any)g[k].classList.remove("hid");else g[k].classList.add("hid")}};
s.addEventListener("click",function(e){
var b=e.target.closest?e.target.closest(".jr"):null;if(!b)return;
if(b.classList.contains("off")){modal("Segera hadir","Buku dan kuis untuk jurusan ini sedang disiapkan. Saat ini baru TKJ yang tersedia.",[{t:"Oke"}]);return}
LVL="smkn-tkj";try{localStorage.setItem("bl114_lvl",LVL)}catch(x){}
s.remove();theme();load()})})}
function stat(){
var w=ST.week,pct=Math.min(100,Math.round(w.avg));
var need=ST.minQuiz,ok=w.eligible;
return '<div class="cr hero"><div class="s8">NILAI KUIS MINGGU INI</div><div class="big">'+esc(w.avg)+'<span class="s10"> / 100</span></div><div class="bar"><i class="pb114" data-w="'+pct+'"></i></div><p>'+w.n+' kuis dikerjakan. Syarat ikut ujian: minimal '+need+' kuis dengan rata-rata '+ST.minAvg+'.</p><p><b class="'+(ok?"ok":"no")+'">'+(ok?"Syarat terpenuhi, kamu boleh ikut ujian.":"Syarat belum terpenuhi.")+'</b></p></div>'}
function render(){
if(!ROOT||!ST)return;
$("lv114").textContent="Jenjang "+levelName();
var tb=$("tb114");
var tabs=[["belajar","Belajar",IC.book],["kuis","Kuis",IC.quiz],["ujian","Ujian",IC.exam],["peringkat","Peringkat",IC.rank]];
tb.innerHTML=tabs.map(function(t){return '<button type="button" data-t="'+t[0]+'" class="'+(TAB===t[0]?"on":"")+'">'+t[2]+t[1]+'</button>'}).join("");
tb.onclick=function(e){var b=e.target.closest("button");if(!b)return;TAB=b.getAttribute("data-t");render()};
tick();
if(TAB==="belajar")vBelajar();else if(TAB==="kuis")vKuis();else if(TAB==="ujian")vUjian();else vBoard()}
function vBelajar(){
var h=stat()+'<div class="cr"><h3>Materi minggu ini</h3><p>Baca materinya, lalu kerjakan kuis harian. Jawaban kuis dan ujian diambil dari materi ini.</p></div>';
topics().forEach(function(t,i){h+='<button class="tp" type="button" data-t="'+i+'"><span class="nm">'+(i+1)+'</span><span><b>'+esc(t)+'</b><span>Buka buku materi</span></span></button>'});
h+='<button class="btn g" type="button" id="tn114">Tanya Anderla bebas</button>';
view(h);
$("mn114").onclick=function(e){var b=e.target.closest(".tp");if(b){var t=+b.getAttribute("data-t");book([{t:t,n:topics()[t]}],t);return}if(e.target.id==="tn114")close()}}
function book(list,start){
var cur=start;
function draw(s){
var box=s.querySelector(".bd");box.innerHTML='<p class="s1">Memuat buku...</p>';
api("/api/bl/book?lvl="+LVL+"&topic="+cur).then(function(j){
if(j.error){box.innerHTML='<p class="no">'+esc(j.error)+'</p>';return}
var h='<h3 class="s11">'+esc(j.title)+'</h3>';
j.pages.forEach(function(pg,i){h+='<div class="pg"><h4>HALAMAN '+(i+1)+'</h4>';pg.forEach(function(p){h+='<div class="bp"><i>'+p.n+'</i>'+esc(p.t)+'</div>'});h+='</div>'});
box.innerHTML=h})}
var h='<button class="x" type="button">x</button><h3>Buku materi</h3><div class="tbs">';
list.forEach(function(x){h+='<button type="button" data-t="'+x.t+'" class="'+(x.t===cur?"on":"")+'">'+esc(x.n)+'</button>'});
h+='</div><div class="bd"></div>';
var s=sheet(h,function(s){
s.querySelector(".tbs").onclick=function(e){var b=e.target.closest("button");if(!b)return;cur=+b.getAttribute("data-t");s.querySelectorAll(".tbs button").forEach(function(x){x.classList.toggle("on",x===b)});draw(s)}});
if(EX.on)s.style.zIndex=100003;
draw(s)}
function vKuis(){
var h=stat()+'<div class="cr"><h3>Kuis harian</h3><p>5 soal dari buku materi. Cari paragraf yang ditunjuk petunjuk, lalu salin paragraf lengkapnya sebagai jawaban. Satu kuis per topik per hari.</p></div>';
topics().forEach(function(t,i){h+='<button class="tp" type="button" data-t="'+i+'"><span class="nm">'+(i+1)+'</span><span><b>'+esc(t)+'</b><span>Mulai kuis 5 soal</span></span></button>'});
view(h);
$("mn114").onclick=function(e){var b=e.target.closest(".tp");if(b)startQuiz(+b.getAttribute("data-t"))}}
function startQuiz(t){
view('<div class="cr"><p>Menyiapkan soal...</p></div>');
api("/api/bl/quiz",{lvl:LVL,topic:t}).then(function(j){
if(j.error){view('<div class="cr"><h3>'+(j.done?"Sudah dikerjakan":"Belum bisa")+'</h3><p>'+esc(j.error)+'</p><button class="btn g" type="button" id="bk114">Kembali</button></div>');$("bk114").onclick=render;return}
var h='<div class="cr"><h3>Kuis: '+esc(topics()[t])+'</h3><p>Salin paragraf lengkap sesuai petunjuk.</p><button class="btn g" type="button" id="bo114">Buka buku</button></div>';
j.questions.forEach(function(q,i){h+='<div class="q cr"><span class="n">'+(i+1)+'</span><b>'+esc(q.q)+'</b><div class="clue">'+esc(q.clue)+'</div><textarea data-i="'+i+'" placeholder="Tempel atau ketik paragraf jawaban"></textarea></div>'});
h+='<button class="btn" type="button" id="sd114">Kirim jawaban</button>';
view(h);
$("bo114").onclick=function(){book([{t:t,n:topics()[t]}],t)};
$("sd114").onclick=function(){
var a=[];document.querySelectorAll("#mn114 textarea").forEach(function(x){a.push(x.value)});
$("sd114").disabled=true;
api("/api/bl/quiz",{lvl:LVL,topic:t,answers:a}).then(function(r){
if(r.error){modal("Gagal",r.error,[{t:"Tutup"}]);$("sd114").disabled=false;return}
var h2='<div class="cr hero"><div class="s3">HASIL KUIS</div><div class="big">'+r.score+'</div><p>'+r.ok+' dari '+r.total+' jawaban benar. Rata-rata minggu ini: '+r.week.avg+' ('+r.week.n+' kuis).</p></div>';
r.details.forEach(function(d,i){h2+='<div class="cr"><b class="'+(d.ok?"ok":"no")+'">Soal '+(i+1)+': '+(d.ok?"Benar":"Belum tepat")+'</b>'+(d.ok?"":'<p>Jawaban yang benar:</p><p class="s2">'+esc(d.ans)+'</p>')+'</div>'});
h2+='<button class="btn" type="button" id="dn114">Selesai</button>';
view(h2);$("dn114").onclick=function(){load()}})}})}
function vUjian(){
var h=stat(),ex=ST.exam,p=ST.phase;
h+='<div class="cr"><h3>Ujian mingguan</h3><p>Dibuka Minggu 09.00 sampai 24.00 WITA, dikerjakan kapan saja di rentang itu. Peringkat diumumkan Senin 09.00 WITA. Sertifikat Anderla AI untuk juara 1 sampai 3.</p></div>';
if(ex&&ex.status==="blocked")h+='<div class="cr"><h3 class="no">Kamu dikeluarkan dari ujian minggu ini</h3><p>Kamu keluar dari halaman ujian lebih dari 2 kali. Coba lagi minggu depan.</p></div>';
else if(ex&&ex.status==="done")h+='<div class="cr"><h3 class="ok">Jawaban sudah terkirim</h3><p>Hasil dan peringkat diumumkan Senin 09.00 WITA. Cek tab Peringkat.</p></div>';
else if(p==="open"){
if(ex&&ex.status==="started")h+='<div class="cr"><h3>Ujianmu masih berjalan</h3><p>Masuk lagi dihitung sebagai 1 peringatan. Peringatan sekarang: '+ex.warns+' dari 3.</p><button class="btn" id="go114" type="button">Lanjutkan ujian</button></div>';
else if(!ST.week.eligible)h+='<div class="cr"><h3 class="no">Belum memenuhi syarat</h3><p>Kerjakan kuis harian sampai rata-rata '+ST.minAvg+' dengan minimal '+ST.minQuiz+' kuis. Kuis minggu ini sudah ditutup untuk ujian ini.</p></div>';
else h+=form();
}else if(p==="before")h+='<div class="cr"><h3>Ujian belum dibuka</h3><p>Pastikan nilai rata-rata kuismu minimal '+ST.minAvg+' sebelum Minggu 09.00 WITA.</p></div>';
else if(p==="wait")h+='<div class="cr"><h3>Ujian sudah ditutup</h3><p>Sistem sedang menghitung pemenang. Hasil tampil Senin 09.00 WITA.</p></div>';
view(h);
var g=$("go114");if(g)g.onclick=function(){join(null)};
var f=$("fm114");if(f)f.onclick=function(e){if(e.target.id==="st114")confirmJoin()};
if(f)prefill()}
function form(){
var o="";ORDER.forEach(function(k){var v=k==="smkn"?"smkn-tkj":k;var nm=k==="smkn"?"SMKN - TKJ":LV[k].n;o+='<option value="'+v+'"'+(v===LVL?" selected":"")+'>'+esc(nm)+'</option>'});
return '<div class="cr" id="fm114"><h3>Daftar ujian</h3><p>Isi data berikut. Nama lengkap dan tanggal lahir dipakai untuk sertifikat dan tidak ditampilkan di peringkat. Peringkat hanya menampilkan nama pendek.</p><label>Nama lengkap</label><input id="fn114" type="text" autocomplete="name"><label>Email</label><input id="fe114" type="email" autocomplete="email"><label>Tanggal lahir</label><input id="fd114" type="date"><label>Jenjang</label><select id="fl114">'+o+'</select><button class="btn" id="st114" type="button">Mulai ujian sekarang</button></div>'}
function prefill(){
try{var n=localStorage.getItem("bl114_n");if(n)$("fn114").value=n;var d=localStorage.getItem("bl114_d");if(d)$("fd114").value=d}catch(e){}
try{sb.auth.getSession().then(function(r){var u=r&&r.data&&r.data.session&&r.data.session.user;if(u&&u.email&&$("fe114")&&!$("fe114").value)$("fe114").value=u.email})}catch(e){}}
function confirmJoin(){
var d={name:$("fn114").value,email:$("fe114").value,dob:$("fd114").value,lvl:$("fl114").value};
if(String(d.name).trim().length<3||!d.email||!d.dob){modal("Data belum lengkap","Isi nama lengkap, email, dan tanggal lahir.",[{t:"Oke"}]);return}
try{localStorage.setItem("bl114_n",d.name);localStorage.setItem("bl114_d",d.dob)}catch(e){}
modal("Mulai ujian?","Setelah mulai, kamu tidak boleh keluar dari halaman ujian. Pindah aplikasi, pindah tab, atau menekan kembali dihitung sebagai peringatan. Setelah 3 peringatan kamu dikeluarkan dari ujian minggu ini.",[{t:"Mulai sekarang",f:function(){join(d)}},{t:"Batal",g:1}])}
function join(d){
api("/api/bl/exam/join",d||{lvl:LVL}).then(function(j){
if(j.error){modal("Tidak bisa masuk",j.error,[{t:"Tutup",f:load}]);return}
LVL=j.lvl||LVL;exam(j)})}
function exam(j){
var qs=j.questions,end=Date.now()+j.left,warns=j.warns,ans=[];
EX={on:true,lw:0,fs:false,busy:false,warns:warns};
var x=document.createElement("div");x.id="ex114";
var h='<div class="eh"><b>Ujian '+esc(levelName())+'</b><span class="wn" id="ew114">Peringatan '+warns+'/3</span><span class="tm" id="et114">--:--</span></div><div class="eb"><p class="s9">Salin paragraf lengkap sesuai petunjuk. Jangan keluar dari halaman ini.</p><button class="btn g" type="button" id="eb114">Buka buku materi</button>';
qs.forEach(function(q,i){h+='<div class="q"><span class="n">'+(i+1)+'</span><b>'+esc(q.q)+'</b><div class="clue">'+esc(q.clue)+'</div><textarea data-i="'+i+'" placeholder="Paragraf jawaban"></textarea></div>'});
h+='<button class="btn" type="button" id="es114">Selesai dan kirim</button></div>';
x.innerHTML=h;document.body.appendChild(x);
try{var de=document.documentElement;if(de.requestFullscreen){de.requestFullscreen().then(function(){EX.fs=true}).catch(function(){})}}catch(e){}
try{history.pushState({ex:1},"")}catch(e){}
function setW(n){EX.warns=n;var w=$("ew114");if(w)w.textContent="Peringatan "+n+"/3"}
function blocked(){
EX.on=false;off();try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
x.remove();
modal("Kamu dikeluarkan dari ujian","Kamu sudah 3 kali keluar dari halaman ujian, jadi tidak bisa ikut ujian minggu ini.",[{t:"Tutup",f:load}])}
function warn(why){
if(!EX.on||Date.now()-EX.lw<2500)return null;EX.lw=Date.now();
return api("/api/bl/exam/warn",{},true).then(function(r){
if(r.blocked){blocked();return r}
if(typeof r.warns==="number")setW(r.warns);
return r})}
var pend=null;
function onVis(){
if(!EX.on)return;
if(document.hidden){pend=warn("tab")}
else if(pend){var p=pend;pend=null;p.then(function(r){if(r&&!r.blocked)alert1("Kamu meninggalkan halaman ujian. Peringatan "+(r.warns||EX.warns)+" dari 3.")})}}
function alert1(t){
if(!EX.on||$("md114"))return;
modal("Peringatan",t+" Setelah 3 peringatan kamu dikeluarkan.",[{t:"Kembali ke ujian",f:function(){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().then(function(){EX.fs=true}).catch(function(){})}catch(e){}}}])}
function onFs(){
if(!EX.on||!EX.fs)return;
if(!document.fullscreenElement){EX.fs=false;var p=warn("fs");if(p)p.then(function(r){if(r&&!r.blocked)alert1("Kamu keluar dari layar penuh. Peringatan "+(r.warns||EX.warns)+" dari 3.")})}}
function onPop(){
if(!EX.on)return;
try{history.pushState({ex:1},"")}catch(e){}
var p=warn("back");if(p)p.then(function(r){if(r&&!r.blocked)alert1("Tombol kembali tidak bisa dipakai saat ujian. Peringatan "+(r.warns||EX.warns)+" dari 3.")})}
function onUnload(e){if(EX.on){e.preventDefault();e.returnValue="";return""}}
function off(){document.removeEventListener("visibilitychange",onVis);document.removeEventListener("fullscreenchange",onFs);window.removeEventListener("popstate",onPop);window.removeEventListener("beforeunload",onUnload);clearInterval(EX.t)}
document.addEventListener("visibilitychange",onVis);document.addEventListener("fullscreenchange",onFs);window.addEventListener("popstate",onPop);window.addEventListener("beforeunload",onUnload);
function done(){
EX.on=false;off();try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
x.remove()}
function send(auto){
if(EX.busy)return;EX.busy=true;
var a=[];x.querySelectorAll("textarea").forEach(function(t){a.push(t.value)});
api("/api/bl/exam/submit",{answers:a}).then(function(r){
EX.busy=false;
if(r.error){if(auto||r.__st===403){done();modal("Ujian berakhir",r.error,[{t:"Tutup",f:load}])}else modal("Gagal mengirim",r.error,[{t:"Coba lagi"}]);return}
done();modal("Jawaban terkirim","Hasil dan peringkat diumumkan Senin 09.00 WITA. Cek tab Peringkat.",[{t:"Oke",f:function(){TAB="peringkat";load()}}])})}
$("es114").onclick=function(){modal("Kirim jawaban?","Setelah dikirim, jawaban tidak bisa diubah.",[{t:"Kirim",f:function(){send(false)}},{t:"Periksa lagi",g:1}])};
$("eb114").onclick=function(){book(j.books,j.books[0].t)};
EX.t=setInterval(function(){
var l=end-Date.now();var t=$("et114");
if(t)t.textContent=fmt(l).replace(/^00:/,"");
if(l<=0){clearInterval(EX.t);send(true)}},1000)}
function vBoard(){
view('<div class="cr"><p>Memuat peringkat...</p></div>');
api("/api/bl/board?lvl="+LVL).then(function(j){
if(j.error){view('<div class="cr"><p class="no">'+esc(j.error)+'</p></div>');return}
if(!j.wk){view('<div class="cr"><h3>Belum ada peringkat</h3><p>Peringkat pertama diumumkan Senin 09.00 WITA setelah ujian Minggu.</p></div>');return}
var h='<div class="cr hero"><div class="s3">PERINGKAT MINGGUAN '+esc(levelName().toUpperCase())+'</div><p>Ujian minggu '+esc(j.wk)+'. Diumumkan Senin 09.00 WITA.</p></div>';
if(j.me)h+='<div class="cr"><h3>Peringkat kamu: '+j.me.rank+'</h3><p>Nilai '+j.me.score+'</p>'+(j.me.cert?'<button class="btn" type="button" id="ct114">Lihat sertifikat</button>':'')+'</div>';
if(!j.rows.length)h+='<div class="cr"><p>Belum ada peserta yang menyelesaikan ujian.</p></div>';
else{
var t=j.rows.slice(0,3);
var med=["1","2","3"];
var ord=[t[1],t[0],t[2]],cls=["","p1",""],ix=[1,0,2];
h+='<div class="pod">';
ord.forEach(function(r,k){h+=r?'<div class="'+cls[k]+'"><div class="md">'+med[ix[k]]+'</div><b>'+esc(r.name)+'</b><span>Nilai '+r.score+'</span></div>':'<div></div>'});
h+='</div><div class="s6">100 BESAR</div>';
j.rows.forEach(function(r){h+='<div class="row'+(r.me?" me":"")+'"><span class="rk">'+r.rank+'</span><span class="nm2">'+esc(r.name)+'</span><span class="s7">'+Math.floor(r.sec/60)+" mnt"+'</span><span class="sc">'+r.score+'</span></div>'})}
view(h);
var c=$("ct114");if(c)c.onclick=function(){if(window.__blCert)window.__blCert(j.wk,LVL);else modal("Segera hadir","Fitur sertifikat sedang disiapkan.",[{t:"Oke"}])}})}
window.__blOpen=open;
window.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target.closest('.nav .ni[data-k="learn"]'):null;
if(!t)return;
e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();open()},true);
window.addEventListener("popstate",function(){if(ROOT&&!EX.on&&!$("sh114"))close();else if($("sh114"))$("sh114").remove()});
})();

</script>`);
