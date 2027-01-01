// Mode Belajar
ADDON.push(`<style id="bl68">
.bl68{position:fixed;left:0;right:0;top:0;bottom:0;z-index:9990;display:flex;align-items:flex-end;justify-content:center;background:rgba(2,3,10,.7);opacity:0;transition:opacity .2s}
.bl68.on{opacity:1}
.bl68 .sh{width:min(100%,520px);max-height:88vh;overflow:auto;padding:20px 18px calc(env(safe-area-inset-bottom) + 18px);border-radius:26px 26px 0 0;border:1px solid var(--line);background:#0b0d18;color:var(--fg);transform:translateY(30px);transition:transform .25s}
.bl68.on .sh{transform:none}
[data-theme="light"] .bl68 .sh{background:#fff}
.bl68 h3{font-size:21px;margin:0 0 4px}
.bl68 p{margin:0 0 12px;font-size:13.5px;color:var(--muted)}
.bl68 .lb{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 0 8px}
.bl68 .rw{display:flex;flex-wrap:wrap;gap:8px}
.bl68 .rw button{padding:9px 14px;border-radius:99px;border:1px solid var(--line);background:none;color:var(--fg);font:inherit;font-size:14px;cursor:pointer}
.bl68 .rw button.on{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:transparent;font-weight:700}
.bl68 input{width:100%;padding:13px 14px;border-radius:14px;border:1px solid var(--line);background:transparent;color:var(--fg);font:inherit;font-size:15px;box-sizing:border-box}
.bl68 .gy{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bl68 .gy button{padding:14px 10px;border-radius:16px;border:1px solid var(--line);background:none;color:var(--fg);font:inherit;font-size:14.5px;font-weight:600;cursor:pointer;text-align:left}
.bl68 .gy button small{display:block;font-weight:400;color:var(--muted);font-size:12px;margin-top:3px}
.bl68 .gy button:active{transform:scale(.97)}
.bl68 .tt{display:block;width:100%;margin-top:12px;padding:12px;border:0;background:none;color:var(--muted);font:inherit;cursor:pointer}
</style><script>
(function(){
if(window.__bl68)return;window.__bl68=1;
var JJ=["SD","SMP","SMA","SMK TKJ","Kuliah","Umum"];
var TOP={
"SD":["Perkalian","Pecahan","IPA dasar","Bahasa Indonesia"],
"SMP":["Aljabar","IPA","Bahasa Inggris","IPS"],
"SMA":["Matematika","Fisika","Kimia","Biologi"],
"SMK TKJ":["Jaringan dasar","IP address dan subnetting","Mikrotik","Linux dasar","Keamanan jaringan","Topologi jaringan"],
"Kuliah":["Algoritma","Statistika","Basis data","Kalkulus"],
"Umum":["Bahasa Inggris","Kesehatan dasar","Keuangan pribadi","Public speaking"]};
var jen="SMA",wrap=null;
try{var sv=localStorage.getItem("bl68j");if(sv&&TOP[sv])jen=sv}catch(e){}
function g(i){return document.getElementById(i)}
function tutup(){if(!wrap)return;var w=wrap;wrap=null;w.classList.remove("on");setTimeout(function(){w.remove()},220)}
function kirim(teks){
var q=g("q"),s=g("send");
if(!q||!s)return;
q.value=teks;
q.dispatchEvent(new Event("input",{bubbles:true}));
tutup();
setTimeout(function(){s.click()},120)}
var GAYA=[
["Jelaskan materi","Dari dasar, pakai contoh","Jelaskan materi {t} untuk jenjang {j} dengan bahasa sederhana, langkah demi langkah, beri contoh, lalu tutup dengan satu soal latihan."],
["Latihan soal","5 soal, bahas setelah dijawab","Buat 5 soal latihan {t} untuk jenjang {j}, mulai dari mudah. Tampilkan satu soal saja dulu, tunggu jawabanku, lalu koreksi dan bahas sebelum lanjut ke soal berikutnya."],
["Kuis pilihan ganda","Cek pemahaman cepat","Buat kuis 5 soal pilihan ganda (A sampai D) tentang {t} untuk jenjang {j}. Tampilkan soal satu per satu, tunggu jawabanku, beri skor di akhir dan bahas yang salah."],
["Rangkuman","Poin penting + trik hafal","Buat rangkuman singkat {t} untuk jenjang {j}: poin penting, rumus atau istilah kunci, dan satu trik mudah mengingatnya."]];
function buka(){
if(wrap)return;
var o=document.createElement("div");o.className="bl68";
var h='<div class="sh"><h3>Mode Belajar</h3><p>Pilih jenjang dan topik, lalu Anderla jadi guru yang sabar buatmu.</p><div class="lb">Jenjang</div><div class="rw" id="bj68"></div><div class="lb">Topik atau mata pelajaran</div><input id="bt68" type="text" maxlength="80" placeholder="Contoh: subnetting, pecahan, past tense"><div class="rw" id="bc68" style="margin-top:10px"></div><div class="lb">Mau belajar bagaimana?</div><div class="gy" id="bg68"></div><button type="button" class="tt" id="bx68">Tutup, saya mau tanya bebas</button></div>';
o.innerHTML=h;document.body.appendChild(o);wrap=o;
setTimeout(function(){o.classList.add("on")},10);
o.onclick=function(e){if(e.target===o)tutup()};
g("bx68").onclick=tutup;
function jj(){
var r=g("bj68");r.innerHTML="";
JJ.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;if(x===jen)b.className="on";
b.onclick=function(){jen=x;try{localStorage.setItem("bl68j",x)}catch(e){}jj();cc()};r.appendChild(b)})}
function cc(){
var r=g("bc68");r.innerHTML="";
TOP[jen].forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;
b.onclick=function(){g("bt68").value=x};r.appendChild(b)})}
jj();cc();
var G=g("bg68");
GAYA.forEach(function(a){
var b=document.createElement("button");b.type="button";
b.innerHTML=a[0]+"<small>"+a[1]+"</small>";
b.onclick=function(){
var t=(g("bt68").value||"").trim();
if(!t){g("bt68").focus();g("bt68").placeholder="Isi topik dulu ya";return}
kirim(a[2].replace("{t}",t).replace("{j}",jen))};
G.appendChild(b)})}
var of=window.fetch;
window.fetch=function(u,o){
try{
var tg=g("modeTag");
if(tg&&tg.classList.contains("on")&&String(tg.textContent).indexOf("Belajar")>-1&&String(u).indexOf("/api/chat")>-1&&o&&typeof o.body==="string"){
var b=JSON.parse(o.body);
if(b&&!b.voice&&typeof b.message==="string"&&b.message.indexOf("Jenjang pengguna")<0){
b.message="(Jenjang pengguna: "+jen+". Sesuaikan bahasa dan tingkat kesulitan.) "+b.message;
o=Object.assign({},o,{body:JSON.stringify(b)})}}}catch(e){}
return of.call(this,u,o)};
document.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target.closest(".ni,#modeTag span"):null;
if(!t)return;
if(t.matches&&t.matches(".ni")&&t.getAttribute("data-k")!=="learn")return;
setTimeout(function(){var tg=g("modeTag");if(tg&&tg.classList.contains("on")&&String(tg.textContent).indexOf("Belajar")>-1)buka()},250)});
window.bukaBelajar=buka;
})();
</script>`);

