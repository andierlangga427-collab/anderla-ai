// Suka story, profil, dan telepon
(function () {
  var PA = [
    ["sheet", `function openSheet(p,rel){`, `function openSheet(p,rel){if(pf90(p,rel))return;`],
    [
      "tutup",
      `function closeSheet(){var s=$("sh83");if(s)s.classList.remove("on")}`,
      `function closeSheet(){var s=$("sh83");if(s){s.classList.remove("on");s.classList.remove("pf90")}}`,
    ],
    [
      "profil",
      `async function drawProfile(){`,
      `async function drawProfile(){await drawProfile0();try{await pf90me()}catch(e){}}async function drawProfile0(){`,
    ],
    ["simpan", `toast("Profil disimpan.")`, `toast("Profil disimpan.");pf90me()`],
  ];
  var PB = [
    [
      "bubble",
      `if(m.body)b.appendChild(el("span","",m.body));if(m.kind&&m.kind!=="text")b.classList.add("md")}`,
      `if(m.body&&callMsg91(m,b)){}else if(m.body)b.appendChild(el("span","",m.body));if(m.kind&&m.kind!=="text")b.classList.add("md")}`,
    ],
    ["like", `f.appendChild(sd);`, `f.appendChild(sd);f.appendChild(lk91(s));`],
    [
      "suka",
      `"<span>"+(s.views||0)+" dilihat</span>"`,
      `"<span>"+(s.views||0)+" dilihat"+(s.likes?" - "+s.likes+" suka":"")+"</span>"`,
    ],
  ];
  var HOOK = `window.MS.ask=ask86;window.__ms86=1;`;
  var X = `/* ===== langkah 91: profil baru + like story + panggilan suara/video ===== */
IC.phone=S('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>');
IC.vid=S('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3z"/>');
IC.vidoff=S('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3z"/><path d="M3 3l18 18"/>');
IC.micoff=S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path d="M3 3l18 18"/>');
IC.flip=S('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M9.5 13a2.6 2.6 0 0 1 4.6-1.6M14.5 13a2.6 2.6 0 0 1-4.6 1.6"/>');
IC.spk=S('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>');
IC.grid=S('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>');
IC.stp=S('<circle cx="12" cy="12" r="8" stroke-dasharray="3 2.4"/><path d="M12 8.5v7M8.5 12h7"/>');
IC.share=S('<path d="M12 4v11M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/>');
IC.hang=S('<path d="M3 14c5-5 13-5 18 0l-2.5 3-3-1.5v-2.5a9 9 0 0 0-7 0V15.5L5.5 17z"/>');
IC.heart=S('<path d="M12 20s-7.5-4.6-9.2-9.2C1.7 7.5 3.6 4.5 6.7 4.5c1.9 0 3.5 1 5.3 3 1.8-2 3.4-3 5.3-3 3.1 0 5 3 3.9 6.3C19.500 15.400 12 20 12 20z"/>');
IC.hearts=S('<path d="M12 20s-7.5-4.6-9.2-9.2C1.7 7.5 3.6 4.5 6.7 4.5c1.9 0 3.5 1 5.3 3 1.8-2 3.4-3 5.3-3 3.1 0 5 3 3.9 6.3C19.500 15.400 12 20 12 20z" fill="currentColor"/>');
IC.people=S('<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-3.6 2.9-6 6.500-6s6.500 2.400 6.500 6"/><path d="M15.500 4.800a3.400 3.400 0 0 1 0 6.400M18 14.300c2.200.8 3.500 2.700 3.500 5.700"/>');
IC.min=S('<path d="M10 4v6H4M14 20v-6h6M10 10L3 3M14 14l7 7"/>');
IC.pad=S('<rect x="5" y="11" width="14" height="9" rx="2.200"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
IC.chev=S('<path d="M6 15l6-6 6 6"/>');
IC.vf=S('<path d="M12 2.500l2.300 1.700 2.800-.1.900 2.700 2.300 1.700-.9 2.700.9 2.700-2.300 1.700-.9 2.700-2.800-.1L12 21.500l-2.300-1.700-2.800.1-.9-2.700-2.300-1.700.9-2.700-.9-2.700 2.300-1.700.9-2.700 2.800.1z" fill="currentColor" stroke="none"/><path d="M8.300 12.200l2.700 2.700 4.700-5" stroke="#0a0c12" stroke-width="2"/>');
var BLN91=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function joinTxt(iso){if(!iso)return "-";var d=new Date(iso);return BLN91[d.getMonth()]+" "+d.getFullYear()}
function nfmt(n){n=+n||0;if(n>=1000000)return (n/1000000).toFixed(1).replace(".0","")+"jt";if(n>=1000)return (n/1000).toFixed(1).replace(".0","")+"rb";return ""+n}
function pfHero(p,st,mine){
var w=el("div","q9");
w.appendChild(el("div","q9cv"));
var hd=el("div","q9hd");
var ring=el("div","q9r");var a=ava(p);ring.appendChild(a);hd.appendChild(ring);
var nm=el("div","q9nm");var h=el("h3","","");h.appendChild(document.createTextNode(p.name||"Akun"));var vb=el("span","q9vf");vb.innerHTML=IC.vf;vb.style.display="none";h.appendChild(vb);nm.appendChild(h);nm.appendChild(el("div","q9un","@"+(p.username||"")));hd.appendChild(nm);w.appendChild(hd);
var sr=el("div","q9st");
function cell(ic,k,id){var c=el("div","q9c");var i=el("span","q9i");i.innerHTML=ic;var b=el("b","","-");b.id=id;c.appendChild(i);c.appendChild(b);c.appendChild(el("small","",k));sr.appendChild(c)}
var sf=mine?"m":"o";cell(IC.people,"Kontak","q9k"+sf);sr.appendChild(el("i","q9dv"));cell(IC.heart,"Suka","q9l"+sf);
w.appendChild(sr);
if(p.bio)w.appendChild(el("p","q9bio",p.bio));
rpc("chat_profile_stats",mine?{}:{p_user:p.user_id}).then(function(s){
var a1=$("q9k"+sf),a2=$("q9l"+sf);if(a1)a1.textContent=nfmt(s.contacts);if(a2)a2.textContent=nfmt(s.likes);
vb.style.display=s.verified?"inline-flex":"none";
var jn=w.querySelector(".q9j");if(!jn){jn=el("p","q9j","Bergabung "+joinTxt(s.joined));var bio=w.querySelector(".q9bio");if(bio)w.insertBefore(jn,bio.nextSibling);else w.appendChild(jn)}
if(st){st.s=s;if(st.fn)st.fn(s)}}).catch(function(){});
return {w:w,av:a}}
function pfBtn(ic,label,fn,cls){var b=el("button","q9b"+(cls?" "+cls:""));b.innerHTML=ic+(label?"<span>"+label+"</span>":"");b.onclick=fn;return b}
function storyTiles(uid,mine){
var G=stGroups(),g=null;if(mine)g=G.mine;else G.oth.forEach(function(x){if(x.uid===uid)g=x});
var h=el("div","q9tl");
if(!g||!g.list.length){h.appendChild(el("div","q9e",mine?"Kamu belum punya story aktif.":"Belum ada story aktif."));if(mine){var b=el("button","btn pri","Buat story");b.onclick=function(){closeSheet();stNew()};h.appendChild(b)}return h}
var grid=el("div","q9g");
g.list.forEach(function(s){var t=el("div","q9k");
if(s.kind==="text"){t.style.background=STG[s.bg]||STG[0];t.appendChild(el("div","q9kt",s.body||""))}
else{t.style.background="linear-gradient(160deg,#2b2e3a,#0c0d13)";t.appendChild(el("div","q9kt",(s.kind==="video"?"Video":"Foto")+(s.body?": "+s.body:"")))}
var ft=el("div","q9kf");ft.appendChild(el("small","",ago(s.created_at)));if(mine){var l=el("span","q9kl");l.innerHTML=IC.hearts+"<em>"+(s.likes||0)+"</em>";ft.appendChild(l)}t.appendChild(ft);
t.onclick=function(){closeSheet();stOpen(uid)};grid.appendChild(t)});
h.appendChild(grid);return h}
function pfTabs(wrap,infoFn,stFn){
var tabs=el("div","q9tb");var t1=el("button","on");t1.innerHTML=IC.grid;var t2=el("button","");t2.innerHTML=IC.stp;tabs.appendChild(t1);tabs.appendChild(el("i"));tabs.appendChild(t2);wrap.appendChild(tabs);
var pan=el("div","q9pn");wrap.appendChild(pan);
function s1(){t1.classList.add("on");t2.classList.remove("on");pan.innerHTML="";pan.appendChild(stFn())}
function s2(){t2.classList.add("on");t1.classList.remove("on");pan.innerHTML="";pan.appendChild(infoFn())}
t1.onclick=s1;t2.onclick=s2;s1();return {refresh:function(){if(t2.classList.contains("on"))s2();else s1()}}}
function infoCards(p,st){
var g=el("div","q9g2");function card(k,v){var d=el("div","q9d");d.appendChild(el("small","",k));d.appendChild(el("b","",v));g.appendChild(d)}
var s=st.s||{};card("Username","@"+p.username);card("Bergabung",joinTxt(s.joined));card("Kontak",s.contacts==null?"-":""+s.contacts);card("Suka",s.likes==null?"-":""+s.likes);return g}
function pf90(p,rel){
var sh=$("sh83"),c=$("shc83");if(!sh||!c)return false;
c.innerHTML="";sh.classList.add("pf90");
var bk=el("button","ib q9bk");bk.innerHTML=IC.back;bk.onclick=closeSheet;
var st={};var hero=pfHero(p,st,false);c.appendChild(hero.w);hero.w.appendChild(bk);
var ac=el("div","q9a");hero.w.appendChild(ac);
var info=el("div","q9in");hero.w.appendChild(info);
if(rel==="teman"){
ac.appendChild(pfBtn(IC.phone,"",function(){closeSheet();MS.call("voice",p)},"sm"));
ac.appendChild(pfBtn(IC.chat,"Kirim pesan",function(){closeSheet();openThread(p)},"pri"));
ac.appendChild(pfBtn(IC.vid,"",function(){closeSheet();MS.call("video",p)},"sm"))}
else if(rel==="masuk"){if(p.intro)info.appendChild(el("p","q9q",'"'+p.intro+'"'));ac.appendChild(pfBtn(IC.plus,"Terima",function(){respond(p,true)},"pri"));ac.appendChild(pfBtn(IC.x,"Tolak",function(){respond(p,false)}))}
else if(rel==="kirim"){info.appendChild(el("p","q9q","Menunggu persetujuan dari "+p.name+"."));ac.appendChild(pfBtn(IC.x,"Batalkan permintaan",async function(){try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();refresh()}catch(e){toast(e.message)}},"pri"))}
else if(rel==="ditolak"){info.appendChild(el("p","q9q","Permintaan sebelumnya ditolak. Kamu bisa mencoba lagi setelah 7 hari."))}
else{var inp=el("input","fi");inp.placeholder="Pesan perkenalan (opsional)";inp.maxLength=200;info.appendChild(inp);
ac.appendChild(pfBtn(IC.plus,"Kirim permintaan chat",async function(){try{var r=await rpc("chat_request",{p_other:p.user_id,p_intro:inp.value});toast(r==="teman"?"Kalian sudah terhubung.":"Permintaan terkirim.");closeSheet();refresh()}catch(e){toast(e.message)}},"pri"))}
var T=pfTabs(c,function(){return infoCards(p,st)},function(){if(rel==="teman")return storyTiles(p.user_id,false);var e=el("div","q9tl");e.appendChild(el("div","q9e","Story hanya terlihat oleh kontak."));return e});
st.fn=function(){T.refresh()};
var ft=el("div","q9ft");
if(rel==="teman"){var r1=el("button","q9l2 red","Hapus dari kontak");r1.onclick=async function(){if(!(await ask86("Hapus dari kontak?","Riwayat chat tidak akan tampil lagi di layarmu.","Hapus")))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();if(cur&&cur.user_id===p.user_id)hb();refresh()}catch(e){toast(e.message)}};ft.appendChild(r1)}
var r2=el("button","q9l2 red","Laporkan");r2.onclick=function(){reportUser(p)};ft.appendChild(r2);
var r3=el("button","q9l2 red","Blokir");r3.onclick=function(){blockUser(p)};ft.appendChild(r3);
c.appendChild(ft);sh.classList.add("on");sh.scrollTop=0;return true}
async function pf90me(){
var h=$("pb83");if(!h)return;var o=$("pfh90");if(o)o.remove();
if(!ME)ME=await rpc("chat_me");
var wr=el("div","pfWrap");wr.id="pfh90";var st={};var hero=pfHero(ME,st,true);wr.appendChild(hero.w);
hero.av.onclick=function(){var a=h.querySelector(":scope > .av");if(a)a.click()};
var ac=el("div","q9a");hero.w.appendChild(ac);
ac.appendChild(pfBtn(IC.plus,"",function(){stNew()},"sm"));
ac.appendChild(pfBtn(IC.edit,"Edit profil",function(){var f=h.querySelector(".lb");if(f)f.scrollIntoView({behavior:"smooth",block:"start"})},"pri"));
ac.appendChild(pfBtn(IC.share,"Bagikan",async function(){var tx="Ayo chat denganku di Anderla AI: @"+ME.username;try{if(navigator.share){await navigator.share({title:"Anderla AI",text:tx,url:"https://www.anderla-ai.my.id/"})}else{await navigator.clipboard.writeText(tx);toast("Disalin.")}}catch(e){}}));
var T=pfTabs(wr,function(){return infoCards(ME,st)},function(){return storyTiles(ME.user_id,true)});
st.fn=function(){T.refresh()};
wr.appendChild(el("div","pfEd","Edit profil"));
h.insertBefore(wr,h.firstChild)}
/* ===== like story ===== */
function lk91(s){
var b=el("button","ib lk91"+(s.liked?" on":""));b.innerHTML=s.liked?IC.hearts:IC.heart;b.setAttribute("aria-label","Suka");
b.onclick=async function(){var nv=!s.liked;s.liked=nv;b.className="ib lk91"+(nv?" on":"");b.innerHTML=nv?IC.hearts:IC.heart;
try{await rpc("chat_story_like",{p_id:s.id,p_like:nv})}catch(e){s.liked=!nv;b.className="ib lk91"+(s.liked?" on":"");b.innerHTML=s.liked?IC.hearts:IC.heart;toast(e.message)}};
return b}
/* ===== kartu panggilan di chat ===== */
function callMsg91(m,b){
var x=/^Panggilan (suara|video)( - ([0-9][0-9]:[0-9][0-9])| ditolak| tidak terjawab)$/.exec(m.body||"");if(!x)return false;
var vid=x[1]==="video",bad=!x[3];
b.classList.add("cm91");if(bad)b.classList.add("bad");
var ic=el("span","cmi");ic.innerHTML=vid?IC.vid:IC.phone;b.appendChild(ic);
var t=el("span","cmt");t.appendChild(el("b","","Panggilan "+x[1]));t.appendChild(el("small","",x[3]?"Durasi "+x[3]:(x[2].indexOf("ditolak")>0?"Ditolak":"Tidak terjawab")));b.appendChild(t);
var bk=el("button","cmb");bk.innerHTML=IC.phone;bk.setAttribute("aria-label","Telepon lagi");bk.onclick=function(e){e.stopPropagation();if(cur)MS.call(vid?"video":"voice",cur)};b.appendChild(bk);
return true}
/* ===== panggilan ===== */
var CALL=null,ICE=null,ICEt=0,IGN={},CT=0,TONE=0,ACX=null,CMOB=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
function cl(id){return document.getElementById(id)}
async function iceList(){
if(ICE&&Date.now()-ICEt<600000)return ICE;
var def=[{urls:["stun:stun.cloudflare.com:3478"]},{urls:["stun:stun.l.google.com:19302"]}];
try{var s=await sb.auth.getSession();var tk=s&&s.data&&s.data.session&&s.data.session.access_token;
var r=await fetch("/api/ice",{headers:{Authorization:"Bearer "+tk}});if(r.ok){var d=await r.json();if(d.iceServers&&d.iceServers.length){ICE=d.iceServers;ICEt=Date.now();return ICE}}}catch(e){}
return def}
function gather(pc){return new Promise(function(res){if(pc.iceGatheringState==="complete")return res();var t=setTimeout(res,3500);pc.addEventListener("icegatheringstatechange",function(){if(pc.iceGatheringState==="complete"){clearTimeout(t);res()}})})}
var VCON={facingMode:"user",width:{ideal:640},height:{ideal:480},frameRate:{ideal:24}};
async function getMedia(kind){
var au={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
if(kind==="video"){try{return await navigator.mediaDevices.getUserMedia({audio:au,video:VCON})}
catch(e){if(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))toast("Izin kamera ditolak. Aktifkan di pengaturan situs, lanjut suara saja.");else toast("Kamera tidak bisa dibuka ("+((e&&e.name)||"error")+"). Lanjut suara saja.")}}
return await navigator.mediaDevices.getUserMedia({audio:au,video:false})}
function tone(on,incoming){
if(TONE){clearInterval(TONE);TONE=0}
if(!on)return;
function beep(){try{if(!ACX)ACX=new (window.AudioContext||window.webkitAudioContext)();if(ACX.state==="suspended")ACX.resume();
var t=ACX.currentTime;[0,0.35].forEach(function(o){var os=ACX.createOscillator(),g=ACX.createGain();os.frequency.value=incoming?(o?660:520):425;os.type="sine";g.gain.setValueAtTime(0,t+o);g.gain.linearRampToValueAtTime(0.18,t+o+0.03);g.gain.linearRampToValueAtTime(0,t+o+0.28);os.connect(g);g.connect(ACX.destination);os.start(t+o);os.stop(t+o+0.3)});
if(incoming&&navigator.vibrate)navigator.vibrate([300,150,300])}catch(e){}}
beep();TONE=setInterval(beep,2200)}
function fmtT(s){s=Math.max(0,Math.round(s));return pad(Math.floor(s/60))+":"+pad(s%60)}
function callUI(){
var o=cl("cl91");if(o)return o;
o=el("div","");o.id="cl91";
o.innerHTML='<div class="cbg" id="cbg91"></div><video id="rv91" autoplay playsinline></video><div class="ctop"><button class="cround" id="cmin91" aria-label="Kecilkan"></button><div class="ctt"><h2 id="cn91"></h2><p class="cst" id="cs91"></p><p class="cen"><span id="clk91"></span>Terenkripsi secara end-to-end</p></div><button class="cround" id="cmsg91" aria-label="Pesan"></button></div><div class="cmid"><div class="cav" id="cav91"></div></div><video id="lv91" autoplay playsinline muted></video><div class="cbt" id="cb91"></div>';
document.body.appendChild(o);
cl("clk91").innerHTML=IC.pad;cl("cmin91").innerHTML=IC.min;cl("cmsg91").innerHTML=IC.chat;
cl("cmin91").onclick=function(){callMin(true)};
cl("cmsg91").onclick=function(){callToChat()};
return o}
function callToChat(){var C=CALL;if(!C)return;var p=userOf(C.peer.user_id);if(!p.name||p.name==="Akun")p=C.peer;callMin(true);try{if(!root||!root.classList.contains("on"))open84();setTimeout(function(){openThread(p)},700)}catch(e){}}
function callMin(on){var C=CALL;if(!C)return;C.min=on;var o=cl("cl91"),pl=cl("cp91");
if(o)o.classList.toggle("mini",!!on);
if(on){if(!pl){pl=el("button","");pl.id="cp91";pl.onclick=function(){callMin(false)};document.body.appendChild(pl)}callPill()}
else if(pl)pl.remove()}
function callPill(){var C=CALL,pl=cl("cp91");if(!pl)return;if(!C){pl.remove();return}pl.innerHTML=IC.phone+"<span>"+(C.state==="active"?fmtT((Date.now()-C.t0)/1000):(C.state==="end"?"Selesai":"Menghubungkan..."))+" - ketuk untuk kembali</span>"}
function hasLocalVideo(C){return !!(C.local&&C.local.getVideoTracks().length)}
function callDraw(){
var C=CALL;if(!C)return;var o=callUI();
o.className="on k-"+C.kind+(C.rvid?" hasv":"")+(C.state==="incoming"?" inc":"")+(hasLocalVideo(C)?" lvid":"")+(C.min?" mini":"")+(C.state==="ring"||C.state==="conn"||C.state==="prep"?" wait":"");
var cav=cl("cav91"),pu=userOf(C.peer.user_id),pp=pu.avatar?pu:C.peer;
if(cav.getAttribute("data-u")!==C.peer.user_id){cav.innerHTML="";cav.appendChild(ava(pp));cav.setAttribute("data-u",C.peer.user_id);var bg=cl("cbg91"),pv=pu.avatar||C.peer.avatar;bg.style.backgroundImage=pv?"url("+pv+")":"none"}
cl("cn91").textContent=C.peer.name||"Akun";
var tx={incoming:C.kind==="video"?"Panggilan video Anderla AI":"Panggilan suara Anderla AI",prep:"Menyiapkan...",ring:"Berdering...",conn:"Menghubungkan...",active:fmtT((Date.now()-C.t0)/1000),end:C.endTxt||"Panggilan berakhir"}[C.state]||"";
cl("cs91").textContent=tx;callPill();
var b=cl("cb91");var key=C.state+"|"+C.kind+"|"+(C.mute?1:0)+(C.cam?1:0)+(C.spk?1:0)+(hasLocalVideo(C)?1:0);if(b.getAttribute("data-k")===key)return;b.setAttribute("data-k",key);b.innerHTML="";
if(C.state==="incoming"){
b.className="cbt inc";
var row=el("div","cin");
var no=el("button","cbtn rd");no.innerHTML='<span class="ci">'+IC.hang+"</span><em>Tolak</em>";no.onclick=function(){callEnd(true)};row.appendChild(no);
var mid=el("div","cans");var up=el("div","cup");up.innerHTML=IC.chev+IC.chev;mid.appendChild(up);
var yes=el("button","cbtn gn");yes.innerHTML='<span class="ci">'+(C.kind==="video"?IC.vid:IC.phone)+"</span>";mid.appendChild(yes);mid.appendChild(el("em","","Usap ke atas untuk menerima"));
var y0=null,dy=0,moved=false;
yes.addEventListener("pointerdown",function(e){y0=e.clientY;dy=0;moved=false;try{yes.setPointerCapture(e.pointerId)}catch(x){}});
yes.addEventListener("pointermove",function(e){if(y0===null)return;dy=Math.min(0,e.clientY-y0);if(dy<-6)moved=true;yes.style.transform="translateY("+dy+"px)";mid.style.setProperty("--p",Math.min(1,-dy/110))});
function rel(){if(y0===null)return;var d=dy;y0=null;yes.style.transform="";mid.style.setProperty("--p",0);if(d<-90)callAnswer()}
yes.addEventListener("pointerup",rel);yes.addEventListener("pointercancel",function(){y0=null;yes.style.transform=""});
yes.onclick=function(){if(!moved)callAnswer()};
row.appendChild(mid);
var ms=el("button","cbtn");ms.innerHTML='<span class="ci">'+IC.chat+"</span><em>Kirim pesan</em>";ms.onclick=function(){var p=userOf(C.peer.user_id);if(!p.name||p.name==="Akun")p=C.peer;callEnd(true);setTimeout(function(){try{if(!root||!root.classList.contains("on"))open84();setTimeout(function(){openThread(p)},700)}catch(e){}},500)};row.appendChild(ms);
b.appendChild(row);return}
b.className="cbt";
if(C.state==="end")return;
var pn=el("div","cpn");b.appendChild(pn);
function pb(ic,lb,fn,cls){var x=el("button","cbtn"+(cls?" "+cls:""));x.innerHTML='<span class="ci">'+ic+"</span><em>"+lb+"</em>";x.onclick=fn;pn.appendChild(x)}
var lv=hasLocalVideo(C);
if(typeof HTMLMediaElement!=="undefined"&&HTMLMediaElement.prototype.setSinkId&&!CMOB&&!lv)pb(IC.spk,"Speaker",function(){callSpk()},C.spk?"on":"");
pb(lv&&!C.cam?IC.vid:IC.vidoff,lv?(C.cam?"Video mati":"Video"):"Video",function(){callVid()},lv&&!C.cam?"on":"");
if(lv)pb(IC.flip,"Balik",function(){callFlip()});
pb(C.mute?IC.micoff:IC.mic,"Senyapkan",function(){callMute()},C.mute?"on":"");
pb(IC.chat,"Pesan",function(){callToChat()});
pb(IC.hang,"Akhiri",function(){callEnd(true)},"rd")}
function callMute(){var C=CALL;if(!C||!C.local)return;C.mute=!C.mute;C.local.getAudioTracks().forEach(function(t){t.enabled=!C.mute});callDraw()}
async function callVid(){
var C=CALL;if(!C||!C.local||!C.pc||C.state!=="active"&&!hasLocalVideo(C))return;
if(hasLocalVideo(C)){C.cam=!C.cam;C.local.getVideoTracks().forEach(function(t){t.enabled=!C.cam});callDraw();return}
if(C.state!=="active"){toast("Tunggu sampai tersambung.");return}
if(C.busyN)return;C.busyN=true;
try{
var ns=await navigator.mediaDevices.getUserMedia({video:VCON,audio:false});var vt=ns.getVideoTracks()[0];
C.local.addTrack(vt);C.pc.addTrack(vt,C.local);C.cam=false;C.kind="video";
var lv=cl("lv91");lv.srcObject=C.local;lv.style.transform="scaleX(-1)";var pl=lv.play();if(pl&&pl.catch)pl.catch(function(){});
var off=await C.pc.createOffer();await C.pc.setLocalDescription(off);
await rpc("chat_call_neg",{p_id:C.id,p_type:"offer",p_sdp:sdp(C.pc)});C.waitAns=true;callDraw()}
catch(e){toast((e&&e.name==="NotAllowedError")?"Izin kamera ditolak. Aktifkan di pengaturan situs.":("Video tidak bisa dinyalakan"+(e&&e.message?": "+e.message:"")))}
C.busyN=false}
async function callNeg(C,m){
if(!m||!m.sdp||m.seq<=(C.negSeen||0))return;C.negSeen=m.seq;var pc=C.pc;if(!pc)return;
try{
if(m.type==="offer"){if(pc.signalingState!=="stable")return;
await pc.setRemoteDescription(JSON.parse(m.sdp));var an=await pc.createAnswer();await pc.setLocalDescription(an);
await rpc("chat_call_neg",{p_id:C.id,p_type:"answer",p_sdp:sdp(pc)});C.kind="video";callDraw()}
else if(m.type==="answer"&&C.waitAns&&pc.signalingState==="have-local-offer"){C.waitAns=false;await pc.setRemoteDescription(JSON.parse(m.sdp))}
}catch(e){}}
async function callSpk(){var C=CALL;if(!C)return;C.spk=!C.spk;try{await cl("rv91").setSinkId(C.spk?"default":"")}catch(e){}callDraw()}
async function callFlip(){var C=CALL;if(!C||!C.local||!C.pc)return;C.face=C.face==="environment"?"user":"environment";
try{var ns=await navigator.mediaDevices.getUserMedia({video:{facingMode:C.face,width:{ideal:640},height:{ideal:480}},audio:false});var nt=ns.getVideoTracks()[0];
var old=C.local.getVideoTracks()[0];C.pc.getSenders().forEach(function(s){if(s.track&&s.track.kind==="video")s.replaceTrack(nt)});
if(old){C.local.removeTrack(old);old.stop()}C.local.addTrack(nt);nt.enabled=!C.cam;var lv=cl("lv91");lv.srcObject=C.local;lv.style.transform=C.face==="user"?"scaleX(-1)":"none"}catch(e){toast("Kamera tidak bisa dibalik.")}}
function mkPc(C,ice){
var pc=new RTCPeerConnection({iceServers:ice});C.pc=pc;
pc.ontrack=function(e){var rv=cl("rv91");if(!rv)return;
if(!C.rs){C.rs=new MediaStream()}if(e.track&&C.rs.getTracks().indexOf(e.track)<0)C.rs.addTrack(e.track);rv.srcObject=C.rs;var pl=rv.play();if(pl&&pl.catch)pl.catch(function(){});
if(e.track.kind==="video"){C.rvid=true;callDraw()}};
pc.onconnectionstatechange=function(){if(CALL!==C)return;var s=pc.connectionState;
if(s==="connected"){clearTimeout(C.dc);if(C.state!=="active"){C.state="active";C.t0=Date.now();tone(false);callDraw()}}
else if(s==="disconnected"){clearTimeout(C.dc);C.dc=setTimeout(function(){if(CALL===C&&pc.connectionState!=="connected"){C.endTxt="Koneksi terputus";callEnd(true)}},9000)}
else if(s==="failed"){C.endTxt="Koneksi gagal";callEnd(true)}};
return pc}
function addLocal(C,stream){C.local=stream;stream.getTracks().forEach(function(t){C.pc.addTrack(t,stream)});
var lv=cl("lv91");if(lv&&stream.getVideoTracks().length){lv.srcObject=stream;lv.style.transform="scaleX(-1)";var pl=lv.play();if(pl&&pl.catch)pl.catch(function(){})}callDraw()}
function sdp(pc){return JSON.stringify({type:pc.localDescription.type,sdp:pc.localDescription.sdp})}
async function callOut(kind,p){
if(CALL){toast("Kamu masih dalam panggilan.");return}
if(!window.RTCPeerConnection||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast("Browser ini belum mendukung panggilan.");return}
var C=CALL={role:"caller",kind:kind,peer:{user_id:p.user_id,name:p.name,username:p.username,avatar:p.avatar||""},state:"prep",t0:0};callDraw();
try{var stream=await getMedia(kind)}catch(e){CALL=null;callClose();toast("Izin mikrofon ditolak. Aktifkan di pengaturan situs browser.");return}
if(CALL!==C||C.state==="end"){stream.getTracks().forEach(function(t){t.stop()});return}
try{var ice=await iceList();var pc=mkPc(C,ice);addLocal(C,stream);
var off=await pc.createOffer();await pc.setLocalDescription(off);await gather(pc);
if(CALL!==C||C.state==="end"){try{pc.close();stream.getTracks().forEach(function(t){t.stop()})}catch(e){}return}
var r=await rpc("chat_call_start",{p_to:p.user_id,p_kind:stream.getVideoTracks().length?"video":"voice",p_offer:sdp(pc)});
if(CALL!==C||C.state==="end"){try{await rpc("chat_call_end",{p_id:r.id})}catch(e){}return}
C.id=r.id;C.state="ring";tone(true,false);callDraw();callPollSoon()}
catch(e){var m=e&&e.message?e.message:"Panggilan gagal.";callCleanup();toast(m)}}
async function callAnswer(){
var C=CALL;if(!C||C.state!=="incoming")return;C.state="conn";tone(false);callDraw();
try{var stream=await getMedia(C.kind)}catch(e){toast("Izin mikrofon ditolak.");callEnd(true);return}
if(CALL!==C||C.state==="end"){stream.getTracks().forEach(function(t){t.stop()});return}
try{var ice=await iceList();var pc=mkPc(C,ice);
await pc.setRemoteDescription(JSON.parse(C.offer));addLocal(C,stream);
var an=await pc.createAnswer();await pc.setLocalDescription(an);await gather(pc);
await rpc("chat_call_answer",{p_id:C.id,p_answer:sdp(pc)});callPollSoon()}
catch(e){var m=e&&e.message?e.message:"Panggilan gagal.";callCleanup();toast(m)}}
function callClose(){var o=cl("cl91");if(o)o.remove();var p=cl("cp91");if(p)p.remove()}
function callCleanup(){
var C=CALL;tone(false);if(C){clearTimeout(C.dc);try{if(C.pc){C.pc.ontrack=null;C.pc.onconnectionstatechange=null;C.pc.close()}}catch(e){}
try{if(C.local)C.local.getTracks().forEach(function(t){t.stop()})}catch(e){}if(C.id)IGN[C.id]=1}
CALL=null;callClose()}
function callFinish(txt){var C=CALL;if(!C||C.state==="end")return;tone(false);
try{if(C.pc)C.pc.close();if(C.local)C.local.getTracks().forEach(function(t){t.stop()})}catch(e){}
C.state="end";C.endTxt=C.endTxt||txt;if(C.id)IGN[C.id]=1;callDraw();var cb=cl("rv91");if(cb)cb.srcObject=null;setTimeout(function(){if(CALL===C){CALL=null;callClose()}},1600)}
async function callEnd(sendIt){var C=CALL;if(!C)return;var id=C.id;
var t=C.state==="active"?"Panggilan berakhir":C.state==="incoming"?"Panggilan ditolak":"Panggilan dibatalkan";
callFinish(t);if(sendIt&&id){try{await rpc("chat_call_end",{p_id:id})}catch(e){}}}
var CPB=false;
async function callPoll(){
if(CPB)return;CPB=true;
try{
var ok=await loggedIn();if(!ok){CPB=false;return}
var rows=await rpc("chat_call_poll");var C=CALL;
if(!C){
for(var i=0;i<rows.length;i++){var r=rows[i];if(r.role==="callee"&&r.state==="ringing"&&!IGN[r.id]){
CALL={id:r.id,role:"callee",kind:r.kind,peer:r.peer,offer:r.offer,state:"incoming",t0:0};tone(true,true);callDraw();break}}}
else if(C.id){var m=null;rows.forEach(function(r){if(r.id===C.id)m=r});
if(!m){if(C.state!=="end"&&C.state!=="prep")callFinish("Panggilan berakhir")}
else if(m.state==="active"){
if(C.role==="caller"&&!C.ans&&m.answer&&C.pc){C.ans=1;try{await C.pc.setRemoteDescription(JSON.parse(m.answer));C.state="conn";tone(false);callDraw()}catch(e){C.endTxt="Gagal menyambung";callEnd(true)}}
else if(m.neg&&C.pc&&(C.state==="active"||C.state==="conn"))await callNeg(C,m.neg)}
else if(m.state!=="ringing"){
var tx=m.state==="declined"?(C.role==="caller"?"Panggilan ditolak":"Panggilan berakhir"):m.state==="missed"?(C.role==="caller"?"Tidak dijawab":"Panggilan tidak terjawab"):"Panggilan berakhir";
callFinish(tx)}}
}catch(e){}
CPB=false}
function callPollSoon(){setTimeout(callPoll,500);setTimeout(callPoll,1500)}
function callTimer(){if(CALL&&CALL.state==="active"){var e=cl("cs91");if(e)e.textContent=fmtT((Date.now()-CALL.t0)/1000);callPill()}}
function callLoop(){clearInterval(CT);CT=setInterval(function(){if(document.hidden&&!CALL)return;callPoll()},CALL?1500:4000)}
var CLM=0;setInterval(function(){callTimer();var m=CALL?1:0;if(m!==CLM){CLM=m;callLoop()}},500);
callLoop();document.addEventListener("visibilitychange",function(){if(!document.hidden)callPoll()});
setTimeout(callPoll,3000);
window.MS.call=function(kind,p){callOut(kind,p)};
window.MS.callEnd=function(){callEnd(true)};
`;
  var CSS = `#ms83 .sheet.pf90{align-items:stretch;background:#05060a}
#ms83 .sheet.pf90>div{max-height:100%;height:100%;border-radius:0;border:0;padding:0 0 calc(env(safe-area-inset-bottom) + 24px);background:#05060a;overflow-y:auto}
#ms83 .q9{position:relative;padding:0 16px 4px;overflow:hidden}
#ms83 .q9cv{position:absolute;left:0;right:0;top:0;height:210px;z-index:0;background:radial-gradient(circle at 72% 16%,rgba(255,255,255,.75) 0,rgba(210,220,255,.25) 7%,rgba(0,0,0,0) 26%),radial-gradient(1.2px 1.2px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 28% 12%,#fff,transparent),radial-gradient(1.4px 1.4px at 44% 40%,#fff,transparent),radial-gradient(1px 1px at 58% 22%,#fff,transparent),radial-gradient(1.2px 1.2px at 86% 44%,#fff,transparent),radial-gradient(1px 1px at 8% 66%,#fff,transparent),radial-gradient(1px 1px at 92% 10%,#fff,transparent),linear-gradient(180deg,#0a0b12,#05060a)}
#ms83 .q9cv:after{content:"";position:absolute;left:-30%;right:-30%;top:120px;height:300px;border-radius:50%;background:radial-gradient(ellipse at 50% 0,#3a3f4d 0,#14161d 40%,#05060a 70%);border-top:2px solid rgba(235,240,255,.55);box-shadow:0 -8px 30px rgba(190,200,235,.28)}
#ms83 .q9cv:before{content:"";position:absolute;inset:auto 0 0 0;height:90px;background:linear-gradient(180deg,rgba(5,6,10,0),#05060a);z-index:1}
#ms83 .q9bk{position:absolute;z-index:3;left:12px;top:calc(env(safe-area-inset-top) + 10px);background:rgba(0,0,0,.35)}
#ms83 .q9hd{position:relative;z-index:2;display:flex;align-items:center;gap:16px;padding-top:98px}
#ms83 .q9r{flex:none;width:100px;height:100px;border-radius:50%;padding:3px;background:conic-gradient(from 200deg,#fff,#8e94a3,#e9ecf3,#5d6270,#fff);box-shadow:0 0 24px rgba(210,215,230,.25)}
#ms83 .q9r .av{width:100%;height:100%;font-size:40px;border:3px solid #05060a;box-sizing:border-box;margin:0}
#ms83 .q9nm{min-width:0;padding-top:46px}
#ms83 .q9nm h3{margin:0;font-size:22px;font-weight:700;display:flex;align-items:center;gap:7px;word-break:break-word}
#ms83 .q9vf{display:inline-flex;color:#aeb4c2}
#ms83 .q9vf svg{width:22px;height:22px;fill:none;stroke:currentColor}
#ms83 .q9un{color:#8f95a4;font-size:15px;margin-top:2px}
#ms83 .q9st{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;gap:0;margin:20px 0 10px}
#ms83 .q9c{flex:1;max-width:170px;text-align:center}
#ms83 .q9i svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#ms83 .q9c b{display:block;font-size:17px;margin-top:2px}
#ms83 .q9c small{display:block;color:#aab0be;font-size:13px}
#ms83 .q9dv{width:1px;height:58px;background:rgba(255,255,255,.14)}
#ms83 .q9bio,#ms83 .q9j{position:relative;z-index:2;margin:6px 0 0;font-size:15px;color:#e4e7ee;line-height:1.45}
#ms83 .q9j{color:#8f95a4;font-size:13.5px}
#ms83 .q9a{position:relative;z-index:2;display:flex;gap:10px;margin:16px 0 4px}
#ms83 .q9b{height:52px;border-radius:26px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.04);color:#fff;font:inherit;font-size:15px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px;min-width:0}
#ms83 .q9b svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#ms83 .q9b.sm{flex:none;width:64px;padding:0}
#ms83 .q9b.pri{flex:1}
#ms83 .q9b:not(.sm):not(.pri){flex:1}
#ms83 .q9in{position:relative;z-index:2}
#ms83 .q9in .fi{width:100%;box-sizing:border-box;margin-top:10px}
#ms83 .q9q{color:#cfd3de;font-size:14px;margin:10px 0 0}
#ms83 .q9tb{display:flex;align-items:center;margin-top:14px;border-bottom:1px solid rgba(255,255,255,.12)}
#ms83 .q9tb button{flex:1;padding:14px 0 11px;background:none;border:0;border-bottom:3px solid transparent;color:#7d8394;display:flex;justify-content:center;margin:0 22px -1px}
#ms83 .q9tb button.on{color:#fff;border-bottom-color:#fff}
#ms83 .q9tb i{width:1px;height:26px;background:rgba(255,255,255,.14)}
#ms83 .q9tb svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#ms83 .q9pn{padding:14px 14px 4px}
#ms83 .q9g,#ms83 .q9g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#ms83 .q9k{aspect-ratio:3/4;border-radius:18px;padding:12px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.18);overflow:hidden;position:relative}
#ms83 .q9kt{font-size:15px;font-weight:600;word-break:break-word;max-height:70%;overflow:hidden}
#ms83 .q9kf{display:flex;justify-content:space-between;align-items:center;color:rgba(255,255,255,.75);font-size:11.5px}
#ms83 .q9kl{display:inline-flex;align-items:center;gap:4px;color:#ff6b86}
#ms83 .q9kl svg{width:16px;height:16px}
#ms83 .q9kl em{font-style:normal;color:#fff}
#ms83 .q9d{padding:16px 14px;border-radius:20px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03));min-height:70px}
#ms83 .q9d small{display:block;color:#9aa0ae;font-size:12px}
#ms83 .q9d b{display:block;margin-top:6px;font-size:15.5px;word-break:break-word}
#ms83 .q9e{text-align:center;color:#8b91a1;font-size:14px;padding:26px 10px}
#ms83 .q9ft{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:18px 14px 0}
#ms83 .q9l2{padding:10px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:none;font:inherit;font-size:13.5px}
#ms83 .q9l2.red{color:#ff7b7b}
#ms83 .pfWrap .q9hd{padding-top:70px}
#ms83 .pfWrap .q9cv{height:180px}
#ms83 .pfEd{margin:22px 4px 4px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#9aa0ae;text-align:left}
#ms83 #pb83>.av,#ms83 #pb83>.cam{display:none}
#ms83 .lk91 svg{width:25px;height:25px}
#ms83 .lk91.on,#sv87 .lk91.on{color:#ff4d6a}
#ms83 .bb.cm91{display:flex;align-items:center;gap:11px;min-width:210px;padding:10px 12px}
#ms83 .cm91 .cmi{flex:none;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}
#ms83 .cm91.bad .cmi{background:rgba(255,80,95,.22);color:#ff6b78}
#ms83 .cm91 svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#ms83 .cm91 .cmt{flex:1;min-width:0}
#ms83 .cm91 .cmt b{display:block;font-size:14.5px}
#ms83 .cm91 .cmt small{display:block;opacity:.75;font-size:12.5px;margin-top:1px}
#ms83 .cm91.bad .cmt small{color:#ff8d96;opacity:1}
#ms83 .cm91 .cmb{flex:none;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:none;color:inherit;display:flex;align-items:center;justify-content:center}
#cl91{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:none;flex-direction:column;color:#fff;font-family:system-ui,sans-serif;background:#05060a;overflow:hidden}
#cl91.on{display:flex}
#cl91.mini{display:none}
#cl91 .cbg{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(40px) brightness(.34);transform:scale(1.1)}
#cl91:before{content:"";position:absolute;inset:0;z-index:0;background:radial-gradient(1.2px 1.2px at 15% 22%,rgba(255,255,255,.8),transparent),radial-gradient(1px 1px at 72% 12%,rgba(255,255,255,.7),transparent),radial-gradient(1.4px 1.4px at 38% 70%,rgba(255,255,255,.6),transparent),radial-gradient(1px 1px at 88% 58%,rgba(255,255,255,.7),transparent),radial-gradient(ellipse at 50% 18%,rgba(70,74,92,.5),rgba(5,6,10,.93) 72%)}
#cl91 #rv91{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;display:none;z-index:0}
#cl91.hasv #rv91{display:block}
#cl91.hasv:before{background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0) 26%,rgba(0,0,0,0) 60%,rgba(0,0,0,.72))}
#cl91 .ctop{position:relative;z-index:2;display:grid;grid-template-columns:52px 1fr 52px;align-items:start;gap:8px;padding:calc(env(safe-area-inset-top) + 14px) 14px 0}
#cl91 .cround{width:50px;height:50px;border-radius:50%;border:0;background:rgba(255,255,255,.13);color:#fff;display:flex;align-items:center;justify-content:center;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
#cl91 .cround svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#cl91 .ctt{text-align:center;min-width:0;padding-top:2px}
#cl91 h2{margin:0;font-size:21px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#cl91 .cst{margin:4px 0 0;font-size:15px;color:#d7dae4;font-variant-numeric:tabular-nums}
#cl91 .cen{margin:5px 0 0;font-size:12.5px;color:#9ea4b3;display:flex;align-items:center;justify-content:center;gap:5px}
#cl91 .cen svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#cl91 .cen span{display:flex}
#cl91 .cmid{position:relative;z-index:1;flex:1;display:flex;align-items:center;justify-content:center}
#cl91.hasv .cmid{visibility:hidden}
#cl91 .cav{width:190px;height:190px;border-radius:50%;padding:5px;background:conic-gradient(from 200deg,#fff,#8e94a3,#e9ecf3,#5d6270,#fff);position:relative;box-shadow:0 0 40px rgba(200,208,230,.2)}
#cl91 .cav .av{width:100%;height:100%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:72px;font-weight:700;overflow:hidden;border:5px solid #05060a;box-sizing:border-box;color:#fff;background:#3b3f4d;margin:0}
#cl91 .cav .av img{width:100%;height:100%;object-fit:cover}
#cl91.inc .cav{width:230px;height:230px}
#cl91.wait .cav:after,#cl91.inc .cav:after{content:"";position:absolute;inset:-10px;border-radius:50%;border:2px solid rgba(255,255,255,.35);animation:cp91 1.7s ease-out infinite}
@keyframes cp91{0%{transform:scale(.92);opacity:.9}100%{transform:scale(1.22);opacity:0}}
#cl91.inc .cround{visibility:hidden}
#cl91.inc h2{font-size:34px;margin-top:5vh}
#cl91.inc .cst{font-size:16px}
#cl91 #lv91{display:none;position:absolute;z-index:3;right:14px;top:calc(env(safe-area-inset-top) + 92px);width:104px;height:148px;object-fit:cover;border-radius:18px;border:2px solid rgba(255,255,255,.55);background:#111;box-shadow:0 8px 24px rgba(0,0,0,.5)}
#cl91.lvid #lv91{display:block}
#cl91 .cbt{position:relative;z-index:3;width:100%;box-sizing:border-box;padding:0 12px calc(env(safe-area-inset-bottom) + 18px)}
#cl91 .cpn{display:flex;justify-content:space-around;align-items:flex-start;gap:4px;padding:20px 8px 16px;border-radius:34px;background:rgba(22,24,32,.84);border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
#cl91 .cbtn{background:none;border:0;color:#fff;font:inherit;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:58px;padding:0;touch-action:none}
#cl91 .cbtn .ci{width:58px;height:58px;border-radius:50%;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center}
#cl91 .cbtn.on .ci{background:#fff;color:#0a0c12}
#cl91 .cbtn.rd .ci{background:#ff3b45}
#cl91 .cbtn.gn .ci{background:#27d17f;width:78px;height:78px}
#cl91 .cbtn svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#cl91 .cbtn em{font-style:normal;font-size:12.5px;color:#d4d7e2}
#cl91 .cin{display:grid;grid-template-columns:1fr 1.5fr 1fr;align-items:end;justify-items:center;padding:0 6px 8px}
#cl91 .cin .cbtn .ci{width:64px;height:64px}
#cl91 .cin .cbtn.gn .ci{width:78px;height:78px}
#cl91 .cans{display:flex;flex-direction:column;align-items:center;gap:6px;--p:0}
#cl91 .cans em{font-style:normal;font-size:12.5px;color:#d4d7e2;text-align:center;max-width:140px;opacity:calc(1 - var(--p))}
#cl91 .cup{display:flex;flex-direction:column;align-items:center;margin-bottom:-2px;opacity:calc(1 - var(--p))}
#cl91 .cup svg{width:24px;height:16px;fill:none;stroke:#bfc4d1;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;margin-bottom:-6px;animation:ch91 1.3s ease-in-out infinite}
#cl91 .cup svg+svg{animation-delay:.2s}
@keyframes ch91{0%,100%{opacity:.2}50%{opacity:1}}
#cp91{position:fixed;z-index:2147483001;top:calc(env(safe-area-inset-top) + 8px);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:8px 16px;border:0;border-radius:99px;background:#27d17f;color:#04140c;font:inherit;font-size:13px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.45);white-space:nowrap}
#cp91 svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
`;
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("lk91") >= 0) continue;
    var t = s,
      miss = [],
      a,
      b;
    a = t.indexOf("/* ===== langkah 90: profil baru");
    if (a >= 0) {
      b = t.indexOf("window.MS.callEnd=function(){callEnd(true)};", a);
      if (b < 0) {
        bad.push("blok90");
        continue;
      }
      b += "window.MS.callEnd=function(){callEnd(true)};".length;
      t = t.slice(0, a) + X + t.slice(b);
    } else {
      for (var k = 0; k < PA.length; k++) {
        if (t.indexOf(PA[k][1]) < 0) {
          miss.push(PA[k][0]);
          continue;
        }
        t = t.split(PA[k][1]).join(PA[k][2]);
      }
      if (t.indexOf(HOOK) < 0) miss.push("hook");
      else t = t.split(HOOK).join(HOOK + X);
    }
    for (var k2 = 0; k2 < PB.length; k2++) {
      if (t.indexOf(PB[k2][1]) < 0) {
        miss.push(PB[k2][0]);
        continue;
      }
      t = t.split(PB[k2][1]).join(PB[k2][2]);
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
  if (!ok) ADDON.push("<script>console.warn('langkah91b gagal: " + bad.join(",") + "')</script>");
})();
