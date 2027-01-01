// Status 24 jam
(function () {
  var P = [
    [
      "hook",
      `window.MS.ask=ask86;window.__ms86=1;`,
      `window.MS.ask=ask86;window.__ms86=1;
/* ===== langkah 87b: Story ===== */
IC.pal=S('<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10.5" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="15.5" cy="10.5" r="1"/><path d="M12 21a2 2 0 0 1 0-4h1.5a2 2 0 0 0 0-4"/>');
var STS=[],SU2={},SV=null,SC=null,STL=0,STCL=false;
var STG=["linear-gradient(160deg,#2c2f3d,#0b0c12)","linear-gradient(160deg,#454b61,#14161f)","linear-gradient(160deg,#11403a,#06100f)","linear-gradient(160deg,#3d2456,#0d0715)","linear-gradient(160deg,#59262b,#120707)","linear-gradient(160deg,#eceef5,#9aa0b4)"];
function userOf(uid){if(ME&&uid===ME.user_id)return ME;for(var i=0;i<INB.length;i++)if(INB[i].user_id===uid)return INB[i];return {user_id:uid,name:"Akun",username:""}}
function ago(iso){var m=Math.max(0,Math.round((Date.now()-new Date(iso).getTime())/60000));if(m<1)return "Baru saja";if(m<60)return m+" menit lalu";return Math.floor(m/60)+" jam lalu"}
function stGroups(){var g={},ord=[],me=ME&&ME.user_id;
STS.forEach(function(s){if(!g[s.user_id]){g[s.user_id]={uid:s.user_id,list:[],unseen:false,last:0};ord.push(g[s.user_id])}var o=g[s.user_id];o.list.push(s);if(!s.seen)o.unseen=true;o.last=Math.max(o.last,+new Date(s.created_at))});
var oth=ord.filter(function(x){return x.uid!==me});oth.sort(function(a,b){return ((b.unseen?1:0)-(a.unseen?1:0))||(b.last-a.last)});
return {mine:g[me]||null,oth:oth}}
async function stLoad87(){
try{if(!ME)ME=await rpc("chat_me");STS=await rpc("chat_story_feed");stDraw()}catch(e){}
if(!STCL){STCL=true;try{var L=await rpc("chat_story_cleanup");if(L&&L.length)await sb.storage.from("chat-story").remove(L)}catch(e){}}}
function stDraw(){
var h=$("st83");if(!h)return;h.innerHTML="";var G=stGroups(),w=el("div","stw");
function item(p,grp,own){var d=el("div","si"),rg=el("div","rg"+(grp?(grp.unseen||own?" un":" sn"):" no"));rg.appendChild(ava(p));
if(own){var pl=el("button","pl2");pl.innerHTML=IC.plus;pl.setAttribute("aria-label","Tambah story");pl.onclick=function(e){e.stopPropagation();stNew()};rg.appendChild(pl)}
d.appendChild(rg);d.appendChild(el("span","",own?"Story kamu":String(p.name||"").split(" ")[0]));
d.onclick=function(){if(grp)stOpen(grp.uid);else if(own)stNew()};return d}
w.appendChild(item(ME||{name:"Aku"},G.mine,true));
G.oth.forEach(function(g){w.appendChild(item(userOf(g.uid),g,false))});
h.appendChild(w);h.style.display=(TAB==="all"&&!ARC)?"block":"none"}
setInterval(function(){if(root&&root.classList.contains("on")&&stack[stack.length-1]==="l"&&!document.hidden)stLoad87()},30000);
function stUrl(p){if(SU2[p]&&SU2[p].t>Date.now())return Promise.resolve(SU2[p].u);return sb.storage.from("chat-story").createSignedUrl(p,3600).then(function(r){if(r.error||!r.data)throw new Error("x");SU2[p]={u:r.data.signedUrl,t:Date.now()+3000000};return r.data.signedUrl})}
/* --- penampil --- */
function stOpen(uid){
var G=stGroups(),q=G.oth.slice();if(G.mine)q.unshift(G.mine);var qi=0;q.forEach(function(g,i){if(g.uid===uid)qi=i});
var g=q[qi],k=0;for(var j=0;j<g.list.length;j++){if(!g.list[j].seen){k=j;break}}
var o=$("sv87");if(o)o.remove();
var v=el("div");v.id="sv87";
v.innerHTML='<div class="sbars" id="sb87"></div><div class="shd"><div id="sa87"></div><div class="sm"><b id="sn87"></b><small id="sw87"></small></div><button class="ib" id="sx87"></button></div><div class="sbd" id="sd87"></div><div class="sft" id="sf87"></div><div class="stz" id="sz87"></div>';
root.appendChild(v);
SV={q:q,qi:qi,i:k,raf:0,acc:0,last:0,dur:5000,hold:false,typ:false,sh:false,run:false};
$("sx87").innerHTML=IC.x;$("sx87").onclick=stClose;
var z=$("sz87"),t0=0,x0=0,y0=0,mv=false;
z.addEventListener("pointerdown",function(e){t0=Date.now();x0=e.clientX;y0=e.clientY;mv=false;SV.hold=true});
z.addEventListener("pointermove",function(e){if(!SV||!SV.hold)return;if(Math.abs(e.clientX-x0)>12||Math.abs(e.clientY-y0)>12)mv=true;if(e.clientY-y0>140&&!SV.sh)stClose()});
z.addEventListener("pointerup",function(e){if(!SV)return;SV.hold=false;if(!mv&&Date.now()-t0<260){if(e.clientX<window.innerWidth*0.33)stPrev();else stNext()}});
z.addEventListener("pointercancel",function(){if(SV)SV.hold=false});
stShow()}
function stClose(){if(SV){cancelAnimationFrame(SV.raf);SV=null}var v=$("sv87");if(v)v.remove();stDraw()}
function stNext(){var g=SV.q[SV.qi];if(SV.i<g.list.length-1){SV.i++;stShow()}else if(SV.qi<SV.q.length-1){SV.qi++;var n=SV.q[SV.qi],k=0;for(var j=0;j<n.list.length;j++){if(!n.list[j].seen){k=j;break}}SV.i=k;stShow()}else stClose()}
function stPrev(){if(SV.i>0){SV.i--;stShow()}else if(SV.qi>0){SV.qi--;SV.i=0;stShow()}else stShow()}
function stStart(d){cancelAnimationFrame(SV.raf);SV.dur=d;SV.acc=0;SV.last=performance.now();SV.run=true;stTick()}
function stTick(){if(!SV||!SV.run)return;var n=performance.now();if(!(SV.hold||SV.typ||SV.sh))SV.acc+=n-SV.last;SV.last=n;var f=Math.min(1,SV.acc/SV.dur),b=document.querySelector("#sb87 i:nth-child("+(SV.i+1)+") b");if(b)b.style.width=(f*100)+"%";if(f>=1){SV.run=false;stNext();return}SV.raf=requestAnimationFrame(stTick)}
function stShow(){
if(!SV)return;cancelAnimationFrame(SV.raf);SV.run=false;SV.typ=false;SV.sh=false;
var g=SV.q[SV.qi],s=g.list[SV.i],p=userOf(g.uid),own=!!(ME&&g.uid===ME.user_id);
var sb2=$("sb87");sb2.innerHTML="";g.list.forEach(function(x,j){var i=el("i"),b=el("b");b.style.width=j<SV.i?"100%":"0";i.appendChild(b);sb2.appendChild(i)});
var a=$("sa87");a.innerHTML="";a.appendChild(ava(p));$("sn87").textContent=own?"Story kamu":p.name;$("sw87").textContent=ago(s.created_at);
var d=$("sd87");d.innerHTML="";d.className="sbd";
if(s.kind==="text"){d.classList.add("tx");d.style.background=STG[s.bg]||STG[0];if(s.bg===5)d.classList.add("lt");var t=el("div","stt",s.body||"");if((s.body||"").length>90)t.style.fontSize="22px";d.appendChild(t);stStart(5000+Math.min(4000,(s.body||"").length*35))}
else{d.style.background="#000";var ph=el("div","stp","Memuat...");d.appendChild(ph);
stUrl(s.media_path).then(function(u){if(!SV||SV.q[SV.qi].list[SV.i]!==s)return;var im=document.createElement("img");im.onload=function(){ph.remove();if(SV&&SV.q[SV.qi].list[SV.i]===s)stStart(6500)};im.onerror=function(){ph.textContent="Foto tidak tersedia";stStart(3000)};im.src=u;im.alt="";d.insertBefore(im,d.firstChild);if(s.body){var c=el("div","scap",s.body);d.appendChild(c)}}).catch(function(){if(!SV)return;ph.textContent="Foto tidak tersedia";stStart(3000)})}
var f=$("sf87");f.innerHTML="";
if(own){
var ev=el("button","sev");ev.innerHTML=IC.eye+"<span>"+(s.views||0)+" dilihat</span>";ev.onclick=function(){stViewers(s)};f.appendChild(ev);
var tr=el("button","ib");tr.innerHTML=IC.trash;tr.setAttribute("aria-label","Hapus story");tr.onclick=function(){stDel(s)};f.appendChild(tr)}
else{
var fi=el("input","srp");fi.placeholder="Balas story "+String(p.name||"").split(" ")[0]+"...";fi.maxLength=300;fi.onfocus=function(){if(SV)SV.typ=true};fi.onblur=function(){if(SV)SV.typ=false};f.appendChild(fi);
var sd=el("button","ib");sd.innerHTML=IC.send;sd.onclick=async function(){var tx=fi.value.trim();if(!tx)return;sd.disabled=true;try{var sn=s.kind==="text"?(s.body||"").slice(0,40):"foto";await rpc("chat_send",{p_to:g.uid,p_body:cp(0x21A9)+" Story: "+sn+String.fromCharCode(10)+tx,p_reply:null});fi.value="";fi.blur();toast("Balasan terkirim.")}catch(e){toast(e.message)}sd.disabled=false};f.appendChild(sd);
if(!s.seen){s.seen=true;rpc("chat_story_seen",{p_id:s.id}).catch(function(){})}}}
async function stViewers(s){
SV.sh=true;var v=$("sv87"),o=$("svp87");if(o)o.remove();
var pn=el("div","svp");pn.id="svp87";pn.appendChild(el("h3","","Dilihat oleh"));
var box=el("div","fl");pn.appendChild(box);var cl=el("button","btn","Tutup");cl.onclick=function(){pn.remove();if(SV)SV.sh=false};pn.appendChild(cl);v.appendChild(pn);
try{var L=await rpc("chat_story_viewers",{p_id:s.id});if(!L.length)box.appendChild(el("div","empty","Belum ada yang melihat."));
L.forEach(function(p){var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;m.querySelector("small").textContent=ago(p.seen_at);r.appendChild(m);box.appendChild(r)})}catch(e){box.appendChild(el("div","empty",e.message))}}
async function stDel(s){
SV.sh=true;var ok=await ask86("Hapus story ini?","Story akan hilang untuk semua orang.","Hapus");if(SV)SV.sh=false;if(!ok)return;
try{var p=await rpc("chat_story_delete",{p_id:s.id});if(p){try{await sb.storage.from("chat-story").remove([p])}catch(e){}}
STS=STS.filter(function(x){return x.id!==s.id});var G=stGroups();
if(!G.mine){stClose();return}
var g=SV.q[SV.qi];g.list=G.mine.list;if(SV.i>=g.list.length)SV.i=g.list.length-1;stShow()}catch(e){toast(e.message)}}
/* --- buat story --- */
function stNew(){
var o=$("sc87");if(o)o.remove();
SC={mode:"text",bg:0,blob:null,url:"",busy:false};
var c=el("div");c.id="sc87";
c.innerHTML='<div class="chd"><button class="ib" id="cx87"></button><b>Story baru</b><button class="ib" id="cb87"></button></div><div class="cbd" id="cd87"><textarea id="ct87" maxlength="300" placeholder="Ketik story kamu"></textarea><img id="ci87" alt=""><input id="cc87" class="fi" placeholder="Tambahkan keterangan (opsional)" maxlength="300"></div><div class="cft"><div class="cmod"><button id="m1" class="on">Teks</button><button id="m2">Galeri</button><button id="m3">Kamera</button></div><button class="cgo" id="cg87"></button></div>';
root.appendChild(c);
$("cx87").innerHTML=IC.x;$("cb87").innerHTML=IC.pal;$("cg87").innerHTML=IC.send;
$("cx87").onclick=stNewClose;$("cb87").onclick=function(){SC.bg=(SC.bg+1)%STG.length;stSkin()};
$("m1").onclick=function(){SC.mode="text";stSkin()};
$("m2").onclick=function(){stPick(false)};$("m3").onclick=function(){stPick(true)};
$("cg87").onclick=stPost;stSkin();setTimeout(function(){var t=$("ct87");if(t)t.focus()},120)}
function stNewClose(){if(SC&&SC.url){try{URL.revokeObjectURL(SC.url)}catch(e){}}SC=null;var c=$("sc87");if(c)c.remove()}
function stSkin(){
var d=$("cd87");if(!d||!SC)return;var tx=SC.mode==="text";
d.className="cbd"+(tx?"":" ph");d.style.background=tx?STG[SC.bg]:"#000";
if(tx&&SC.bg===5)d.classList.add("lt");
$("ct87").style.display=tx?"":"none";$("ci87").style.display=tx?"none":"";$("cc87").style.display=tx?"none":"";$("cb87").style.visibility=tx?"visible":"hidden";
if(!tx&&SC.url)$("ci87").src=SC.url;
$("m1").className=tx?"on":"";$("m2").className=!tx&&!SC.cam?"on":"";$("m3").className=!tx&&SC.cam?"on":""}
function stPick(cam){
var f=document.createElement("input");f.type="file";f.accept="image/*";if(cam)f.setAttribute("capture","environment");
f.onchange=function(){var x=f.files&&f.files[0];if(!x)return;procImg(x,function(b){if(!b){toast("Foto tidak bisa dipakai.");return}if(SC.url){try{URL.revokeObjectURL(SC.url)}catch(e){}}SC.blob=b;SC.url=URL.createObjectURL(b);SC.mode="photo";SC.cam=cam;stSkin()})};
f.click()}
async function stPost(){
if(!SC||SC.busy)return;var tx=SC.mode==="text",btn=$("cg87");
var body=tx?$("ct87").value.trim():$("cc87").value.trim();
if(tx&&!body){toast("Tulis sesuatu dulu.");return}
if(!tx&&!SC.blob){toast("Pilih foto dulu.");return}
SC.busy=true;btn.disabled=true;
try{
if(!ME)ME=await rpc("chat_me");
if(tx)await rpc("chat_story_add",{p_kind:"text",p_body:body,p_bg:SC.bg,p_path:null});
else{var mime=(SC.blob.type||"").split(";")[0],ext=EX[mime];if(!ext)throw new Error("Format foto tidak didukung.");
var path=ME.user_id+"/s"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
var up=await sb.storage.from("chat-story").upload(path,SC.blob,{contentType:mime,upsert:false});if(up.error)throw new Error("Gagal mengunggah: "+(up.error.message||"coba lagi"));
try{await rpc("chat_story_add",{p_kind:"image",p_body:body,p_bg:0,p_path:path})}catch(e){try{await sb.storage.from("chat-story").remove([path])}catch(x){}throw e}}
stNewClose();toast("Story dibagikan.");stLoad87()}
catch(e){if(SC){SC.busy=false;btn.disabled=false}toast(e.message)}}
`,
    ],
    ["buka", `rtStart();INBS="";await loadInbox();`, `rtStart();INBS="";await loadInbox();stLoad87();`],
    ["tutup", `function shut(fromPop){`, `function shut(fromPop){var _v=$("sv87");if(_v)stClose();`],
  ];
  var CSS = `#st83{padding:6px 0 2px}
#ms83 .stw{display:flex;gap:14px;overflow-x:auto;padding:6px 6px 10px}
#ms83 .stw::-webkit-scrollbar{height:0}
#ms83 .si{flex:none;width:68px;text-align:center;cursor:pointer}
#ms83 .si span{display:block;margin-top:6px;font-size:12px;color:#c9ccd6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ms83 .rg{position:relative;width:66px;height:66px;border-radius:50%;padding:3px;margin:0 auto}
#ms83 .rg.un{background:conic-gradient(#fff,#8d93a3,#f4f5f8,#5d6272,#fff);box-shadow:0 0 14px rgba(255,255,255,.22)}
#ms83 .rg.sn{background:rgba(255,255,255,.22)}
#ms83 .rg.no{background:none;border:1.6px dashed rgba(255,255,255,.4)}
#ms83 .rg .av{width:100%;height:100%;font-size:22px;border:3px solid #07080e}
#ms83 .rg .od{display:none!important}
#ms83 .pl2{position:absolute;right:-3px;bottom:-3px;width:24px;height:24px;border-radius:50%;border:2.5px solid #07080e;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;padding:0;display:flex;align-items:center;justify-content:center}
#ms83 .pl2 svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round}
#sv87,#sc87{position:absolute;inset:0;z-index:25;background:#000;display:flex;flex-direction:column}
#ms83 .sbars{display:flex;gap:4px;padding:calc(env(safe-area-inset-top) + 10px) 10px 0;position:relative;z-index:3}
#ms83 .sbars i{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.3);overflow:hidden}
#ms83 .sbars b{display:block;height:100%;background:#fff}
#ms83 .shd{display:flex;align-items:center;gap:10px;padding:10px 12px;position:relative;z-index:3}
#ms83 .shd .av{width:40px;height:40px;font-size:16px}
#ms83 .shd .sm{flex:1;min-width:0}
#ms83 .shd b{display:block;font-size:15px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 6px rgba(0,0,0,.6)}
#ms83 .shd small{color:rgba(255,255,255,.75);font-size:12.5px}
#ms83 .sbd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:1}
#ms83 .sbd img{max-width:100%;max-height:100%;object-fit:contain}
#ms83 .sbd.tx{padding:80px 28px 100px}
#ms83 .stt{font-size:30px;font-weight:700;line-height:1.3;text-align:center;color:#fff;word-break:break-word;white-space:pre-wrap;text-shadow:0 2px 14px rgba(0,0,0,.35)}
#ms83 .sbd.lt .stt{color:#12141c;text-shadow:none}
#ms83 .stp{position:absolute;color:#aeb2bf;font-size:14px}
#ms83 .scap{position:absolute;left:14px;right:14px;bottom:96px;padding:10px 16px;border-radius:20px;background:rgba(0,0,0,.55);color:#fff;font-size:15px;text-align:center}
#ms83 .stz{position:absolute;left:0;right:0;top:110px;bottom:90px;z-index:2}
#ms83 .sft{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:center;gap:10px;padding:12px 12px calc(env(safe-area-inset-bottom) + 14px);background:linear-gradient(0deg,rgba(0,0,0,.7),rgba(0,0,0,0))}
#ms83 .sft .ib{background:rgba(255,255,255,.18)}
#ms83 .srp{flex:1;min-width:0;padding:13px 18px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.4);color:#fff;font-size:15px;outline:0;font-family:inherit}
#ms83 .sev{display:flex;align-items:center;gap:8px;flex:1;justify-content:flex-start;padding:11px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.4);color:#fff;font-size:14.5px}
#ms83 .sev svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#ms83 .svp{position:absolute;left:0;right:0;bottom:0;z-index:6;max-height:70%;overflow-y:auto;padding:20px 16px calc(env(safe-area-inset-bottom) + 16px);border-radius:28px 28px 0 0;background:#14151d;border-top:1px solid rgba(255,255,255,.18);text-align:left}
#ms83 .svp h3{margin:0 0 6px;text-align:center;font-size:18px}
#ms83 .svp .fl .av{width:42px;height:42px;font-size:17px}
#ms83 .chd{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;position:relative;z-index:3}
#ms83 .chd b{flex:1;text-align:center;font-size:17px}
#ms83 .cbd{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:96px 24px 130px}
#ms83 .cbd textarea{width:100%;height:100%;background:none;border:0;outline:0;resize:none;color:#fff;font-size:30px;font-weight:700;line-height:1.3;text-align:center;font-family:inherit;padding-top:20vh}
#ms83 .cbd textarea::placeholder{color:rgba(255,255,255,.5)}
#ms83 .cbd.lt textarea{color:#12141c}
#ms83 .cbd img{max-width:100%;max-height:100%;object-fit:contain;border-radius:14px}
#ms83 .cbd .fi{position:absolute;left:16px;right:16px;bottom:104px;width:auto;margin:0;background:rgba(0,0,0,.55);border-color:rgba(255,255,255,.3)}
#ms83 .cft{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:center;gap:12px;padding:12px 14px calc(env(safe-area-inset-bottom) + 14px);background:linear-gradient(0deg,rgba(0,0,0,.75),rgba(0,0,0,0))}
#ms83 .cmod{flex:1;display:flex;gap:6px;padding:5px;border-radius:99px;background:rgba(20,21,29,.85);border:1px solid rgba(255,255,255,.16)}
#ms83 .cmod button{flex:1;padding:10px 0;border-radius:99px;border:0;background:none;color:#c9ccd6;font-size:14.5px;font-weight:600}
#ms83 .cmod button.on{background:rgba(255,255,255,.18);color:#fff}
#ms83 .cgo{width:56px;height:56px;border-radius:50%;border:0;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;display:flex;align-items:center;justify-content:center;flex:none;padding:0}
#ms83 .cgo svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
#ms83 .cgo:disabled{opacity:.5}
`;
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("stLoad87") >= 0) continue;
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    t = t.replace("</style>", function () {
      return CSS + "</style>";
    });
    ADDON[i] = t;
    ok++;
  }
  if (!ok) ADDON.push("<script>console.warn('langkah87b gagal: " + bad.join(",") + "')</script>");
})();