ADDON.push(`<style id="sw68">
  .pn64 .sw,.pn65 .sw{width:50px;height:30px;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);position:relative;cursor:pointer;padding:0;flex:none}
  .pn64 .sw i,.pn65 .sw i{position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#bbb;opacity:1;transform:none;transition:transform .25s,background .25s}
  .pn64 .sw[aria-checked="true"],.pn65 .sw[aria-checked="true"]{background:rgba(255,255,255,.32)}
  .pn64 .sw[aria-checked="true"] i,.pn65 .sw[aria-checked="true"] i{transform:translateX(20px);background:#fff}
  </style>`);

ADDON.push(`<script>
  (function(){
  if(window.__sw68c)return;window.__sw68c=1;
  function g(i){return document.getElementById(i)}
  function sama(){
  var s=g("swAuto"),p=g("prSw");
  if(!s||!p)return;
  var on=s.classList.contains("on")?"true":"false";
  s.setAttribute("aria-checked",on);p.setAttribute("aria-checked",on)}
  document.addEventListener("prf:open",function(){sama();setTimeout(sama,120)});
  var iv=setInterval(function(){
  var p=g("prSw");
  if(!p)return;
  clearInterval(iv);
  p.addEventListener("click",function(){setTimeout(sama,150)});
  sama()},500);
  setTimeout(function(){clearInterval(iv)},15000);
  })();
  </script>`);

ADDON.push(`<script>
    (function(){
    if(window.__ic68d)return;window.__ic68d=1;
    var GEAR='<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>';
    function ganti(){
    var bs=document.querySelectorAll('.prnav button[data-n="set"] svg,.ni[data-k="set"] svg'),n=0;
    for(var i=0;i<bs.length;i++){bs[i].innerHTML=GEAR;n++}
    return n}
    var c=0,iv=setInterval(function(){c++;if(ganti()>0||c>30)clearInterval(iv)},400);
    })();
    </script>`);

