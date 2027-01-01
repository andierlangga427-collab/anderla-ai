// Pencarian web dengan Gemini
async function handleWeb(request, env) {
  const userId = await getUserId(request, env);
  if (!userId) return json({ error: "Belum login", detail: "Silakan masuk dulu." }, 401);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "JSON tidak valid" }, 400);
  }
  const message = String(body.message || "").trim();
  if (!message) return json({ error: "Pesan kosong" }, 400);
  if (message.length > 4000) return json({ error: "Pesan terlalu panjang" }, 400);
  if (!env.GEMINI_API_KEY) return json({ error: "Pencarian web belum dikonfigurasi" }, 503);

  const limit = parseInt(env.DAILY_LIMIT || "10", 10);
  const webLimit = parseInt(env.WEB_LIMIT || "5", 10);
  const day = todayWITA();
  const key = `q:${userId}:${day}`;
  const wkey = `w:${userId}:${day}`;
  const used = parseInt((await env.LIMITS.get(key)) || "0", 10);
  const wused = parseInt((await env.LIMITS.get(wkey)) || "0", 10);

  if (used >= limit) {
    return json(
      {
        error: "Batas harian tercapai",
        detail: `Kamu sudah memakai ${limit} pertanyaan hari ini. Jatah direset tengah malam WITA.`,
        used,
        limit,
      },
      429,
    );
  }
  if (wused >= webLimit) {
    return json(
      {
        error: "Batas pencarian web tercapai",
        detail: `Pencarian web dibatasi ${webLimit} kali per hari. Jatah direset tengah malam WITA.`,
        used,
        limit,
      },
      429,
    );
  }

  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
  const contents = history
    .filter((m) => m && ["user", "assistant"].includes(m.role) && m.content)
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content).slice(0, 3000) }],
    }));
  contents.push({ role: "user", parts: [{ text: message }] });

  const sys =
    "Kamu Anderla AI. Hari ini " +
    day +
    ". Jawab dalam bahasa Indonesia berdasarkan hasil pencarian web terbaru. " +
    "Tulis jawaban ringkas dan jelas, sebutkan fakta penting beserta tanggal bila ada. " +
    "Jangan mengarang; jika informasinya tidak ditemukan atau tidak pasti, katakan terus terang.";

  const model = env.GEMINI_MODEL || "gemini-2.5-flash";
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 25000);
  let res, data;
  try {
    res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
      {
        method: "POST",
        signal: ctl.signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: sys }] },
          contents,
          tools: [{ google_search: {} }],
          generationConfig: { temperature: 0.4 },
        }),
      },
    );
    data = await res.json().catch(() => ({}));
  } catch (e) {
    clearTimeout(timer);
    return json(
      {
        error: "Pencarian web sedang tidak tersedia. Coba lagi sebentar lagi.",
        detail: String(e.message || e).slice(0, 200),
      },
      502,
    );
  }
  clearTimeout(timer);

  if (!res.ok) {
    const quota = res.status === 429;
    return json(
      {
        error: quota
          ? "Pencarian web sedang penuh. Coba lagi nanti, atau tanya tanpa pencarian web."
          : "Pencarian web sedang tidak tersedia. Coba lagi sebentar lagi.",
        detail: JSON.stringify(data).slice(0, 300),
      },
      quota ? 503 : 502,
    );
  }

  const cand = data.candidates && data.candidates[0];
  const text =
    cand && cand.content && cand.content.parts
      ? cand.content.parts
          .map((p) => p.text || "")
          .join("")
          .trim()
      : "";
  if (!text)
    return json(
      { error: "Pencarian web tidak menghasilkan jawaban. Coba ubah pertanyaannya.", detail: "kosong" },
      502,
    );

  const chunks = (cand.groundingMetadata && cand.groundingMetadata.groundingChunks) || [];
  const seen = new Set();
  const links = [];
  for (const c of chunks) {
    const w = c && c.web;
    if (!w || !w.uri || seen.has(w.uri)) continue;
    seen.add(w.uri);
    links.push(
      links.length + 1 + ". [" + String(w.title || "Sumber").replace(/[\[\]]/g, "") + "](" + w.uri + ")",
    );
    if (links.length >= 5) break;
  }
  const reply = links.length ? text + "\n\n**Sumber:**\n" + links.join("\n") : text;

  try {
    await env.LIMITS.put(key, String(used + 1), { expirationTtl: 172800 });
  } catch (e) {}
  try {
    await env.LIMITS.put(wkey, String(wused + 1), { expirationTtl: 172800 });
  } catch (e) {}
  return json({ reply, provider: "gemini-web", used: used + 1, limit, web: true });
}

