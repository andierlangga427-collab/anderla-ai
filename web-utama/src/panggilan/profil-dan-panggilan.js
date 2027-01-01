// Profil chat dan panggilan suara/video
(function () {
  var P = [
    [
      "hook",
      `window.MS.ask=ask86;window.__ms86=1;`,
      `window.MS.ask=ask86;window.__ms86=1;/* ===== langkah 90: profil baru + panggilan suara/video ===== */
IC.phone=S('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>');
IC.vid=S('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3z"/>');
IC.vidoff=S('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3z"/><path d="M3 3l18 18"/>');
IC.micoff=S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path d="M3 3l18 18"/>');
IC.flip=S('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M9.5 13a2.6 2.6 0 0 1 4.6-1.6M14.5 13a2.6 2.6 0 0 1-4.6 1.6"/>');
IC.spk=S('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>');
IC.grid=S('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>');
IC.stp=S('<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>');
IC.share=S('<path d="M12 4v11M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/>');
IC.hang=S('<path d="M3 14c5-5 13-5 18 0l-2.5 3-3-1.5v-2.5a9 9 0 0 0-7 0V15.5L5.5 17z"/>');
var BLN90=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function joinTxt(iso){if(!iso)return "-";var d=new Date(iso);return BLN90[d.getMonth()]+" "+d.getFullYear()}
function dMonth(iso){if(!iso)return "-";var d=new Date(iso);return d.getDate()+" "+BLN90[d.getMonth()]+" "+d.getFullYear()}
function pfHero(p,st,mine){
var w=el("div","pfH");
var ring=el("div","pfR");var a=ava(p);ring.appendChild(a);w.appendChild(ring);
w.appendChild(el("h3","pfN",p.name||"Akun"));
w.appendChild(el("div","pfU","@"+(p.username||"")));
var sr=el("div","pfS");
function cell(k,id){var c=el("div","pfC");var b=el("b","", "-");b.id=id;c.appendChild(b);c.appendChild(el("span","",k));sr.appendChild(c)}
cell("Kontak","pfk"+(mine?"m":"o"));cell("Story","pfs"+(mine?"m":"o"));cell("Bergabung","pfj"+(mine?"m":"o"));
w.appendChild(sr);
if(p.bio){w.appendChild(el("p","pfB",p.bio))}
var sfx=mine?"m":"o";
rpc("chat_profile_stats",mine?{}:{p_user:p.user_id}).then(function(s){
var e1=$("pfk"+sfx),e2=$("pfs"+sfx),e3=$("pfj"+sfx);if(e1)e1.textContent=s.contacts;if(e2)e2.textContent=s.friend?s.stories:"-";if(e3)e3.textContent=joinTxt(s.joined);
if(st)st.s=s;if(st&&st.fn)st.fn(s)}).catch(function(){});
return {w:w,av:a}}
function pfRound(ic,label,fn,cls){var b=el("button","pfX"+(cls?" "+cls:""));b.innerHTML=ic+"<span>"+label+"</span>";b.onclick=fn;return b}
function storyTiles(uid,mine){
var G=stGroups(),g=null;if(mine)g=G.mine;else G.oth.forEach(function(x){if(x.uid===uid)g=x});
var h=el("div","pfT2");
if(!g||!g.list.length){h.appendChild(el("div","pfE",mine?"Kamu belum punya story aktif.":"Belum ada story aktif."));if(mine){var b=el("button","btn pri","Buat story");b.onclick=function(){closeSheet();stNew()};h.appendChild(b)}return h}
var grid=el("div","pfG");
g.list.forEach(function(s){var t=el("div","pfK");if(s.kind==="text"){t.style.background=STG[s.bg]||STG[0];t.appendChild(el("div","pfKt",s.body||""))}else{t.style.background="#1a1c25";t.appendChild(el("div","pfKt","Foto"+(s.body?": "+s.body:"")))}t.appendChild(el("small","",ago(s.created_at)));t.onclick=function(){closeSheet();stOpen(uid)};grid.appendChild(t)});
h.appendChild(grid);return h}
function pf90(p,rel){
var sh=$("sh83"),c=$("shc83");if(!sh||!c)return false;
c.innerHTML="";sh.classList.add("pf90");
var top=el("div","pfTop");var bk=el("button","ib");bk.innerHTML=IC.back;bk.onclick=closeSheet;top.appendChild(bk);top.appendChild(el("b","","@"+p.username));top.appendChild(el("span","pfSp"));c.appendChild(top);
var st={};var hero=pfHero(p,st,false);c.appendChild(hero.w);
var ac=el("div","pfA");hero.w.appendChild(ac);
function pri(t,fn){var b=el("button","pfP",t);b.onclick=fn;ac.appendChild(b);return b}
var info=el("div","pfIn");
if(rel==="teman"){
pri("Kirim pesan",function(){closeSheet();openThread(p)});
ac.appendChild(pfRound(IC.phone,"Suara",function(){closeSheet();MS.call("voice",p)}));
ac.appendChild(pfRound(IC.vid,"Video",function(){closeSheet();MS.call("video",p)}))}
else if(rel==="masuk"){if(p.intro)info.appendChild(el("p","pfQ",'"'+p.intro+'"'));pri("Terima",function(){respond(p,true)});var tl=el("button","pfX");tl.innerHTML=IC.x+"<span>Tolak</span>";tl.onclick=function(){respond(p,false)};ac.appendChild(tl)}
else if(rel==="kirim"){info.appendChild(el("p","pfQ","Menunggu persetujuan dari "+p.name+"."));pri("Batalkan permintaan",async function(){try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();refresh()}catch(e){toast(e.message)}})}
else if(rel==="ditolak"){info.appendChild(el("p","pfQ","Permintaan sebelumnya ditolak. Kamu bisa mencoba lagi setelah 7 hari."))}
else{var inp=el("input","fi");inp.placeholder="Pesan perkenalan (opsional)";inp.maxLength=200;info.appendChild(inp);
pri("Kirim permintaan chat",async function(){try{var r=await rpc("chat_request",{p_other:p.user_id,p_intro:inp.value});toast(r==="teman"?"Kalian sudah terhubung.":"Permintaan terkirim.");closeSheet();refresh()}catch(e){toast(e.message)}})}
hero.w.appendChild(info);
var tabs=el("div","pfTb");var t1=el("button","on");t1.innerHTML=IC.grid;var t2=el("button","");t2.innerHTML=IC.stp;tabs.appendChild(t1);tabs.appendChild(t2);c.appendChild(tabs);
var pan=el("div","pfPn");c.appendChild(pan);
function showInfo(){t1.classList.add("on");t2.classList.remove("on");pan.innerHTML="";var g=el("div","pfG2");
function card(k,v){var d=el("div","pfD");d.appendChild(el("small","",k));d.appendChild(el("b","",v));g.appendChild(d)}
var s=st.s||{};card("Username","@"+p.username);card("Bergabung",joinTxt(s.joined));card("Kontak",s.contacts==null?"-":""+s.contacts);card("Story aktif",s.friend?""+s.stories:"-");pan.appendChild(g)}
function showSt(){t2.classList.add("on");t1.classList.remove("on");pan.innerHTML="";if(rel==="teman")pan.appendChild(storyTiles(p.user_id,false));else pan.appendChild(el("div","pfE","Story hanya terlihat oleh kontak."))}
t1.onclick=showInfo;t2.onclick=showSt;st.fn=function(){if(t1.classList.contains("on"))showInfo()};showInfo();
var ft=el("div","pfFt");
if(rel==="teman"){var r1=el("button","pfL red","Hapus dari kontak");r1.onclick=async function(){if(!(await ask86("Hapus dari kontak?","Riwayat chat tidak akan tampil lagi di layarmu.","Hapus")))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();if(cur&&cur.user_id===p.user_id)hb();refresh()}catch(e){toast(e.message)}};ft.appendChild(r1)}
var r2=el("button","pfL red","Laporkan");r2.onclick=function(){reportUser(p)};ft.appendChild(r2);
var r3=el("button","pfL red","Blokir");r3.onclick=function(){blockUser(p)};ft.appendChild(r3);
c.appendChild(ft);sh.classList.add("on");sh.scrollTop=0;return true}
async function pf90me(){
var h=$("pb83");if(!h)return;var o=$("pfh90");if(o)o.remove();
if(!ME)ME=await rpc("chat_me");
var wr=el("div","pfWrap");wr.id="pfh90";var st={};var hero=pfHero(ME,st,true);wr.appendChild(hero.w);
hero.av.onclick=function(){var a=h.querySelector(":scope > .av");if(a)a.click()};
var ac=el("div","pfA");hero.w.appendChild(ac);
ac.appendChild(pfRound(IC.edit,"Edit profil",function(){var f=h.querySelector(".lb");if(f)f.scrollIntoView({behavior:"smooth",block:"start"})}));
ac.appendChild(pfRound(IC.stp,"Story",function(){stNew()}));
ac.appendChild(pfRound(IC.share,"Bagikan",async function(){var tx="Ayo chat denganku di Anderla AI: @"+ME.username;try{if(navigator.share){await navigator.share({title:"Anderla AI",text:tx,url:"https://www.anderla-ai.my.id/"})}else{await navigator.clipboard.writeText(tx);toast("Disalin.")}}catch(e){}}));
var tabs=el("div","pfTb");var t1=el("button","on");t1.innerHTML=IC.grid;var t2=el("button","");t2.innerHTML=IC.stp;tabs.appendChild(t1);tabs.appendChild(t2);wr.appendChild(tabs);
var pan=el("div","pfPn");wr.appendChild(pan);
function showInfo(){t1.classList.add("on");t2.classList.remove("on");pan.innerHTML="";var g=el("div","pfG2");
function card(k,v){var d=el("div","pfD");d.appendChild(el("small","",k));d.appendChild(el("b","",v));g.appendChild(d)}
var s=st.s||{};card("Username","@"+ME.username);card("Bergabung",joinTxt(s.joined));card("Kontak",s.contacts==null?"-":""+s.contacts);card("Story aktif",s.stories==null?"-":""+s.stories);pan.appendChild(g)}
function showSt(){t2.classList.add("on");t1.classList.remove("on");pan.innerHTML="";pan.appendChild(storyTiles(ME.user_id,true))}
t1.onclick=showInfo;t2.onclick=showSt;st.fn=function(){if(t1.classList.contains("on"))showInfo()};showInfo();
wr.appendChild(el("div","pfEd","Edit profil"));
h.insertBefore(wr,h.firstChild)}
/* ===== panggilan ===== */
var CALL=null,ICE=null,ICEt=0,IGN={},CT=0,CPT=0,TONE=0,ACX=null;
function cl(id){return document.getElementById(id)}
async function iceList(){
if(ICE&&Date.now()-ICEt<600000)return ICE;
var def=[{urls:["stun:stun.cloudflare.com:3478"]},{urls:["stun:stun.l.google.com:19302"]}];
try{var s=await sb.auth.getSession();var tk=s&&s.data&&s.data.session&&s.data.session.access_token;
var r=await fetch("/api/ice",{headers:{Authorization:"Bearer "+tk}});if(r.ok){var d=await r.json();if(d.iceServers&&d.iceServers.length){ICE=d.iceServers;ICEt=Date.now();return ICE}}}catch(e){}
return def}
function gather(pc){return new Promise(function(res){if(pc.iceGatheringState==="complete")return res();var t=setTimeout(res,3500);pc.addEventListener("icegatheringstatechange",function(){if(pc.iceGatheringState==="complete"){clearTimeout(t);res()}})})}
async function getMedia(kind){
var au={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
if(kind==="video"){try{return await navigator.mediaDevices.getUserMedia({audio:au,video:{facingMode:"user",width:{ideal:640},height:{ideal:480},frameRate:{ideal:24}}})}catch(e){if(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))throw e}}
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
var o=cl("cl90");if(o)return o;
o=el("div","");o.id="cl90";
o.innerHTML='<div class="cbg" id="cbg90"></div><video id="rv90" autoplay playsinline></video><div class="cmid"><div class="cav" id="cav90"></div><h2 id="cn90"></h2><p class="cst" id="cs90"></p><p class="cen"><i></i>Terenkripsi</p></div><video id="lv90" autoplay playsinline muted></video><div class="cbt" id="cb90"></div>';
document.body.appendChild(o);return o}
function callDraw(){
var C=CALL;if(!C)return;var o=callUI();o.className="on k-"+C.kind+(C.rvid?" hasv":"")+(C.state==="incoming"?" inc":"");
var cav=cl("cav90");if(!cav.firstChild||cav.getAttribute("data-u")!==C.peer.user_id){cav.innerHTML="";cav.appendChild(ava(userOf(C.peer.user_id).avatar?userOf(C.peer.user_id):C.peer));cav.setAttribute("data-u",C.peer.user_id);
var bg=cl("cbg90"),pv=userOf(C.peer.user_id).avatar||C.peer.avatar;bg.style.backgroundImage=pv?"url("+pv+")":"none"}
cl("cn90").textContent=C.peer.name||"Akun";
var tx={incoming:C.kind==="video"?"Panggilan video masuk":"Panggilan suara masuk",prep:"Menyiapkan...",ring:"Berdering...",conn:"Menghubungkan...",active:fmtT((Date.now()-C.t0)/1000),end:C.endTxt||"Panggilan berakhir"}[C.state]||"";
cl("cs90").textContent=tx;
var b=cl("cb90");var key=C.state+"|"+C.kind+"|"+(C.mute?1:0)+(C.cam?1:0);if(b.getAttribute("data-k")===key)return;b.setAttribute("data-k",key);b.innerHTML="";
function rb(ic,lb,fn,cls){var x=el("button","cbtn"+(cls?" "+cls:""));x.innerHTML='<span class="ci">'+ic+"</span><em>"+lb+"</em>";x.onclick=fn;b.appendChild(x);return x}
if(C.state==="incoming"){
b.className="cbt inc";
var l=el("div","cbm");var m=el("button","cmsg","Kirim pesan");m.onclick=function(){var p=userOf(C.peer.user_id);callEnd(true);setTimeout(function(){try{if(!root||!root.classList.contains("on"))open84();setTimeout(function(){openThread(p)},700)}catch(e){}},500)};l.appendChild(m);b.appendChild(l);
var row=el("div","cin");
var no=el("button","cbtn rd");no.innerHTML='<span class="ci">'+IC.hang+"</span><em>Tolak</em>";no.onclick=function(){callEnd(true)};row.appendChild(no);
var yes=el("button","cbtn gn up");yes.innerHTML='<span class="ci">'+(C.kind==="video"?IC.vid:IC.phone)+"</span><em>Geser ke atas / ketuk</em>";
var y0=null;yes.addEventListener("pointerdown",function(e){y0=e.clientY});yes.addEventListener("pointermove",function(e){if(y0!==null&&y0-e.clientY>70){y0=null;callAnswer()}});yes.addEventListener("pointerup",function(){y0=null});yes.onclick=function(){callAnswer()};row.appendChild(yes);b.appendChild(row);return}
b.className="cbt";
if(C.state==="end"){return}
var pn=el("div","cpn");b.appendChild(pn);
function pb(ic,lb,fn,cls){var x=el("button","cbtn"+(cls?" "+cls:""));x.innerHTML='<span class="ci">'+ic+"</span><em>"+lb+"</em>";x.onclick=fn;pn.appendChild(x)}
if(C.kind==="video"){pb(C.cam?IC.vidoff:IC.vid,C.cam?"Video mati":"Video",function(){callCam()},C.cam?"on":"");pb(IC.flip,"Balik",function(){callFlip()})}
if(typeof HTMLMediaElement!=="undefined"&&HTMLMediaElement.prototype.setSinkId&&C.kind==="voice"&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent))pb(IC.spk,"Speaker",function(){callSpk()},C.spk?"on":"");
pb(C.mute?IC.micoff:IC.mic,"Senyapkan",function(){callMute()},C.mute?"on":"");
pb(IC.hang,"Akhiri",function(){callEnd(true)},"rd")}
function callMute(){var C=CALL;if(!C||!C.local)return;C.mute=!C.mute;C.local.getAudioTracks().forEach(function(t){t.enabled=!C.mute});callDraw()}
function callCam(){var C=CALL;if(!C||!C.local)return;C.cam=!C.cam;C.local.getVideoTracks().forEach(function(t){t.enabled=!C.cam});callDraw()}
async function callSpk(){var C=CALL;if(!C)return;C.spk=!C.spk;try{await cl("rv90").setSinkId(C.spk?"default":"")}catch(e){}callDraw()}
async function callFlip(){var C=CALL;if(!C||!C.local||!C.pc)return;C.face=C.face==="environment"?"user":"environment";
try{var ns=await navigator.mediaDevices.getUserMedia({video:{facingMode:C.face,width:{ideal:640},height:{ideal:480}},audio:false});var nt=ns.getVideoTracks()[0];
var old=C.local.getVideoTracks()[0];C.pc.getSenders().forEach(function(s){if(s.track&&s.track.kind==="video")s.replaceTrack(nt)});
if(old){C.local.removeTrack(old);old.stop()}C.local.addTrack(nt);nt.enabled=!C.cam;var lv=cl("lv90");lv.srcObject=C.local;lv.style.transform=C.face==="user"?"scaleX(-1)":"none"}catch(e){toast("Kamera tidak bisa dibalik.")}}
function mkPc(C,ice){
var pc=new RTCPeerConnection({iceServers:ice});C.pc=pc;
pc.ontrack=function(e){var rv=cl("rv90");if(!rv)return;
if(!C.rs){C.rs=new MediaStream()}if(e.track&&C.rs.getTracks().indexOf(e.track)<0)C.rs.addTrack(e.track);rv.srcObject=C.rs;var pl=rv.play();if(pl&&pl.catch)pl.catch(function(){});
if(e.track.kind==="video"){C.rvid=true;callDraw()}};
pc.onconnectionstatechange=function(){if(CALL!==C)return;var s=pc.connectionState;
if(s==="connected"){clearTimeout(C.dc);if(C.state!=="active"){C.state="active";C.t0=Date.now();tone(false);callDraw()}}
else if(s==="disconnected"){clearTimeout(C.dc);C.dc=setTimeout(function(){if(CALL===C&&pc.connectionState!=="connected"){C.endTxt="Koneksi terputus";callEnd(true)}},9000)}
else if(s==="failed"){C.endTxt="Koneksi gagal";callEnd(true)}};
return pc}
function addLocal(C,stream){C.local=stream;stream.getTracks().forEach(function(t){C.pc.addTrack(t,stream)});
var lv=cl("lv90");if(lv&&stream.getVideoTracks().length){lv.srcObject=stream;lv.style.transform="scaleX(-1)";var pl=lv.play();if(pl&&pl.catch)pl.catch(function(){})}}
function sdp(pc){return JSON.stringify({type:pc.localDescription.type,sdp:pc.localDescription.sdp})}
async function callOut(kind,p){
if(CALL){toast("Kamu masih dalam panggilan.");return}
if(!window.RTCPeerConnection||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast("Browser ini belum mendukung panggilan.");return}
var C=CALL={role:"caller",kind:kind,peer:{user_id:p.user_id,name:p.name,username:p.username,avatar:p.avatar||""},state:"prep",t0:0};callDraw();
try{var stream=await getMedia(kind)}catch(e){CALL=null;callClose();toast("Izin mikrofon"+(kind==="video"?"/kamera":"")+" ditolak. Aktifkan di pengaturan browser.");return}
if(CALL!==C||C.state==="end"){stream.getTracks().forEach(function(t){t.stop()});return}
try{var ice=await iceList();var pc=mkPc(C,ice);addLocal(C,stream);
var off=await pc.createOffer();await pc.setLocalDescription(off);await gather(pc);
if(CALL!==C||C.state==="end"){try{pc.close();stream.getTracks().forEach(function(t){t.stop()})}catch(e){}return}
var r=await rpc("chat_call_start",{p_to:p.user_id,p_kind:kind,p_offer:sdp(pc)});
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
function callClose(){var o=cl("cl90");if(o)o.remove()}
function callCleanup(){
var C=CALL;tone(false);if(C){clearTimeout(C.dc);try{if(C.pc){C.pc.ontrack=null;C.pc.onconnectionstatechange=null;C.pc.close()}}catch(e){}
try{if(C.local)C.local.getTracks().forEach(function(t){t.stop()})}catch(e){}if(C.id)IGN[C.id]=1}
CALL=null;callClose()}
function callFinish(txt){var C=CALL;if(!C||C.state==="end")return;tone(false);
try{if(C.pc)C.pc.close();if(C.local)C.local.getTracks().forEach(function(t){t.stop()})}catch(e){}
C.state="end";C.endTxt=C.endTxt||txt;if(C.id)IGN[C.id]=1;callDraw();var cb=cl("rv90");if(cb)cb.srcObject=null;setTimeout(function(){if(CALL===C){CALL=null;callClose()}},1600)}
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
if(C.role==="caller"&&!C.ans&&m.answer&&C.pc){C.ans=1;try{await C.pc.setRemoteDescription(JSON.parse(m.answer));C.state="conn";tone(false);callDraw()}catch(e){C.endTxt="Gagal menyambung";callEnd(true)}}}
else if(m.state!=="ringing"){
var tx=m.state==="declined"?(C.role==="caller"?"Panggilan ditolak":"Panggilan berakhir"):m.state==="missed"?(C.role==="caller"?"Tidak dijawab":"Panggilan tidak terjawab"):"Panggilan berakhir";
callFinish(tx)}}
}catch(e){}
CPB=false}
function callPollSoon(){setTimeout(callPoll,500);setTimeout(callPoll,1500)}
function callTimer(){if(CALL&&CALL.state==="active"){var e=cl("cs90");if(e)e.textContent=fmtT((Date.now()-CALL.t0)/1000)}}
function callLoop(){clearInterval(CT);CT=setInterval(function(){if(document.hidden&&!CALL)return;callPoll()},CALL?1500:4000)}
var CLM=0;setInterval(function(){callTimer();var m=CALL?1:0;if(m!==CLM){CLM=m;callLoop()}},500);
callLoop();document.addEventListener("visibilitychange",function(){if(!document.hidden)callPoll()});
setTimeout(callPoll,3000);
window.MS.call=function(kind,p){callOut(kind,p)};
window.MS.callEnd=function(){callEnd(true)};
`,
    ],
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
  var CSS = `#ms83 .sheet.pf90{align-items:stretch;background:#06070c}
#ms83 .sheet.pf90>div{max-height:100%;height:100%;border-radius:0;border:0;padding:0 0 calc(env(safe-area-inset-bottom) + 24px);background:radial-gradient(ellipse at 50% 0%,#2a2c35 0%,rgba(42,44,53,0) 60%),#06070c;overflow-y:auto}
#ms83 .pfTop{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 12px 6px}
#ms83 .pfTop b{flex:1;text-align:center;font-size:15.5px;letter-spacing:.02em}
#ms83 .pfSp{width:38px}
#ms83 .pfH{text-align:center;padding:8px 18px 4px}
#ms83 .pfR{width:122px;height:122px;margin:6px auto 12px;border-radius:50%;padding:4px;background:conic-gradient(from 200deg,#fff,#8e94a3,#e9ecf3,#5d6270,#fff);box-shadow:0 0 28px rgba(210,215,230,.18)}
#ms83 .pfR .av{width:100%;height:100%;font-size:46px;border:3px solid #06070c;box-sizing:border-box;margin:0}
#ms83 .pfN{margin:0;font-size:22px;font-weight:700;letter-spacing:.01em}
#ms83 .pfU{color:#9aa0ae;font-size:14.5px;margin-top:3px}
#ms83 .pfS{display:flex;justify-content:center;gap:10px;margin:16px 0 4px}
#ms83 .pfC{flex:1;max-width:116px;padding:11px 4px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
#ms83 .pfC b{display:block;font-size:16px;white-space:nowrap}
#ms83 .pfC span{display:block;margin-top:2px;font-size:11.5px;color:#9aa0ae}
#ms83 .pfB{margin:12px 0 0;color:#d9dce6;font-size:14.5px;line-height:1.45}
#ms83 .pfA{display:flex;justify-content:center;align-items:stretch;gap:10px;margin:16px 0 6px;flex-wrap:wrap}
#ms83 .pfP{flex:1 1 150px;max-width:230px;padding:13px 16px;border-radius:99px;border:1px solid #fff;background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;font:inherit;font-size:15px;font-weight:700}
#ms83 .pfX{min-width:74px;padding:9px 12px;border-radius:22px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;font:inherit;display:flex;flex-direction:column;align-items:center;gap:4px}
#ms83 .pfX svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#ms83 .pfX span{font-size:12px}
#ms83 .pfIn{margin-top:6px}
#ms83 .pfIn .fi{width:100%;box-sizing:border-box}
#ms83 .pfQ{color:#cfd3de;font-size:14px;margin:8px 0}
#ms83 .pfTb{display:flex;margin-top:16px;border-top:1px solid rgba(255,255,255,.1)}
#ms83 .pfTb button{flex:1;padding:12px 0;background:none;border:0;border-bottom:2px solid transparent;color:#7d8394;display:flex;justify-content:center}
#ms83 .pfTb button.on{color:#fff;border-bottom-color:#fff}
#ms83 .pfTb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#ms83 .pfPn{padding:14px 14px 4px}
#ms83 .pfG2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#ms83 .pfD{padding:16px 14px;border-radius:22px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03));min-height:70px}
#ms83 .pfD small{display:block;color:#9aa0ae;font-size:12px}
#ms83 .pfD b{display:block;margin-top:6px;font-size:15.5px;word-break:break-word}
#ms83 .pfG{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#ms83 .pfK{min-height:140px;border-radius:22px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.12);overflow:hidden}
#ms83 .pfKt{font-size:15px;font-weight:600;word-break:break-word;max-height:90px;overflow:hidden}
#ms83 .pfK small{color:rgba(255,255,255,.7);font-size:11.5px}
#ms83 .pfE{text-align:center;color:#8b91a1;font-size:14px;padding:24px 10px}
#ms83 .pfFt{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:18px 14px 0}
#ms83 .pfL{padding:10px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:none;color:#fff;font:inherit;font-size:13.5px}
#ms83 .pfL.red{color:#ff7b7b}
#ms83 .pfWrap .pfH{padding-top:2px}
#ms83 .pfEd{margin:22px 4px 4px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#9aa0ae;text-align:left}
#ms83 #pb83>.av,#ms83 #pb83>.cam{display:none}
#cl90{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;justify-content:space-between;color:#fff;font-family:system-ui,sans-serif;background:#07080d;overflow:hidden}
#cl90.on{display:flex}
#cl90 .cbg{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(38px) brightness(.38);transform:scale(1.1)}
#cl90:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 20%,rgba(70,74,90,.55),rgba(7,8,13,.92) 70%)}
#cl90 #rv90{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;display:none}
#cl90.hasv #rv90{display:block}
#cl90.hasv:before{background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0) 28%,rgba(0,0,0,0) 62%,rgba(0,0,0,.7))}
#cl90 .cmid{position:relative;z-index:1;text-align:center;margin-top:calc(env(safe-area-inset-top) + 9vh);padding:0 20px}
#cl90.hasv .cmid{margin-top:calc(env(safe-area-inset-top) + 18px)}
#cl90.hasv .cav{display:none}
#cl90 .cav{width:150px;height:150px;margin:0 auto 22px;border-radius:50%;padding:5px;background:conic-gradient(from 200deg,#fff,#8e94a3,#e9ecf3,#5d6270,#fff);position:relative}
#cl90 .cav .av{width:100%;height:100%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:58px;font-weight:700;overflow:hidden;border:4px solid #07080d;box-sizing:border-box;color:#fff;background:#3b3f4d}
#cl90 .cav .av img{width:100%;height:100%;object-fit:cover}
#cl90.inc .cav:after,#cl90 .cav.ring:after{content:"";position:absolute;inset:-8px;border-radius:50%;border:2px solid rgba(255,255,255,.35);animation:cp90 1.6s ease-out infinite}
@keyframes cp90{0%{transform:scale(.92);opacity:.9}100%{transform:scale(1.25);opacity:0}}
#cl90 h2{margin:0;font-size:26px;font-weight:700}
#cl90 .cst{margin:8px 0 0;font-size:16px;color:#d4d7e2;font-variant-numeric:tabular-nums}
#cl90 .cen{margin:10px 0 0;font-size:12.5px;color:#9aa0ae;display:flex;align-items:center;justify-content:center;gap:6px}
#cl90 .cen i{width:9px;height:11px;border:1.6px solid #9aa0ae;border-radius:2px;position:relative;margin-top:2px}
#cl90 .cen i:before{content:"";position:absolute;left:1px;top:-6px;width:5px;height:5px;border:1.6px solid #9aa0ae;border-bottom:0;border-radius:4px 4px 0 0}
#cl90 #lv90{display:none;position:absolute;z-index:2;right:14px;top:calc(env(safe-area-inset-top) + 14px);width:104px;height:148px;object-fit:cover;border-radius:18px;border:2px solid rgba(255,255,255,.55);background:#111;box-shadow:0 8px 24px rgba(0,0,0,.5)}
#cl90.k-video #lv90{display:block}
#cl90 .cbt{position:relative;z-index:3;width:100%;box-sizing:border-box;padding:0 12px calc(env(safe-area-inset-bottom) + 18px)}
#cl90 .cpn{display:flex;justify-content:space-around;align-items:flex-start;gap:6px;padding:18px 10px 16px;border-radius:34px;background:rgba(26,28,38,.82);border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
#cl90 .cbtn{background:none;border:0;color:#fff;font:inherit;display:flex;flex-direction:column;align-items:center;gap:7px;min-width:62px;padding:0}
#cl90 .cbtn .ci{width:58px;height:58px;border-radius:50%;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center}
#cl90 .cbtn.on .ci{background:#fff;color:#0a0c12}
#cl90 .cbtn.rd .ci{background:#ff3b45}
#cl90 .cbtn.gn .ci{background:#27d17f;animation:up90 1.3s ease-in-out infinite}
#cl90 .cbtn svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#cl90 .cbtn em{font-style:normal;font-size:12px;color:#d4d7e2}
#cl90 .cbtn.rd .ci svg{transform:rotate(0deg)}
@keyframes up90{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
#cl90 .cin{display:flex;justify-content:space-around;align-items:flex-end;padding:10px 20px 6px}
#cl90 .cin .cbtn .ci{width:68px;height:68px}
#cl90 .cbm{text-align:center;margin-bottom:26px}
#cl90 .cmsg{padding:10px 22px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:14px}
#cl90.hasv .cmid{text-align:left;padding-right:140px}
#cl90.hasv .cen{justify-content:flex-start}
`;
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("pf90me") >= 0) continue;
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
  if (!ok) ADDON.push("<script>console.warn('langkah90b gagal: " + bad.join(",") + "')</script>");
})();
