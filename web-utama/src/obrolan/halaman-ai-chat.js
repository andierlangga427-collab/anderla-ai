// Halaman AI Chat
ADDON.push(`<script>
(function(){
if(window.__ngb)return;window.__ngb=1;
var MARK="Kamu sedang dalam Mode Ngobrol. Pesan: ";
var st=document.createElement("style");
st.textContent=
"#ngb{position:fixed;left:0;right:0;top:0;height:var(--vh,100%);z-index:30;display:none;flex-direction:column;background:radial-gradient(ellipse at 20% 0%,#2a2a2a 0%,rgba(42,42,42,0) 55%),radial-gradient(ellipse at 90% 100%,#3a3a3a 0%,rgba(58,58,58,0) 50%),#050505;color:#f5f5f5;font-family:inherit}"
+"#ngb.on{display:flex;animation:ngIn .35s cubic-bezier(.2,.9,.25,1)}"
+"@keyframes ngIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}"
+"#ngb canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}"
+".ngh{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;background:rgba(12,12,13,.8);border-bottom:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}"
+".ngh button{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:#eeeeee;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none}"
+".ngh button:active{background:rgba(255,255,255,.2)}"
+".ngh svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".nga{width:42px;height:42px;border-radius:50%;flex:none;background:#161616 center/cover no-repeat;border:2px solid rgba(255,255,255,.7);box-shadow:0 0 16px rgba(255,255,255,.3)}"
+".ngt{flex:1;min-width:0}"
+".ngn{font-size:17px;font-weight:700;display:flex;align-items:center;gap:6px}"
+".ngn svg{width:17px;height:17px;fill:#e8e8ea;stroke:none;flex:none}"
+".ngs{font-size:12.5px;color:#b8b8bc;display:flex;align-items:center;gap:6px;margin-top:1px}"
+".ngs i{width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399;display:inline-block}"
+".ngm{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}"
+".ngm::-webkit-scrollbar{width:0}"
+".ngd{align-self:center;font-size:12px;color:#b8b8bc;background:rgba(34,34,36,.75);border:1px solid rgba(255,255,255,.25);padding:4px 12px;border-radius:99px;margin-bottom:4px}"
+".ngb{max-width:80%;padding:9px 12px 6px;border-radius:18px;font-size:15.5px;line-height:1.42;white-space:pre-wrap;word-wrap:break-word;animation:ngPop .28s cubic-bezier(.34,1.5,.5,1)}"
+"@keyframes ngPop{from{opacity:0;transform:scale(.92) translateY(6px)}to{opacity:1;transform:none}}"
+".ngb.a{align-self:flex-start;background:rgba(28,28,30,.88);border:1px solid rgba(255,255,255,.28);border-bottom-left-radius:5px}"
+".ngb.u{align-self:flex-end;color:#111;background:linear-gradient(135deg,#ececee,#bcbcc2);border-bottom-right-radius:5px;box-shadow:0 4px 18px rgba(255,255,255,.12)}"
+".ngb.e{align-self:center;max-width:90%;background:rgba(120,30,50,.5);border:1px solid rgba(255,120,140,.4);font-size:13.5px;text-align:center}"
+".ngb time{display:block;text-align:right;font-size:10.5px;opacity:.65;margin-top:2px;white-space:normal}"
+".ngb.u time:after{content:' ✓✓'}"
+".ngty{align-self:flex-start;display:none;gap:5px;padding:12px 14px;border-radius:18px;border-bottom-left-radius:5px;background:rgba(28,28,30,.88);border:1px solid rgba(255,255,255,.28)}"
+".ngty.on{display:flex}"
+".ngty i{width:7px;height:7px;border-radius:50%;background:#d0d0d4;animation:ngDot 1.1s infinite ease-in-out}"
+".ngty i:nth-child(2){animation-delay:.18s}.ngty i:nth-child(3){animation-delay:.36s}"
+"@keyframes ngDot{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}"
+".ngem{position:relative;z-index:2;flex:none;display:none;flex-wrap:wrap;gap:2px;margin:0 12px 6px;padding:8px;border-radius:18px;background:rgba(16,16,17,.96);border:1px solid rgba(255,255,255,.3)}"
+".ngem.on{display:flex}"
+".ngem button{width:12.5%;height:38px;border:0;background:transparent;font-size:22px;cursor:pointer;border-radius:10px;padding:0}"
+".ngem button:active{background:rgba(255,255,255,.25)}"
+".ngc{position:relative;z-index:2;flex:none;display:flex;align-items:flex-end;gap:8px;padding:6px 10px calc(env(safe-area-inset-bottom) + 10px)}"
+".ngf{flex:1;min-width:0;display:flex;align-items:flex-end;gap:2px;padding:4px 6px;border-radius:26px;background:rgba(24,24,26,.9);border:1px solid rgba(255,255,255,.32)}"
+".ngf textarea{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#f5f5f5;font:inherit;font-size:16px;line-height:1.35;resize:none;box-sizing:border-box;height:38px;max-height:110px;padding:9px 4px}"
+".ngf textarea::placeholder{color:#8a8a90}"
+".ngf button{width:38px;height:38px;border:0;border-radius:50%;background:transparent;color:#c8c8cc;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none;font-size:21px}"
+".ngf button svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
+".ngf button.rec{color:#fff;background:#e11d48;animation:ngRec 1s infinite}"
+"@keyframes ngRec{50%{opacity:.6}}"
+".ngb{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}"
+".ngb.sel{outline:2px solid rgba(255,255,255,.55)}"
+".ngmn{position:absolute;z-index:6;right:10px;top:calc(env(safe-area-inset-top) + 58px);min-width:210px;padding:6px;border-radius:16px;background:rgba(22,22,24,.98);border:1px solid rgba(255,255,255,.2);box-shadow:0 14px 40px rgba(0,0,0,.6);display:none}"
+".ngmn.on{display:block;animation:ngPop .2s}"
+".ngmn button,.ngsh button{display:flex;align-items:center;gap:14px;width:100%;padding:13px 14px;border:0;border-radius:12px;background:transparent;color:#f5f5f5;font:inherit;font-size:15.5px;text-align:left;cursor:pointer}"
+".ngmn button:active,.ngsh button:active{background:rgba(255,255,255,.12)}"
+".ngmn svg,.ngsh svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}"
+".ngmn button.bad,.ngsh button.bad{color:#ff8d8d}"
+".ngsc{position:absolute;inset:0;z-index:7;background:rgba(0,0,0,.6);display:none}"
+".ngsc.on{display:block}"
+".ngsh{position:absolute;left:0;right:0;bottom:0;z-index:8;padding:8px 10px calc(env(safe-area-inset-bottom) + 12px);border-radius:22px 22px 0 0;background:rgba(22,22,24,.99);border-top:1px solid rgba(255,255,255,.2);transform:translateY(105%);transition:transform .28s cubic-bezier(.2,.9,.25,1)}"
+".ngsh.on{transform:none}"
+".ngsh .pv{margin:6px 8px 8px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.08);font-size:13.5px;color:#b8b8bc;max-height:3.2em;overflow:hidden}"
+".ngsh .tt{font-size:17px;font-weight:700;padding:10px 12px 4px}"
+".ngsh p{margin:0;padding:0 12px 8px;font-size:14px;color:#b8b8bc}"
+".nged{position:relative;z-index:2;flex:none;display:none;align-items:center;gap:10px;margin:0 12px 4px;padding:8px 8px 8px 14px;border-radius:14px;background:rgba(255,255,255,.1);border-left:3px solid #e8e8ea;font-size:13px;color:#d0d0d4}"
+".nged.on{display:flex}"
+".nged span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+".nged button{width:30px;height:30px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:15px;cursor:pointer;padding:0}"
+".ngsn{width:46px;height:46px;border:0;border-radius:50%;background:linear-gradient(135deg,#f5f5f7,#c4c4ca);color:#111;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none;box-shadow:0 4px 16px rgba(255,255,255,.25);padding:0}"
+".ngsn:active{transform:scale(.92)}"
+".ngsn:disabled{opacity:.5}"
+".ngsn svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}";
document.head.appendChild(st);

var ID={back:'<path d="M15 5l-7 7 7 7"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',emo:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',more:'<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4.2M8.6 13.4l6.8 4.2"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',down:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>'};
function ic(k){return '<svg viewBox="0 0 24 24">'+ID[k]+'</svg>'}
var root=document.createElement("div");root.id="ngb";
root.innerHTML=
'<canvas id="ngc"></canvas>'
+'<div class="ngh"><button type="button" id="ngBack" aria-label="Kembali">'+ic("back")+'</button>'
+'<div class="nga" id="ngAv"></div>'
+'<div class="ngt"><div class="ngn">Anderla AI <svg viewBox="0 0 24 24"><path d="M12 1l2.4 2.1 3.2-.3 1 3 2.8 1.6-.9 3.1 1.4 2.9-2.4 2.1-.3 3.2-3.1.9L12 21.5l-2.7-1.4-3.1-.9-.3-3.2L3.5 13.9l1.4-2.9-.9-3.1 2.8-1.6 1-3 3.2.3z"/><path d="M8.2 12.2l2.6 2.6 5-5.3" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
+'<div class="ngs"><i></i>Online</div></div>'
+'<button type="button" id="ngMore" aria-label="Menu">'+ic("more")+'</button></div>'
+'<div class="ngm" id="ngM"><div class="ngd">Hari ini</div><div class="ngty" id="ngTy"><i></i><i></i><i></i></div></div>'
+'<div class="ngem" id="ngEm"></div>'
+'<div class="nged" id="ngEd"><span id="ngEdT"></span><button type="button" id="ngEdX" aria-label="Batal edit">&#10005;</button></div>'
+'<div class="ngc"><div class="ngf"><button type="button" id="ngEb" aria-label="Emoji">'+ic("emo")+'</button>'
+'<textarea id="ngIn" rows="1" placeholder="Ketik pesan..." maxlength="1500"></textarea>'
+'<button type="button" id="ngMic" aria-label="Bicara untuk mengetik" style="display:none">'+ic("mic")+'</button></div>'
+'<button type="button" class="ngsn" id="ngSn" aria-label="Kirim">'+ic("send")+'</button></div>';
root.insertAdjacentHTML("beforeend",'<div class="ngmn" id="ngMn"><button type="button" id="ngExp">'+ic("down")+'Ekspor obrolan</button><button type="button" class="bad" id="ngAll">'+ic("trash")+'Hapus semua chat</button></div><div class="ngsc" id="ngSc"></div><div class="ngsh" id="ngSh"></div>');
document.body.appendChild(root);
function g(i){return document.getElementById(i)}
var M=g("ngM"),TY=g("ngTy"),IN=g("ngIn"),SN=g("ngSn"),EM=g("ngEm"),MIC=g("ngMic");
g("ngAv").style.backgroundImage="url(/apple-touch-icon.png)";

// bintang
var cv=g("ngc"),cx=cv.getContext("2d"),stars=[],raf=0;
function sizeC(){cv.width=root.clientWidth||360;cv.height=root.clientHeight||640;stars=[];for(var i=0;i<70;i++)stars.push({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.3+.3,p:Math.random()*6.28,s:.4+Math.random()*1.2})}
function draw(t){cx.clearRect(0,0,cv.width,cv.height);for(var i=0;i<stars.length;i++){var s=stars[i],a=.35+.5*Math.sin(t/1000*s.s+s.p);cx.globalAlpha=Math.max(.1,a);cx.fillStyle="#ffffff";cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.283);cx.fill()}raf=requestAnimationFrame(draw)}

var msgs=[],busy=false,KEY=null,editM=null;
function stopEdit(){editM=null;g("ngEd").classList.remove("on")}
function uid(){try{return (typeof sbUser!=="undefined"&&sbUser&&sbUser.id)?sbUser.id:null}catch(e){return null}}
function hhmm(ts){var d=new Date(ts||Date.now());return ("0"+d.getHours()).slice(-2)+"."+("0"+d.getMinutes()).slice(-2)}
function bottom(){M.scrollTop=M.scrollHeight}
function addB(kind,text,ts,m){
var b=document.createElement("div");b.className="ngb "+kind;b._m=m||null;b._t=text;
b.appendChild(document.createTextNode(text));
if(kind!=="e"){var t=document.createElement("time");t.textContent=hhmm(ts);b.appendChild(t)}
M.insertBefore(b,TY);bottom();return b}
function save(){if(!KEY)return;try{localStorage.setItem(KEY,JSON.stringify(msgs.slice(-40)))}catch(e){}}
function greet(){addB("a","Hai! Aku Anderla 😊 Lagi ngapain nih? Cerita aja, aku dengerin.")}
function clearUI(){var n=M.querySelectorAll(".ngb");for(var i=0;i<n.length;i++)n[i].remove()}
function rebuild(){clearUI();greet();
msgs.forEach(function(m){if(!m.h)addB(m.r==="user"?"u":"a",m.c,m.t,m)});
bottom()}
function load(){
msgs=[];clearUI();KEY=uid()?"anderla:ngb:"+uid():null;
var saved=[];try{if(KEY)saved=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){}
if(!Array.isArray(saved))saved=[];
saved.forEach(function(m){if(m&&(m.r==="user"||m.r==="assistant")&&typeof m.c==="string")msgs.push(m)});
rebuild()}

function strip(t){t=String(t||"").trim();if(t.charAt(0)==="["){var k=t.indexOf("]");if(k>0&&k<24)t=t.slice(k+1).trim()}return t}
async function send(){
var text=IN.value.trim();if(!text||busy)return;
var tk=null;try{tk=await token()}catch(e){}
if(!tk){toast("Masuk dulu ya");return}
busy=true;SN.disabled=true;IN.value="";fit();EM.classList.remove("on");
var bak=null;
if(editM){var ix=msgs.indexOf(editM);if(ix>=0){bak=msgs.slice();msgs=msgs.slice(0,ix);rebuild()}stopEdit()}
var hist=msgs.slice(-10).map(function(m){return{role:m.r,content:m.c}});
var now=Date.now(),um={r:"user",c:text,t:now};msgs.push(um);addB("u",text,now,um);save();
TY.classList.add("on");bottom();
try{
var r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+tk},body:JSON.stringify({message:MARK+text,history:hist,attachments:[],voice:false})});
var d={};try{d=await r.json()}catch(e){}
TY.classList.remove("on");
if(!r.ok){
if(bak){msgs=bak;rebuild()}else msgs.pop();save();
var em=(r.status===429&&d.detail)?d.detail:(d.error||"Terjadi kesalahan ("+r.status+")");
if(r.status!==429&&r.status!==403)em="Maaf, aku lagi sibuk. Coba kirim lagi sebentar ya.";
addB("e",em);
try{if(r.status===429&&d.limit)setQuota(d.used,d.limit)}catch(e){}
return}
var rep=strip(d.reply);if(!rep)rep="Hmm, aku kehilangan kata-kata. Coba ulangi ya.";
var t2=Date.now(),am={r:"assistant",c:rep,t:t2};msgs.push(am);addB("a",rep,t2,am);save();
try{setQuota(d.used,d.limit)}catch(e){}
}catch(err){TY.classList.remove("on");if(bak){msgs=bak;rebuild()}else msgs.pop();save();addB("e","Koneksi bermasalah. Coba lagi ya.")}
finally{busy=false;SN.disabled=false}}

function fit(){IN.style.height="38px";IN.style.height=Math.min(110,IN.scrollHeight)+"px"}
IN.addEventListener("input",fit);
IN.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}});
SN.onclick=function(){send();IN.focus()};
IN.addEventListener("focus",function(){EM.classList.remove("on");setTimeout(bottom,300)});

var EL=["😊","😂","🥰","😍","😎","🤔","😢","😭","😡","😱","🙄","😴","👍","🙏","👋","💪","❤️","🔥","✨","🎉","🌟","🌙","☕","🍕","🎵","📚","💡","🚀","😋","🥳","😅","😇"];
EL.forEach(function(e){var b=document.createElement("button");b.type="button";b.textContent=e;b.onclick=function(){var s=IN.selectionStart||IN.value.length,en=IN.selectionEnd||IN.value.length;IN.value=IN.value.slice(0,s)+e+IN.value.slice(en);IN.selectionStart=IN.selectionEnd=s+e.length;fit()};EM.appendChild(b)});
g("ngEb").onclick=function(){EM.classList.toggle("on");setTimeout(bottom,50)};

// dikte suara (hanya jika browser mendukung)
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null;
if(SR){MIC.style.display="flex";MIC.onclick=function(){
if(rec){try{rec.stop()}catch(e){}return}
try{rec=new SR();rec.lang="id-ID";rec.interimResults=false;rec.continuous=false;
rec.onresult=function(ev){var t="";for(var i=0;i<ev.results.length;i++)t+=ev.results[i][0].transcript;IN.value=(IN.value?IN.value+" ":"")+t.trim();fit()};
rec.onerror=function(){toast("Mikrofon tidak bisa dipakai")};
rec.onend=function(){rec=null;MIC.classList.remove("rec")};
rec.start();MIC.classList.add("rec")}catch(e){rec=null;MIC.classList.remove("rec")}}}

var SH=g("ngSh"),SC=g("ngSc"),MN=g("ngMn");
function closeSheet(){SH.classList.remove("on");SC.classList.remove("on");var x=M.querySelector(".sel");if(x)x.classList.remove("sel")}
function openSheet(html){SH.innerHTML=html;SC.classList.add("on");SH.classList.add("on")}
SC.onclick=closeSheet;
function copyText(t,ok){
function done(){toast(ok||"Tersalin")}
try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,fb);return}}catch(e){}
fb();
function fb(){try{var a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();done()}catch(e){toast("Gagal menyalin")}}}
function shareText(t){
if(navigator.share){navigator.share({text:t}).catch(function(){});return}
copyText(t,"Berbagi tidak didukung di sini, teks disalin")}
function delMine(m){m.h=1;save();rebuild();toast("Dihapus untuk saya")}
function delAll(m){
var i=msgs.indexOf(m);if(i<0)return;
var n=1;if(m.r==="user"&&msgs[i+1]&&msgs[i+1].r==="assistant")n=2;
msgs.splice(i,n);save();rebuild();toast("Dihapus untuk semua")}
function msgSheet(b){
var m=b._m;if(!m)return;
b.classList.add("sel");
var h='<div class="pv"></div>'
+'<button type="button" data-a="cp">'+ic("copy")+'Salin</button>'
+'<button type="button" data-a="sh">'+ic("share")+'Bagikan</button>';
if(m.r==="user")h+='<button type="button" data-a="ed">'+ic("edit")+'Edit pesan</button>';
h+='<button type="button" class="bad" data-a="dm">'+ic("trash")+'Hapus untuk saya</button>'
+'<button type="button" class="bad" data-a="da">'+ic("trash")+'Hapus untuk semua</button>';
openSheet(h);
SH.querySelector(".pv").textContent=m.c;
SH.onclick=function(e){
var x=e.target.closest("button");if(!x)return;
var a=x.getAttribute("data-a");closeSheet();
if(a==="cp")copyText(m.c);
else if(a==="sh")shareText(m.c);
else if(a==="dm")delMine(m);
else if(a==="da")delAll(m);
else if(a==="ed"){
if(busy)return;
editM=m;IN.value=m.c;fit();g("ngEdT").textContent="Mengedit: "+m.c;g("ngEd").classList.add("on");IN.focus()}}}
g("ngEdX").onclick=function(){stopEdit();IN.value="";fit()};

// tekan lama pada gelembung
var lpT=0,lpX=0,lpY=0,lpFired=0;
function lpStart(e){
var b=e.target.closest?e.target.closest(".ngb"):null;if(!b||!b._m)return;
var p=e.touches?e.touches[0]:e;lpX=p.clientX;lpY=p.clientY;lpFired=0;
clearTimeout(lpT);lpT=setTimeout(function(){lpFired=1;try{if(navigator.vibrate)navigator.vibrate(15)}catch(x){}msgSheet(b)},450)}
function lpCancel(){clearTimeout(lpT)}
M.addEventListener("touchstart",lpStart,{passive:true});
M.addEventListener("touchmove",function(e){var p=e.touches[0];if(Math.abs(p.clientX-lpX)>10||Math.abs(p.clientY-lpY)>10)lpCancel()},{passive:true});
M.addEventListener("touchend",lpCancel);M.addEventListener("touchcancel",lpCancel);
M.addEventListener("mousedown",lpStart);M.addEventListener("mouseup",lpCancel);M.addEventListener("mouseleave",lpCancel);
M.addEventListener("contextmenu",function(e){var b=e.target.closest?e.target.closest(".ngb"):null;if(b&&b._m){e.preventDefault();if(!lpFired){lpFired=1;lpCancel();msgSheet(b)}}});

// menu titik tiga
g("ngMore").onclick=function(e){e.stopPropagation();MN.classList.toggle("on")};
root.addEventListener("click",function(e){if(!e.target.closest("#ngMn")&&!e.target.closest("#ngMore"))MN.classList.remove("on")});
function exportChat(){
var vis=msgs.filter(function(m){return !m.h});
if(!vis.length){toast("Belum ada obrolan untuk diekspor");return}
var L=["Obrolan Anderla AI","Diekspor: "+new Date().toLocaleString("id-ID"),""];
vis.forEach(function(m){var d=new Date(m.t||Date.now());L.push("["+d.toLocaleString("id-ID")+"] "+(m.r==="user"?"Saya":"Anderla AI")+": "+m.c)});
var txt=L.join(String.fromCharCode(10));
try{var bl=new Blob([txt],{type:"text/plain;charset=utf-8"}),u=URL.createObjectURL(bl),a=document.createElement("a");a.href=u;a.download="obrolan-anderla-ai.txt";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast("Obrolan diekspor")}
catch(e){shareText(txt)}}
g("ngExp").onclick=function(){MN.classList.remove("on");exportChat()};
g("ngAll").onclick=function(){
MN.classList.remove("on");
openSheet('<div class="tt">Hapus semua chat?</div><p>Seluruh obrolan di halaman ini akan dihapus dari HP ini dan tidak bisa dikembalikan.</p><button type="button" class="bad" data-a="y">'+ic("trash")+'Ya, hapus semua</button><button type="button" data-a="n">Batal</button>');
SH.onclick=function(e){var x=e.target.closest("button");if(!x)return;var a=x.getAttribute("data-a");closeSheet();
if(a==="y"){msgs=[];save();try{if(KEY)localStorage.removeItem(KEY)}catch(z){}stopEdit();rebuild();toast("Semua chat dihapus")}}};

function open(){
try{closeDrawer()}catch(e){}
load();root.classList.add("on");sizeC();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
try{history.pushState({ngb:1},"")}catch(e){}
setTimeout(bottom,60)}
function shut(fromPop){
root.classList.remove("on");cancelAnimationFrame(raf);EM.classList.remove("on");MN.classList.remove("on");closeSheet();
if(rec){try{rec.stop()}catch(e){}}
if(!fromPop){try{if(history.state&&history.state.ngb)history.back()}catch(e){}}}
g("ngBack").onclick=function(){shut(false)};
window.addEventListener("popstate",function(){if(root.classList.contains("on"))shut(true)});
window.addEventListener("resize",function(){if(root.classList.contains("on")){sizeC();bottom()}});

document.addEventListener("click",function(e){
var b=e.target&&e.target.closest?e.target.closest(".ni"):null;
if(!b||b.getAttribute("data-k")!=="chat")return;
e.stopImmediatePropagation();e.preventDefault();open()},true);
window.openNgobrol=open;
})();

</script>`);