ADDON.push(`<script>
(function(){
var NL=String.fromCharCode(10);
var st=document.createElement("style");
st.textContent=
".acts{flex-wrap:wrap}"
+".acts .ib.on{color:#6ea2ff}.acts .ib.on svg{fill:currentColor}"
+".acts .ib svg{transition:transform .35s cubic-bezier(.34,1.7,.5,1)}"
+".acts .ib.pop svg{animation:fbpop .45s cubic-bezier(.34,1.7,.5,1)}"
+"@keyframes fbpop{0%{transform:scale(.7)}60%{transform:scale(1.3)}100%{transform:scale(1)}}"
+".acts .vp{display:inline-flex;align-items:center;gap:2px;margin-left:4px;font-size:12.5px;color:var(--muted)}"
+".acts .vp button{width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:16px;cursor:pointer;padding:0}"
+".acts .vp button:disabled{opacity:.3}"
+".acts .rg{font-size:12.5px;color:var(--muted);margin-left:6px;animation:rgp 1.2s ease-in-out infinite}"
+"@keyframes rgp{0%,100%{opacity:.4}50%{opacity:1}}"
+"#amenu{position:fixed;width:210px;z-index:45;background:var(--dr,#0b1020);border:1px solid var(--line);border-radius:16px;padding:5px;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 16px 44px rgba(0,0,0,.45);opacity:0;transform:scale(.88);pointer-events:none;transition:opacity .18s ease,transform .26s cubic-bezier(.2,.9,.25,1.2)}"
+"#amenu.on{opacity:1;transform:none;pointer-events:auto}"
+"#amenu button{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px;border:0;background:transparent;color:inherit;font:inherit;font-size:15px;border-radius:11px;text-align:left;cursor:pointer}"
+"#amenu button:active{background:var(--hov)}"
+"#amenu svg{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}"
+"#ascrim{position:fixed;inset:0;z-index:44;display:none}#ascrim.on{display:block}";
document.head.appendChild(st);
function sv(p){return '<svg viewBox="0 0 24 24">'+p+'</svg>'}
var TH='<path d="M7 11v9H4v-9h3z"/><path d="M7 11l4-7a2 2 0 0 1 3.7 1.3L14 9h5a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 20H7"/>';
var IC={
up:sv(TH),
down:'<svg viewBox="0 0 24 24"><g transform="rotate(180 12 12)">'+TH+'</g></svg>',
share:sv('<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 11l7.6-3.8M8.2 13l7.6 3.8"/>'),
dots:sv('<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>'),
redo:sv('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
web:sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>')};
function fk(){return"anderla:"+store.uid+":fb"}
function fbAll(){try{return JSON.parse(localStorage.getItem(fk())||"{}")}catch(e){return{}}}
function hs(s){var h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)+"."+s.length}
function key(t){return(S.conv||"x")+":"+hs(String(t))}
function copyTxt(t,msg){try{navigator.clipboard.writeText(t).then(function(){toast(msg||"Jawaban disalin")})}catch(e){toast("Gagal menyalin")}}
async function shareTxt(t){
if(navigator.share){try{await navigator.share({title:"Jawaban Anderla AI",text:t})}catch(e){}}
else copyTxt(t,"Perangkat tidak mendukung berbagi, jawaban disalin")}
var scr=document.createElement("div");scr.id="ascrim";document.body.appendChild(scr);
var am=document.createElement("div");am.id="amenu";document.body.appendChild(am);
var target=null;
function closeA(){am.classList.remove("on");scr.classList.remove("on")}
scr.onclick=closeA;
am.innerHTML='<button type="button" data-k="redo">'+IC.redo+'<span>Coba Lagi</span></button><button type="button" data-k="web">'+IC.web+'<span>Cari di Web</span></button>';
function openA(btn,w){
target=w;
var r=btn.getBoundingClientRect(),left=Math.max(10,Math.min(r.left,window.innerWidth-220)),top=r.bottom+6,up=false;
if(top+112>window.innerHeight){top=r.top-112-6;up=true}
am.style.left=left+"px";am.style.top=top+"px";am.style.transformOrigin=(up?"bottom":"top")+" left";
am.classList.add("on");scr.classList.add("on")}
am.addEventListener("click",function(e){
var b=e.target.closest("button");if(!b)return;
var k=b.getAttribute("data-k"),w=target;closeA();
if(w){if(k==="web")regen(w,true);else if(k==="redo")regen(w,false)}});
function render(w,txt){
var b=w.querySelector(".m");b.innerHTML=md(txt);
Array.prototype.forEach.call(b.children,function(c,i){c.className+=" rv";c.style.animationDelay=Math.min(i*90,700)+"ms"})}
function paint(w){
var f=fbAll()[key(w._cur)];
w._up.classList.toggle("on",f==="up");w._dn.classList.toggle("on",f==="down")}
function rate(w,v,btn){
var a=fbAll(),k=key(w._cur);
if(a[k]===v){delete a[k]}else{a[k]=v;btn.classList.remove("pop");void btn.offsetWidth;btn.classList.add("pop");toast(v==="up"?"Terima kasih atas penilaianmu":"Terima kasih, masukanmu dicatat")}
try{localStorage.setItem(fk(),JSON.stringify(a))}catch(e){}
paint(w)}
function pager(w){
var ac=w.querySelector(".acts"),p=ac.querySelector(".vp");
if(w._vs.length<2){if(p)p.remove();return}
if(!p){p=document.createElement("span");p.className="vp";
p.innerHTML='<button type="button" data-d="-1" aria-label="Versi sebelumnya">&lsaquo;</button><span></span><button type="button" data-d="1" aria-label="Versi berikutnya">&rsaquo;</button>';
p.addEventListener("click",function(e){var b=e.target.closest("button");if(b)show(w,w._vi+parseInt(b.getAttribute("data-d"),10))});
ac.appendChild(p)}
p.querySelector("span").textContent=(w._vi+1)+"/"+w._vs.length+(w._wb[w._vi]?" web":"");
p.children[0].disabled=w._vi===0;p.children[2].disabled=w._vi===w._vs.length-1}
function show(w,i){
if(i<0||i>=w._vs.length)return;
w._vi=i;w._cur=w._vs[i];render(w,w._cur);paint(w);pager(w);
if(w._mi>=0&&S.msgs[w._mi])S.msgs[w._mi].content=w._cur}
async function regen(w,web){
if(S.busy){toast("Tunggu jawaban yang sedang berjalan");return}
var i=w._mi,k;
if(!(i>=0)){i=-1;for(k=S.msgs.length-1;k>=0;k--){if(S.msgs[k].role==="assistant"&&S.msgs[k].content===w._vs[0]){i=k;break}}}
if(i<1||S.msgs[i-1].role!=="user"){toast("Pertanyaan asli tidak ditemukan");return}
var q=S.msgs[i-1].content;
if(q.indexOf("📎")>-1){toast("Pesan ini berisi lampiran. Kirim ulang lampirannya, lalu tanya lagi.");return}
w._mi=i;
var hist=S.msgs.slice(Math.max(0,i-11),i-1);
S.busy=true;
var b=w.querySelector(".m"),ac=w.querySelector(".acts"),sp=document.createElement("span");
sp.className="rg";sp.textContent=web?"Mencari di web...":"Membuat ulang jawaban...";ac.appendChild(sp);b.style.opacity=".45";
var d={},ok=false;
try{
var t=await token();
if(!t){go("auth");return}
var r=await fetch(web?"/api/web":"/api/chat",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},
body:JSON.stringify({message:q,history:hist,attachments:[],voice:false})});
try{d=await r.json()}catch(e){}
ok=r.ok}catch(e){d={error:"Koneksi terputus. Cek internetmu, lalu coba lagi."}}
finally{S.busy=false;sp.remove();b.style.opacity=""}
if(!ok||!d.reply){toast(d.detail&&d.limit?d.detail:(d.error||(web?"Pencarian web gagal. Coba lagi sebentar lagi.":"Gagal membuat ulang jawaban. Coba lagi.")));return}
var pe=parseEmo(d.reply);
w._vs.push(pe.text);w._wb.push(!!web);
setQuota(d.used,d.limit);
show(w,w._vs.length-1)}
function deco(w,text){
var ac=w.querySelector(".acts");
if(!ac)return;
w._cur=text;w._vs=[text];w._wb=[false];w._vi=0;w._mi=-1;
var cb=ac.children[0];
if(cb)cb.onclick=function(){copyTxt(w._cur)};
function mk(c,lab,html){var x=document.createElement("button");x.type="button";x.className="ib rip "+c;x.setAttribute("aria-label",lab);x.innerHTML=html;ac.appendChild(x);return x}
var up=mk("fbu","Suka",IC.up),dn=mk("fbd","Tidak suka",IC.down),sh=mk("shr","Bagikan",IC.share),mo=mk("mor","Menu jawaban",IC.dots);
w._up=up;w._dn=dn;
up.onclick=function(){rate(w,"up",up)};
dn.onclick=function(){rate(w,"down",dn)};
sh.onclick=function(){shareTxt(w._cur)};
mo.onclick=function(){openA(mo,w)};
paint(w)}
var oa=addMsg;
addMsg=function(role,text,o){
var w=oa.apply(this,arguments);
try{if(role==="a"&&!(o&&o.err)&&w)deco(w,text)}catch(e){}
return w};
})();
</script>`);