ADDON.push(`<style id="mk69">
#vbtn{background:none!important;border:0!important;box-shadow:none!important;animation:hop69 7s ease-in-out infinite!important;width:46px;height:46px;overflow:visible}
#vbtn:active{animation:none!important;transform:scale(.88)}
.m69{position:relative;display:block;width:44px;height:44px;animation:fl69 3.6s ease-in-out infinite;pointer-events:none}
.m69 img{width:100%;height:100%;display:block;filter:drop-shadow(0 0 6px rgba(110,150,255,.6))}
.m69 i{position:absolute;top:48.6%;width:9.2%;height:12.8%;background:#05060f;border-radius:50%;transform:scaleY(0);animation:bk69 4.2s infinite}
.m69 .e1{left:34%}.m69 .e2{left:57.8%}
@keyframes fl69{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-3px) rotate(3deg)}}
@keyframes bk69{0%,90%,100%{transform:scaleY(0)}93%,96%{transform:scaleY(1)}}
@keyframes hop69{0%,84%,100%{transform:translateY(0) scale(1)}88%{transform:translateY(-9px) scale(1.1)}92%{transform:translateY(0) scale(1)}95%{transform:translateY(-4px) scale(1.04)}}
.prnav .mid{background-color:transparent!important;background-size:100% 100%!important;border:0!important;box-shadow:none!important;animation:fl69 3.6s ease-in-out infinite}
.bb69{position:fixed;z-index:9980;padding:9px 14px;border-radius:16px;background:#fff;color:#0a0c12;font-size:14px;font-weight:700;box-shadow:0 6px 22px rgba(0,0,0,.4);opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s;pointer-events:none;white-space:nowrap}
.bb69.on{opacity:1;transform:none}
.bb69:after{content:"";position:absolute;right:18px;bottom:-6px;width:12px;height:12px;background:#fff;transform:rotate(45deg)}
@media (prefers-reduced-motion:reduce){#vbtn,.m69,.m69 i,.prnav .mid{animation:none!important}}
</style><script>
(function(){
if(window.__mk69)return;window.__mk69=1;
var D="data:image/webp;base64,"
+"UklGRrgoAABXRUJQVlA4WAoAAAAQAAAAjwAAjwAAQUxQSLUQAAAB36e4bdso0v5752zfEZHBdyQXmZCFhMNIUsMGHok3edR/wUKpIaL/E2BmFt"
+"3u7mc2swh3gu7J2ywi9iavXIu0ighMwlq/oQCScinz4y6FhE2S1967NJNwX3l24yHJ3QE0QgplSu64G4BKopT846bqG/oMPkoA6hz4n5KqDgnn"
+"wqOGRVIDIyIeY3c/Mns+8VjpY/fFUNC2DZPwh70/BBExAQCyadqxWdhGxUEciAvg+AsTVlwAeqBAh2bGY8y2bSmSJOncJ6IGDsFYzMzMVf/fzM"
+"ydHBEVbqyqInIHZs5eNIuICfBk27Zs23Yb1XbgIwUIIwfIf3IQBcg4nNsDc66193nIQERMALdfnG8B5ne3QASBjIRtgzEY/46RFAIliJAwCkFz"
+"s91sYyP0O0JERFIouoxS7nKXIzqaWt/vSqm1FruhQBK646RQkENK8+OT+4+fPLt3/8GDeU6ZVtpmtVwtXp198L+L9RjWfli6uyRFjhRpMjl59O"
+"Ljzz/x9MHxnCvsVx+883/vx3qDAiRAunsCKVKKnOfPv/TsSX6cAJq9J4OwQUgB8OXPPGT5YVHCQgjpjgmlSU7T2Sc/+fj0rJTSbIS4uMW+bXHy"
+"sS9/90v32nY9Uo0Q6A5RRM7H9x584pvf+7d/Yf8r+Skf5u2mv+H/fzxvVsVyCITuBEkxmc9OXnz5Oz/+3In/WUXI8xiEdZybv51//OmJx6YU7E"
+"t3QKScjx4++covfv0CV8lzD/NpN6yRnn3m8evXSWBx+yWlyfz+J379ve++pCC5Tnux6ZN7ILUa83uTaYzCBiTdHhE5x/T089/7+X2KxPlz5u2+"
+"IadDLY5+/on312LvVouYHp9++zffvt+qJKzL7CHf3SEjRJ19/ocvFnIzGHRLlCOffvzT3/i4m4Q4ODlLuj2OPtsXyO3hd76ij2qzsdBtkJjMnn"
+"77F5+mIBAYYWHkOmPk+u4u7SG19vL7LzdnUc0tVcpHD17+69/9b1HOJPPFoBeL7GIE/ekf/uvevUToEtJN6dKLH536Uxk7kMfqzZnocj7IGbSf"
+"z35tPulCEroAN1LKpyea1+Koh5f5NOebl1EXjenT09SFZM4V6NokEtMXX8TctzyvG30gCjLEXjC01LpPPdtD+DxfGyKnRw1rr5jnn7yody8flh"
+"2OeW486rpkMIeFrskm6unpA8Thysv0NC/qFRlCHdRNCI4f1RHA5/iagGPnUi/ApSOvK5TP83aidpTYV59C9qFrt+uySznERcvZU5dEuU+XmN68"
+"z7ndtNi2boJAa+of2DbmjFzznDMdtXpCn+XcDiPH2NCv2a31Q5Z7npSH3uzynNdZl0bJTQfsXhuo35Hc1LajQYxQ5exQDzqnCt26jGByRu3Vm7"
+"N5aax+BdHvPlqnvbnN6+q2LtYQ5Mx9wlzzcp43i2Xz1C/IePGmNkDu+WIlyHNzz32yBpPn7YX54HWuqO9B7P79XwKfM19OEKmOl5c5m3ueQ3VL"
+"u3+qq/yqFMuxcE7Z117GjrrluosdeR2xAyiLVz/S1wLanw1h4T1e7EUF1ZHHdNExL3Lu6bqHFn/9938782VJoaf//oOMqSd7el/eVhRGc885mC"
+"4hCIz/YtoCdDWQ0vjkvxuakO9GCL2IQfM65wjWYWoIy2mx1ZVJqO8f/+x2uodeYZNexTxnxHJOPg3JiJZOOllcqYmcj+dsFN6xdxXKY66FXHOf"
+"b+YqHM8eBVcjW/X5C2G47HbvsqO8roKKBHke+szCBzz9ZFVcCbhu7icT5m1d7h3/9+cuTDsaOrn5UtltOdyTnHl/2+Wvv9vQi0cJRJ56KNYVtN"
+"p3yYztsqdz839yHcFabzoQgO+ldRPtMtSyqCdCkPYRpr+eXIfl9Q4CH/u2E/KhRHlfU7PffHHjZ7E3e9My2iXWkeeN9UapIubfmSbcB4T7/3bi"
+"6veHFnrzu3k92yyfBkJffq7Gh1IM21cd6AJ7t8HmN6vvdNy39WJylfz8B/MxeofS6m3pzNWPfNhH6CvnkHx6GcTsG8+H2DuR32zmQnujfTKqDz"
+"6sS704e2hasD6Y+6e+VLTthUjp/88mnJuxPQySX813n84ur/dCfvj5If54rUj/vewM2Hd/FvStoo7qFd0yl95oCiSOv7ZLe4fSv60SIB570ZBP"
+"97A8d9C71/ts7gJN3r4uyBdx/OsQXDDX5R4j6zaPoZuQr64jWO+6ydP2TpG4oEj/b4EODB05WwhynddZL6QvfL1aCXDM/tMhnSOk+CDrIPN+yY"
+"fzcsms4573+2gPc8++NXvXOeFzBLNVsrjhC5mXQb1IX5PJy6My5hDnKsbZEAaw0H5vzpxhRPAi39yD2wgQU7lLcR5adZWD8nG39SKjBSH33OuW"
+"D9eBbo97OD9/cRRZh2yWXQgQkM267Tbr6eO8qrLbh4Me9goE0vHLJyHkPZTy7B9nmKZ5nMdgumRiWu75vBcj7OFtl2H/+OXP3p9nAQglTX7mMW"
+"87JufkMfP9XfI830MYfj75qaf3pinYl4+OPC96ujYxeZ31rYY8TowwehVmrsff+e6zSdaerCPu+W6Yz9u3zjxOMDTozcshjh8/6IKDmuRmzAjr"
+"A0wP001fy9vcB1le7wgz8tFpjhAg5WiC5Nt5OTp+f5cRdnk/CDnT6UQS+xGpQM7RerOQ+1zXrw3GHyHYZT01JZQf55kQBxVdRZ7neVge53m3Pt"
+"uluWaQ3McLwdxV1jUkQICDtq3LX3JPfYDxhw62oyfsxWweR9kUxMFwC0TOvtXT3KdBT2OWs1tDevG2nB3ksUYIsOxswXb8ZYdRdJnNGUMWJt/O"
+"5HE1hgBEc+LMl7MudcuOc6YIY1ZM5jGf7o3ksa0Gew8RrR4j+2Qh5HUUpVUdGxbkcS9mO+b7pR+b94xKYCSf5vGyCZF7ysMgggxDB0U+7oVqcW"
+"uARRuzDfP1MV/MY7eEEOxG8rvbcEENQGhwdu2oN+2WbAhdwo7pyBnyPMz8vEjso4paW/Ee2FVGNthlx+vcQ84WBkH78dgN8z7X3erYQCutcVge"
+"BCPMfTt62pFgMddBFz8h5IxBb+h4nLMOwsIHcOWe+w4dH+ZxzTW2JXPmw8t17Phwxzkc1eA9N3zJN9exUtHNoKEZRTnDeuo297AXr4ex1WoAyx"
+"4vL3uR6zDf7jSs4yw7UIdNmC9ulyobwDjKTvTizLzenEuTvaGYlh7M+5mvbwzGKnHQznU17LZdPs3bfDgYyxl5P+duMcJ2uQ5npbXzUD3s8nYf"
+"jVz30Sy73PdiznV7v6OgtmvV3rMTpd8JiYM95H15O6oH7H9Lrru8DUmvdtSB9yjFWRIHxzquw6ADuu1piG458zY2HXPuHdK2V59KVr/pJolDpX"
+"lYgM3F5zkzdhsydhvKD/l+5X1vDCAtIkcWB2vphrPGpcMuLzvOue6Iknx1l6heXXcYBPJiFq075FZL/7oKfDF5mVQY2zDXrZNgdqvbWSKfzvu6"
+"iEnOh3Crm1dDGOxXj3NNznnchQciZmM+Lef2Qr0wwyblrHTASKv/XorLd+lIJ/XEmCIRg3nd1Tn3EXIOhB2bIacsHbIqiyW61HYMJmexpzErKd"
+"eGvfrrvt0dzVIcAue02mBJ7E0dHXn7gpki1+GPemp6E8O+ovJenEyTzpGVFr8dMOblUDD0rRHRbSZZFm5DHqNXEjjO3s3ziwDd9oOVAPWUl0MP"
+"c052zE/kHEaeu8zbUN4GGL9+W5QkzpVi+947xtj36xjMOf4sJfeZazrksct8W+XVchIXI9YfvTMK9J3N4zBYs01ZL4ZYOZORX1f/ZjWLTj4PYv"
+"nB/2+48uwhgzHjzx8/P4Oyy4/IgiD6FZu2+u3bI0Vwof71uwt8gb17/zCWP/+7/oYlbcNPrm/kui9srv3rV2fz4MJ2v3z3f3ppb9t8uO0hjNlk"
+"5loYC1N0y+N8sS56/c5qnXUxiNzNn6ER9GaWbvcx9x0LmfNPEl2eh96MnIIjTU+Oc6BLqCN9MpO33X5z7iPPE/J2QT7MOYiudSfHyVwyIvL86Z"
+"yzB5l+xcLQZOSLQ16P5Bp0FHIOXYaY5u7kfj5UDH22Pvj1aQi9GJbnbk4tpZlLN6U0Ozm93Iesd7+53izrcubr09wRdghdxq5oPnv6CsuvD821"
+"yzzH8uEelnPwNokU4tJ2LfXo5L8++CserzM0Yfl0nmOQ1GilgS5FrW1I/Id9kP3VTL49r+eSwmMrlSutdN1s+jQQ1tNfdhn59si8zWGP696p2V"
+"chMOlo9vgoENe9L/zynO3oYgdSXS7XYy31SkCKGDvN7lsStk9Gr7rtyGTozehynTPnkCTaurrvm8HfEKY1SM8miHm5bmdvrvPFHgY9zXVyxn6/"
+"a20oXL3tJCUezq1eoVve7sheLXIf5G2mYcm+E6WMxc26IkxrY57MH4Z8Qp89fpQX2cNy5rEF1OK614z0JexWmqsfTJFtWZizvdlu7MjyfuRtWy"
+"NkwLBerrbb3W5sXL1ohmKf3huK5iDXnt7veJyw7GlBkMcxbnbbzXYotRp0VdCam1udppq4aKQj394nk7MxWVBOsz82cs6TLnHdrTnnWXRqe75o"
+"OWNd9jCal83xfuScMBLYU1EnkxQh7Gux3RRuGrP2Ksgug5Adc1+3M9YbhszEtiTGSLGuqQtuoO02lrTLvc1Fp0I3OtqDnvJ6dAQ57dKPZ316kG"
+"kIXR+2t9v1q9hNhHVE5Qwdj7vYQ17P2bxXHRbbxapXhG9Oc8SD1hYNyb01KEM3zMt8ODLXENx2rXrYDmPjxro201LpF+G/QQ9KtdR8vI7XI8s7"
+"GGu/K3WsNti+GXJrOKXdui3++UcQ5SxWdunp7YhBzPv/aeNuGPthtDE3uVoR28W4S9OJJQkQ3rsG1VfmzMMlhzdbishdLha6SYbqvq9jGaddAh"
+"BCF9DhmhHLWu7lqov0i1cFoovJrGvG3GSJ1mor1W5pkgSIy7cjL4PSgeWibbOoRWObRZ5Hxtxw262Om93Qr7fjbCoOSr1Jh1DHx8vL2i+3pVF1"
+"dOxQDm6lSz/utsPYk6aBOBi67ZW3PeXZw3rVj7JynqfJJIlb4la22/VyXUvOOQ6pdLzMy150XlTbdrvalebuQZfd5RC31nUch3Gk9bVT6BD07m"
+"2SijCwx37bF6slpTTrUgpxa+1Wx6GU9eLsrBGkkDM69RHlzL3WNpth3fdHadJ1Kboc3HKhnEyn08m0tKacBBb7lgMjC59n5D0ZaG3o3w55N2a/"
+"7vvB1Q3dNiClRjRF2vX9cHo0y8LeE4CwjMDowEETuOy2/eZMefTsZDWMRUbcgZKsREvqh9Wi5KP5g9kkiX2Z8y0AC2uv7vrVLpVacxvmU01qsY"
+"24Ky33tY7jatlKTnkyn01nXQhjnyMwAtFqG9dlLAtP6eMkPJnmaFjCd4Vsl+Y2DjWPCzeV2qXpfD7NqUsCybBXXftlX+qA85C97Y5SnqQ8zykw"
+"d6qE3cZ+cAwls3MotTaZptxlUlYCXDe70lqtGj1va89pk26eU5dTiDvYdmulL6ludtF6FYUIuylaDZVQjZxqTD2YnabzbjIhT6c5CXFnu5RS+o"
+"ZrKWMrLbIqltxcHJPcxsiRInKapDxJkVBI3O0ipRy5yzkmXSRSTkm4ueJx3JU6tjaW0pqNEb8DJYkIRURCEEom1GqrjQa12s0GML8bBSCQJEAI"
+"pObWLMAGOPC7VOyLfbFvMJjf8cKAzJ/uAQBWUDgg3BcAADBOAJ0BKpAAkAA+cSqRRiSioaE1uizokA4JbADGeh9cvnnmX4QHcsBjiTys+jvOV/"
+"r/Un+lvYA54PmM/dL1nv+L6uP8F6g39r/zPWa+gp5cP7yfCJ/bv+96Vv/////uAf//1AOFO/uHoQ8TPy3hD+O/P/5P+3/ur/evbxzD2m/yr76/"
+"w/M7/l+HvyR/yPUC/I/6F/tPS2gg6b+gX7l/af+r4gH+F6RfZf/fe4B+sf/M8rPwrvQfYD/pn99/5n989iT/y/zfoJ/Rv8x/5f8z8BX80/sv/Q"
+"/xHts+yr9rv//7vX7ZO0jv+Ni78te7kob/JgryMTkxG1Ft37BQrymzALTH4Pc1m01hFqPA/JpqV/Bdl8jM+19w9RXHP6nLDElzC0pJ5mk+Ti06"
+"+Ur10rgrAt20kTMrtsQgmnfsxxth6FpyUw6m6RVBAe5v/6TYPdK4CmYa0uaE5HvX8DUXDmMC8bEuZoDNeiIqpZw5eZGTHYeMI7Uay574X/qXoI"
+"Gsp4dtwOrCC99TjftRuO1nNu24be9hbxwyKb43vbp0P/Wk93O14sKK7UI/VnHP0PsFOHDeNcvAh/PmaipzZdYndTffizX9zSyVR2FCaL1N+Z5N"
+"Qx0uRCaJRxHcI90wFkp9PMfglU1EwPEe9ciAfU1hSOsxxVaPWCTiPqB/8Hviu37ZYAqrD4DusyOg1QBrLauHPHuOdOJQ6Y3L6059mGlfVkTIFT"
+"rYAwKNEBpUMj9WoJWzOzoHRgLqM4mOwGG+c5Z+eK4aI0RYqQgiAdiwfTeSpD2obLQJpancvPLt7YLNQkn5uz32TOR7g8VSjQPfFuwTUrE6JP23"
+"mX+mcVGIGQAA/v58lGoHxHqo76cVQqRbX/mTJHh5wLY6IgQ/H/2nFob9ShZ/QBAR6SWedljyww7qim0ZU/ljlYrdM6HYRKseQ/FKxij0n1j9Es"
+"aVS+XBaXZYULvXdEs+kAjX/gcEVZrHQpEH4eWik5MnDPMUUrIMGUM5SbzkxihRJBYR14f9JS73AclUdtOMEI/NvC3pXdgse0BZJ3w18KceYmmq"
+"2ug7otEfXwddIOm6Lljv80LvFgsE4RRIaRYv3qqGwTaMMncJ8+OoppHjo62cRs7ZcUKdQt9jO4jDFzg8mj+bnvSZm6iM5j80BnV3JbqlTg+3rY"
+"zYXdX+Alc69I5XHvc07IuksmPH7x8fZvARAzQTkdpEa9/ioeEawQr697ShJAXsL3/Ni2hhLiUMmiatY4cGD3HtrVKY9hJ9oVxy1jQcav442D/H"
+"qqPZayuxXLxon2vFigVIcA4ObyONZLqQNgaOxAlKONaVsuFwl22kd4PQvGYve9tBVXp37fncgR+p/1r2DzJUYwQDfYiw0N8lohKbtoxB95TbQ8"
+"LpuJWJgEHPtIWm3oZoBTM+jDW0WzsWmPpeUjKR/EEmtO0Fg2ArdaETPTdguiuisfYWoay+cbmwg5XxfUCB0QfRvuCD21PdnHiqltuGhciOQAEt"
+"IUDCZbIFVpDvZNFTyWrD27L68IqNPoUDRnRkfBHkjVSgzbn/ya7xeKke0JHVImzdadbjK3a9/dLraXhL9ocv27erl7gnDwnRB3E4hHwim5NicW"
+"EznLKeoe5hI/tlGrJJfoeEaAXLmI3had6iDukllIucVDyGbw7n/k/Rx/085Q/d512HzH6j2Aa5IAElBC520NQv+KV/FPYC0ZaQTYF1BSSOq4L8"
+"Q66e2VzuHV2WWBIOI1+DvNJw3sTwKCso0DpukHi5kzYGUOU/Jj2Dp1V3I8B6KwfCxSTGt4vDrm+SqPTM0IQiA+o2jA02l9XfKXWmcZI3NzEnhN"
+"u/oQg+sJKYg2lN29WdmNZLNTjIOe5VbHq+UjCwUA2/pxIk2cuWUBahHJRb7UGFiz/9oEgg3q9eFucz1wtelGVgObgwt3gvWAZrW49t4DwE/Nxx"
+"uhh9er3YjaqZCoL3tejZ+R49kPPipa9y6JGwcXunG1KMAdhtPHif8LP61gY60RIZINL+LY5sNHpW29MJaKtAU+BInZ0y3XAYbI73609JsWbOO7"
+"QG8STkWcEsmycaY1OLELeGqKQ8dyelab9PkfesssIYoKc4EHTjmjqP+2LpKlfEL01FZ0O9TkQmJaMdshl3F5IAvfWUoAjgDs8OVpwFPfgZXn0k"
+"9dsOcUG0vHe1Btqa08lkNAMALuWtiq/x17K9JxFjqn8L7d8RJZCqwI8g2E+K0QLq3DTbBl8mVSFHTCDg1qY3gngXoYVPQu5kGbHhyGvF+BMMMA"
+"qnb0Mbq7iSD1pxZMwHj1I9TqxByVDoOXcb7rjxhRE0MH5GASyQDVey2yP5jo0MelgP3qE5s/QvfWuAL/NouE5QS/zNePw2Va/hUQauoCfcx48T"
+"4uF8O/2xI9F7/tYA86I7ra4FhucnzPjghwvABAD8obnrPnohRMocz12n1EUbtD4skaGzTauZkkA9kzbz6RjGYVf10ZvOoKJmYT46/IfLOyGKLO"
+"suUx5yPBc322Gg588UUKW6UbrZHZErC2nO/Ku3Wg/O1E3hA/oO5a48shPgrlM4cbl4PzkAD0QTmyCNXDve44ZXsf3t3sJ8iEKfxLLDNRSkvtBd"
+"/TFwT+iCMRLEz7VhymwfbtrrDN0KxEC5AsUqUm6urK2S30GtU01x9uIsB4rVrqLvhelb6Tk2Yh5PdYTFgDOAg+HZIKm0FY0Tzb4KQaOZHr+VTN"
+"SYtPjmMjgOx8mt8Gqyfo/FzO1+/hcxDFRoKcrt0HhbAW4pLnp82U29QrADP8Haj7ouE0LvSkStcbnye64/YmS48rT91nR28DWpW8jkGordfXN1"
+"2r/q8b6C7QDkKpiVTPVu8PQOOHMzpGWSVWcKO2fKVlX0qtD7VXKD0urt1txAwf6v4t7jlki8BfTXDUCH6C35wYbee9OsV+qOk9XlBFMCw1FfuP"
+"2yBE7AfhCvrNeXntg3CIyp487G7yQmV38TkrwXhbKofRX2OE72IBtinvEMT8BztK+cbrxcWx7nYcMfom2sKMeBfO/m7YpXjP/35ZZUw2rY8E2/"
+"H4jIGjbqdA9FVW1weFiLK7xr9Y4FjWLIerWhO55Pw9JkDmSqWQ213ie3fjXrutRURq29Z9wZRFGaHQBtfmqswftB/G/sfdk694b34BWm8I/q/T"
+"Pn0wMmcIsw/+Y4cEaoHtBsQq2JwTYw6sWgX/eu4WiDi/Z4QeyhM1B9tn2pCnPptm2icrQEskxQ62JgH/eiPOROo/2G4aZFNWZX//VYLtAjjZNI"
+"kZbwMVJ1lp2e0wOx9x+GYCNoO9zNiL6hDUW61eks0cWJOSVi9cIxbYQlPFDN9YNoUZsFAE2UKzmQH1DV0pQn9mb2APavPpbUZBLZcNLc3mpNUy"
+"F/ZfSN/sU1Y/ioWjIBjleQPR/49QClJQdgiOpb1+OamkDa5jecFZLFVqeJSsaiLK87Wt8YHJH10rY6aE1HXz/l3z9AsEFSE4Pm3MBa76N97kJ1"
+"545Ksf0EyLvynjfe8rre6Xm3Fm3RdtVfnlaAjgXIhc59XXErvl1V+7h5U49zAlQwyUVt+TPXfGL1c3TrSCFXO0ysft+tLJSBbojyFSoROQm4IV"
+"C7vzVZgf8TRN1Tdx7HN7EsTpuJpIjvIRfajGsfz/AeGyEgpfLQ9rTytqlIQZJ7onv/rBM9C6NXrN9G8rfbW5YLenDtNoi3ILAywwabEbKNMDIg"
+"T7nt3YHcULUTzuA9m+vkY1/AnTFmH2Sp8eDrpWtlpIJ0FspO8nJD+BHhOs7rHQmwpy3DKoMyC2SRn9djjgkUFKpoqrGWsIfwffr3+bTvVFo5TJ"
+"dpVYp3JLFS5Af1/kt5/SfM60nd47vQ9GYlqYn75RW37LIZ/irGQ5oG0tt75GzuM5Y12NsQ21k35y3JTHH4fY2U1i8gom6XuG26mouqdkSfMdow"
+"g8uxLRxZeuBUiJNW5+UzrrI4kpNhCw3zltZKBB/uXgEJAE+9Lw20pEb8k11q7pIPm213Osps2FP4DyVtLZHq1PAf7DSPzW0L7BGZ3ZPHSEY1KZ"
+"/z+D6zq4+5nuwdguIdRH6UNb1VViGj8UVSKgLkdX0x8mVoibh3kNiwbp0Bmhp0Aj7qyo4D0Suj3B9NJrj+Wiaqc8YhMHCp0nFCiEaPyM6BraK2"
+"o6BPRrAmICLxy+1Or85iLbdZsui5M/Ye4hNrxv8L/g5ZmRhr0Qp54LSyD1pRCxbu7+nf1U1BAa6AzCVLn3bxADAex7GsfrFuMfxcQlehJ2YXnb"
+"JbnoZG1zF+uNhbxSK3mw3/lpXYl9hFmrpE3ffGIbL6+0Zp+ZK8mCuiohtn31t7Y/fr8kmUxjtxKTE9WBr4R88iP/T2oHOYvn5nJhTjtE1muFXB"
+"89kdHn2J1B0lkyDwza1sC5ZI/86BatWJug+fg0uJi+dUKpi/tn8Wg4Rj1pN6mfjQzm1FPp2drTVakhqDMHdLAQsnQjMwWVpihGxHTs+I0of/Ns"
+"cJ6IniRNB3tHtrwpeIuXB8q6EBv6nRA6mjyxP0PBfXPqjvsZpUuEySHt4zypL/zXXEfPh2Kt8LbPNpEN/W+Mw15cPv6azKarpqG3b7jdmTfPVK"
+"zHAJDTy96DZxAPapm3ycKcWy2HBDHluOVWpbCt6UdvpWxeqd7kHV+vqjOB4XnpoVYVBDYDJh9KYI1i/P+S4uvLpC4Q1cYLCdr8+q+GhClaionv"
+"4vr/LkpsmUR1t4vHdR8CdGoFVoO8jKhORqBbMcIUmvxej2UEPSFiutHcQb2Vypgsx2+ublb0+x+9nmCeZA3U38+skplyIl4RIfgGzJymru5SjT"
+"xwa0p1ijTkRoG0zbkpntNr9OEMW0yURBBzz968TEwqYQutieUn+tQiajh7cEoDq1amCl/UmpDrIRXnm8+6xC0y8VfxEfz6AYVHWXU8DDVceQ94"
+"uzHybVwRiw/IuF+lAtiBF0f5CxIQ//kuZgLO7MHdiRE3aX32WNUwhmPXF3RA9Ja/v/TNe3aE1tqMEtfecA9gUgBYeOU1MXndVwSTibP1FG0de3"
+"E9BlyHXGVffFoysS2Hr4KfRWDRMzM9iW986tgblAyOxFzT+SI4uFHylh26nhL4tgUWfTxQV+VHRF+CXb83z2ArGfuWkQkYfphLcHX2edFOoKVB"
+"I1NXdEogTvLnAy2ZhmtmJKBoxBMrrY9xzm8jdLQH4LuXZJi916vb/8F7V4Il2PRFZS1S5ny+ibFTSvqxLXllPMudOb602vVZL/h6MGUffFZPAy"
+"t6dwJcmA7LRK6AQevQCfiCjHJqJV3Zy0gJ0nn8b0MbYQ00sGvOI3RQxbl7A/SQo6PbV+mPQf/hUNa/Z3EBMcDRbp5/E3f+KKguOWrT8LC8y/Zj"
+"mWnpllsVvS0RJuZhFYzBokWGwy4yzLoqL6PtZG0/WkjvXoSS0+BBrM8RQ8VpfztvVfaurCDF55BwLtXSqrbv6rTP2sDnsQ6K5A2bnKoGRFbwNO"
+"FXGlC6o5En36+Bb7OtlKG8XxZuds7xpoa0qf7Hdf/Hhih7iDBYR/c7ih02BQ5z5s+uUwXYFYcWSjjTA8N0xhV7asq/UNWvHfuDt8l8+85IpIVf"
+"tjG52fSre9l8FT3RUNqRMD0QcVI0btxYxfAS4ZJasEhbeVUX9GGZ5RwSOmuTAmdwQsceUXy9zFT3kZ2W8TKGNcDvtzgecXAfeBmbQShhNzTMeu"
+"8TBuNdFmKOZACYtc45P9umRPSZE1KBRlJFlo0f2afJvHhj8dFk7NHfnONO1z7Li0dhwQsQfAeTvfPbLWqui/d8lpqPEAyueDBrk9AAFYPDi5Zi"
+"esNGplyBJvxIaUHE4oywNForKlOY1slnTJTMoVmV9uq/pBphfzjAXnIG9ZnoBq0kmSIOE/M/m6brEZEIWIAl0Oj9s/rU/p3qw4IIc2kWSsTlyZ"
+"anX1SAQ1+lGoHaBcVaB7x8zDAx6oOihBr8ajEF5Xd7PeKtS3utJe5IheSvUzG5nWXsWm/ZO6HoCyhUlIM5XDvafjbHNKiwBJudmnIBcjERowqA"
+"Qro19TrQX2ewoMz/u58TFD1Dp030ltTQAi8Stz1CFnVxIaLpK2kP+vJSnVMsys+ohpDaUx7jIstV/QpFRpL5+zxj5NMZmr3BGKoa5vaKslVCbN"
+"aB29ugQ9dlm8Qtu1g12/BNfSOgignw+hM6tgTs+OkehCgK9BXcDLuDH94JKC6RHHaex5z3Sy0OVP8I6isZaABa9DbIuqd92ZGii+jgeuNylJ9l"
+"i0jOqtmSBWSk0oMd72mFLY1qdiBX2in0gbQuWhXfzvrrIBV8+0lUHQLJs5OU+bh/nDMI1mM+6FcnYiIVXkf67UzFSXssJbyD8ixJj2Wpk+OBIf"
+"jRlabmaaknPIQOih8Rgfy/zXlH/Q9qM0iNzXUh2X8NRyYlfKbaSQ9r/b1p0Ij+yrulZbWrn6qKmilTaNZUOUkL2JxaNtUgUvf8Td7/LR3KYty8"
+"csuHaHR4JipogK2d85pQGUscaC7pv0vtSWJaXAIegLrl1pES0dC1+uaIKbm6Mi81EIONndMZ8CV+PUPTiGdVJCKpDKKBkzcWHtkbWVcrMrn149"
+"ZCfcACI3U4pLPr5ZTEAwG/o5t8QESCJdC9fYZw0QuK6T4tP3/vnAA8HjJmAKQLAmbAVPYSbeJT5H3GeDK2D19pJLkp38tgNKLtlQhZ5WVt17IG"
+"GoyUorl901HdfcMbRodyIaNEFCj+LAZVr0X3m77XNcrAW1y8khAvt7BdsV+v2C+n/5LvqujaHW+7Qb7JKwlh7YdHXvS7gQog0B3qYzEUku/01f"
+"oeVDsm0iEVeygmOa6Hx3Hr8CA1PJN6xUFBBkLcvZgagaNIeptCqykCDpFgzxbjk6ZOQYcp5zC8dGjytlEDd1RWC7QeDHszOQdqbNoOwOgFY+8D"
+"vPgYIKIZluyasnxDJFkiJlV/YJkgCL6cKUGsMOZrR8hcMecpo0vNU/sv91bBxw7V1/oXWEoW0yr9YrcQWUlZ1ibd9lFg+9EzZJq4V9+yxdb5rt"
+"mThVt44QDVYsKNHDOspn9Cw9VnTIeadOyZ/twGzFslYH06GCdxQwuoDD2LlybveF4Mqe0/PplDAiqT4OrLjdvQi2CewkdEgRxgQKrcJGRiAOUp"
+"Ccy/pMNpwLGa1CNWTUReIAYavaMMhMSKCkSyITRHBJom9t5UjGxWZ39QC0PnTtZtBfhA8TKFppX46RVha60rsd6MtWWYwbnEsTCUKqHrhhBETK"
+"FwqaCQcL38arhuMNLhU9IRLVdKeY16tqRYambpq9GA99wozLzLn96i2icb919bNHqlouSM/JAyn0iSt+MV9DaWHXyBF0sEGMZ7Ym9CHhzsIS9R"
+"MOH9+kGNzYw+hXBIKq7zKWctJVDqHa4lKijhm9iBMOFa684XLkGEa/HtUD57e22AOP10kfcQxlt/pYff+tEBrCi8jcx4O8X6qCuQA0bgn6e35U"
+"gvwekZZ71jkifC4hY7CGV0JNGj0ogstVJ8Z7t7ollofAL6LTvY9TaoxQ8GdgtDdEFTOd5EfnR6gAD1ObumQb3Q7nVmBXJziyhs2N8MOj6dSd1m"
+"SWtjHLBO7lf0fa9M2kysqQsaI8MbnoL3ZMEAvabaORJfPoYVy8wvdlsDqBNkLLoWfHdjix/kkLuU1wNPnimKp+5InWjuX6SaL1EA7q4GyCN3su"
+"JtR9OYm2EZ3CZZ1dFgnpLRlZ0BOUkfgyZ8990p8HNCZYCpd2HnXYZZ/6NYTt68yTWlh1JEZIX7Jtc1jXMDuYuBb7CdrRdTPDgE2lmadPrhI+C8"
+"DqiLRr2LKOCnA/wnFTXhLUamX+4+kIVSr+CtgzGgrGhZ6tXo43r0IU2WeU7ugokBN3jGyoV38OP9FDUmKV9io/8K3dTzJCovFYoFBgnoosjwDp"
+"cC4XNOwf8bI+BxHJGkuSvwLNovcsE61C7KS0fftcgqjmF4DFDOnfBrAFFoRYo6EYRdhWobr8xioVN9YCEUmndJTdX3uNfzLFreHYIT1XQ18oiV"
+"xnpojqQbakQi4o/Qvk5/CBT1ZiQpnJmtW+bTVzAOGOcrmMoZv2gXT5Oeen3MGChkgZAM4kD86mxM3w/8ZQNX+UijTMeiqY6cMmXttf716hBLWa"
+"7dsBIhjNhuaYS1jtgtByXyNN+Af0p8K3iODtsb8llX+AAAAAAA==";

function g(i){return document.getElementById(i)}
var vb=g("vbtn");
if(vb){
vb.innerHTML='<span class="m69"><img alt="" src="'+D+'"><i class="e1"></i><i class="e2"></i></span>';
vb.setAttribute("aria-label","Mode ngobrol dengan Anderla")}
function mid(){
var m=document.querySelector(".prnav .mid");
if(m){m.style.backgroundImage='url("'+D+'")';return true}return false}
var c=0,iv=setInterval(function(){c++;if(mid()||c>30)clearInterval(iv)},500);
var bb=null,tt=0;
function tampil(){
if(!vb||!vb.offsetParent)return;
if(!bb){bb=document.createElement("div");bb.className="bb69";bb.textContent="Ngobrol yuk!";document.body.appendChild(bb)}
var r=vb.getBoundingClientRect();
bb.style.top=Math.max(8,r.top-52)+"px";
bb.style.left=Math.max(8,r.right-bb.offsetWidth-4)+"px";
bb.classList.add("on");
clearTimeout(tt);tt=setTimeout(function(){bb.classList.remove("on")},4500)}
function sembunyi(){if(bb)bb.classList.remove("on")}
if(vb){vb.addEventListener("click",sembunyi,true);
setTimeout(tampil,3500);setTimeout(tampil,45000);setTimeout(tampil,150000)}
})();
</script>`);