ADDON.push(`<script>
(function(){
var st=document.createElement("style");
st.textContent=
"html[data-theme=light] #vbtn{background:radial-gradient(circle at 30% 25%,#22346e,#0a1031 72%);color:#fff}"
+"#vbtn{position:relative;background:radial-gradient(circle at 30% 25%,#22346e,#0a1031 72%);border:1px solid rgba(120,165,255,.5);box-shadow:0 0 14px rgba(70,120,255,.4),inset 0 0 10px rgba(90,140,255,.25);animation:atgl 3.2s ease-in-out infinite}"
+"#vbtn .atm{width:31px;height:31px;display:block;overflow:visible;stroke:none}"
+"#vbtn .atb{transform-origin:360px 360px;animation:atr 22s linear infinite}"
+"#vbtn .ato{transform-origin:360px 360px;animation:atr 11s linear infinite reverse}"
+"#vbtn .ap{animation:atp 2.4s ease-in-out infinite}"
+"@keyframes atr{to{transform:rotate(360deg)}}"
+"@keyframes atp{0%,100%{opacity:.8}50%{opacity:1}}"
+"@keyframes atgl{0%,100%{box-shadow:0 0 10px rgba(70,120,255,.3),inset 0 0 8px rgba(90,140,255,.2)}50%{box-shadow:0 0 20px rgba(90,150,255,.65),inset 0 0 12px rgba(110,170,255,.35)}}"
+"@media(prefers-reduced-motion:reduce){#vbtn,#vbtn .atb,#vbtn .ato,#vbtn .ap{animation:none}}";
document.head.appendChild(st);
var b=$("vbtn");
if(b)b.innerHTML='<svg class="atm" viewBox="40 40 640 640" aria-hidden="true"><defs><linearGradient id="atg1" gradientUnits="userSpaceOnUse" x1="60" y1="60" x2="660" y2="660"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#cfe0ff"/><stop offset="1" stop-color="#7fb0ff"/><animateTransform attributeName="gradientTransform" type="rotate" from="0 360 360" to="360 360 360" dur="9s" repeatCount="indefinite"/></linearGradient><linearGradient id="atg2" gradientUnits="userSpaceOnUse" x1="100" y1="200" x2="620" y2="560"><stop offset="0" stop-color="#4a86ff"/><stop offset="1" stop-color="#7ef0ff"/></linearGradient></defs><g class="atb"><path class="ap" style="animation-delay:0.0s" fill="url(#atg1)" d="M427.7 68.3Q423.0 64.3 417.5 62.3Q412.0 60.3 406.0 60.3Q400.0 60.3 394.8 62.2Q389.7 64.0 384.7 68.2Q379.7 72.3 377.5 75.8Q375.3 79.3 373.8 85.0Q372.3 90.7 373.2 98.2Q374.0 105.7 363.8 116.7Q353.7 127.7 343.3 140.5Q333.0 153.3 322.5 168.0Q312.0 182.7 303.0 197.3Q294.0 212.0 280.7 237.7Q267.3 263.3 256.0 291.3Q244.7 319.3 236.5 346.7Q228.3 374.0 225.0 391.8Q221.7 409.7 222.7 411.8Q223.7 414.0 232.5 418.2Q241.3 422.3 244.5 407.5Q247.7 392.7 252.0 378.2Q256.3 363.7 268.7 331.8Q281.0 300.0 294.2 272.5Q307.3 245.0 324.2 217.7Q341.0 190.3 353.5 173.5Q366.0 156.7 379.8 141.2Q393.7 125.7 403.2 126.5Q412.7 127.3 416.2 126.3Q419.7 125.3 423.7 123.0Q427.7 120.7 432.0 115.3Q436.3 110.0 438.3 103.2Q440.3 96.3 439.5 90.0Q438.7 83.7 435.5 78.0Q432.3 72.3 427.7 68.3Z"/><path class="ap" style="animation-delay:0.6s" fill="url(#atg1)" d="M308.0 252.3Q305.0 259.0 320.5 262.3Q336.0 265.7 351.8 270.3Q367.7 275.0 395.2 285.5Q422.7 296.0 449.7 309.2Q476.7 322.3 498.5 334.8Q520.3 347.3 543.0 363.0Q565.7 378.7 581.7 392.2Q597.7 405.7 597.0 409.2Q596.3 412.7 596.8 419.5Q597.3 426.3 599.7 431.2Q602.0 436.0 607.2 440.7Q612.3 445.3 617.8 447.5Q623.3 449.7 629.7 449.5Q636.0 449.3 642.0 446.7Q648.0 444.0 652.7 438.8Q657.3 433.7 659.3 428.2Q661.3 422.7 661.3 417.5Q661.3 412.3 659.2 406.3Q657.0 400.3 653.5 396.0Q650.0 391.7 645.8 389.0Q641.7 386.3 637.3 385.0Q633.0 383.7 623.7 384.3Q614.3 385.0 604.3 376.5Q594.3 368.0 580.3 357.8Q566.3 347.7 548.5 336.2Q530.7 324.7 516.0 316.5Q501.3 308.3 482.7 299.2Q464.0 290.0 448.7 283.5Q433.3 277.0 418.5 271.5Q403.7 266.0 385.2 260.5Q366.7 255.0 340.2 249.5Q313.7 244.0 312.3 244.8Q311.0 245.7 308.0 252.3Z"/><path class="ap" style="animation-delay:1.2s" fill="url(#atg1)" d="M64.2 324.0Q60.0 329.7 58.8 334.7Q57.7 339.7 58.2 345.3Q58.7 351.0 61.2 356.3Q63.7 361.7 67.3 365.3Q71.0 369.0 77.3 371.7Q83.7 374.3 88.8 374.3Q94.0 374.3 100.0 372.3Q106.0 370.3 123.3 384.0Q140.7 397.7 155.3 407.2Q170.0 416.7 187.2 426.0Q204.3 435.3 221.5 443.5Q238.7 451.7 270.3 463.7Q302.0 475.7 334.5 484.7Q367.0 493.7 380.5 496.0Q394.0 498.3 398.8 491.2Q403.7 484.0 403.0 483.0Q402.3 482.0 389.5 479.5Q376.7 477.0 361.2 472.7Q345.7 468.3 323.0 460.2Q300.3 452.0 268.7 438.2Q237.0 424.3 217.7 414.2Q198.3 404.0 180.3 392.7Q162.3 381.3 141.3 364.5Q120.3 347.7 120.2 341.7Q120.0 335.7 118.3 331.3Q116.7 327.0 112.8 322.3Q109.0 317.7 105.3 315.3Q101.7 313.0 96.3 311.7Q91.0 310.3 84.8 311.2Q78.7 312.0 73.5 315.2Q68.3 318.3 64.2 324.0Z"/><path class="ap" style="animation-delay:1.8s" fill="url(#atg1)" d="M488.7 333.2Q486.3 331.3 481.3 329.0Q476.3 326.7 469.0 350.2Q461.7 373.7 451.8 397.2Q442.0 420.7 428.5 446.5Q415.0 472.3 399.0 496.7Q383.0 521.0 368.7 539.5Q354.3 558.0 338.2 575.8Q322.0 593.7 316.5 593.5Q311.0 593.3 306.5 594.5Q302.0 595.7 298.2 597.8Q294.3 600.0 290.3 604.7Q286.3 609.3 284.3 616.0Q282.3 622.7 283.0 629.5Q283.7 636.3 286.5 641.5Q289.3 646.7 294.5 651.0Q299.7 655.3 305.8 657.3Q312.0 659.3 318.5 659.0Q325.0 658.7 331.2 655.5Q337.3 652.3 341.7 647.3Q346.0 642.3 347.8 637.5Q349.7 632.7 349.0 622.5Q348.3 612.3 363.8 592.8Q379.3 573.3 394.5 550.0Q409.7 526.7 422.7 503.0Q435.7 479.3 447.2 455.5Q458.7 431.7 465.7 414.2Q472.7 396.7 480.2 373.2Q487.7 349.7 489.3 342.3Q491.0 335.0 488.7 333.2Z"/></g><g class="ato"><path fill="url(#atg2)" d="M364.5 225.7Q357.7 232.7 371.7 222.7Q385.7 212.7 395.2 208.2Q404.7 203.7 410.8 201.7Q417.0 199.7 425.2 198.3Q433.3 197.0 438.5 197.0Q443.7 197.0 452.2 199.5Q460.7 202.0 466.8 207.8Q473.0 213.7 476.2 219.5Q479.3 225.3 481.2 230.8Q483.0 236.3 484.8 248.0Q486.7 259.7 486.7 271.2Q486.7 282.7 485.8 289.3Q485.0 296.0 488.7 298.3Q492.3 300.7 495.0 301.3Q497.7 302.0 498.7 284.2Q499.7 266.3 497.7 251.3Q495.7 236.3 490.7 224.0Q485.7 211.7 483.0 208.0Q480.3 204.3 474.8 199.7Q469.3 195.0 463.5 192.5Q457.7 190.0 452.3 189.2Q447.0 188.3 440.5 188.7Q434.0 189.0 425.8 191.0Q417.7 193.0 409.8 196.2Q402.0 199.3 393.0 204.3Q384.0 209.3 377.7 214.0Q371.3 218.7 364.5 225.7Z"/><path fill="url(#atg2)" d="M274.3 240.3Q274.0 239.7 255.3 238.7Q236.7 237.7 228.7 238.2Q220.7 238.7 211.2 240.5Q201.7 242.3 194.7 244.8Q187.7 247.3 182.0 250.5Q176.3 253.7 171.3 258.0Q166.3 262.3 163.2 266.7Q160.0 271.0 158.0 275.8Q156.0 280.7 155.0 285.8Q154.0 291.0 154.5 297.5Q155.0 304.0 156.8 310.7Q158.7 317.3 162.0 324.5Q165.3 331.7 170.2 339.0Q175.0 346.3 185.5 356.7Q196.0 367.0 185.7 352.0Q175.3 337.0 170.5 325.7Q165.7 314.3 164.7 309.7Q163.7 305.0 163.7 296.7Q163.7 288.3 166.8 280.2Q170.0 272.0 173.8 267.8Q177.7 263.7 182.3 260.5Q187.0 257.3 198.8 253.5Q210.7 249.7 223.5 249.0Q236.3 248.3 252.2 251.0Q268.0 253.7 271.3 247.3Q274.7 241.0 274.3 240.3Z"/><path fill="url(#atg2)" d="M507.5 377.2Q500.7 370.0 509.3 384.2Q518.0 398.3 521.3 406.0Q524.7 413.7 526.7 420.7Q528.7 427.7 529.2 439.3Q529.7 451.0 526.5 460.2Q523.3 469.3 517.5 475.5Q511.7 481.7 502.3 486.0Q493.0 490.3 488.3 491.2Q483.7 492.0 473.5 492.2Q463.3 492.3 449.0 490.7Q434.7 489.0 431.2 494.7Q427.7 500.3 427.8 501.5Q428.0 502.7 447.5 503.7Q467.0 504.7 480.7 502.5Q494.3 500.3 499.7 498.5Q505.0 496.7 511.3 493.0Q517.7 489.3 522.3 485.2Q527.0 481.0 530.2 476.3Q533.3 471.7 536.0 463.3Q538.7 455.0 538.7 446.8Q538.7 438.7 537.2 431.5Q535.7 424.3 529.5 410.8Q523.3 397.3 518.8 390.8Q514.3 384.3 507.5 377.2Z"/><path fill="url(#atg2)" d="M223.8 448.8Q217.0 445.7 216.5 461.5Q216.0 477.3 218.8 494.0Q221.7 510.7 223.8 516.3Q226.0 522.0 229.2 527.3Q232.3 532.7 236.0 536.7Q239.7 540.7 245.0 544.0Q250.3 547.3 255.7 549.0Q261.0 550.7 267.2 551.0Q273.3 551.3 280.5 550.5Q287.7 549.7 294.0 547.7Q300.3 545.7 312.5 539.2Q324.7 532.7 330.8 527.8Q337.0 523.0 343.2 516.3Q349.3 509.7 336.2 519.2Q323.0 528.7 310.0 534.3Q297.0 540.0 286.3 541.7Q275.7 543.3 270.0 543.0Q264.3 542.7 260.3 541.3Q256.3 540.0 252.7 537.8Q249.0 535.7 245.2 531.3Q241.3 527.0 237.5 518.5Q233.7 510.0 231.7 498.8Q229.7 487.7 230.2 469.8Q230.7 452.0 223.8 448.8Z"/></g></svg>';
})();
</script>`);
