// Perbaikan pesan
ADDON.unshift(
  `<script>(function(){function sw(){var c=document.body?document.body.children:[];for(var i=c.length-1;i>=0;i--){var n=c[i];if(n.tagName==="SCRIPT"||n.id==="ms83")continue;var t=n.textContent||"";if(t.length<160&&/^(PESAN|CEK) (v[0-9]|83)/.test(t))n.remove()}}sw();var k=0,iv=setInterval(function(){sw();if(++k>40)clearInterval(iv)},300);try{new MutationObserver(sw).observe(document.body,{childList:true})}catch(e){}})();</script>`,
);
(function () {
  var P = [
    [
      "komposer",
      `<div class="cm" id="cm83"><button class="pls" id="pl83" aria-label="Lampiran">'+IC.plus+'</button><textarea id="ta83" rows="1" maxlength="2000" placeholder="Ketik pesan"></textarea><button class="snd" id="sn83" aria-label="Kirim">'+IC.mic+'</button></div>`,
      `<div class="cm" id="cm83"><div class="pill"><button class="pi" id="em86" aria-label="Emoji">'+IC.emo+'</button><textarea id="ta83" rows="1" maxlength="2000" placeholder="Pesan"></textarea><button class="pi" id="pl83" aria-label="Lampiran">'+IC.clip+'</button><button class="pi" id="cam86" aria-label="Kamera">'+IC.cam+'</button></div><button class="snd" id="sn83" aria-label="Kirim">'+IC.mic+'</button></div><div class="ep" id="ep86"></div>`,
    ],
    [
      "init",
      `ta.style.height=Math.min(110,ta.scrollHeight)+"px";sendIc()});`,
      `ta.style.height=Math.min(110,ta.scrollHeight)+"px";sendIc()});x86init();`,
    ],
    [
      "sendIc",
      `b._t=t;b.innerHTML=t?IC.send:IC.mic}}`,
      `b._t=t;b.innerHTML=t?IC.send:IC.mic;var cb=$("cam86");if(cb)cb.style.display=t?"none":""}}`,
    ],
    [
      "ava",
      `a.style.background="hsl("+hue(n)+",38%,36%)"}return a}`,
      `a.style.background="hsl("+hue(n)+",38%,36%)"}if(p&&p.user_id&&p.user_id!==MYID){var od=el("i","od");od.setAttribute("data-u",p.user_id);a.appendChild(od)}return a}`,
    ],
    [
      "openThread",
      `cur=p;TH=[];sig="";reply=null;editing=0;pend=[];`,
      `cur=p;TH=[];sig="";reply=null;editing=0;pend=[];tyOpen(p);`,
    ],
    ["hdr", `$("c83u").textContent="@"+p.username;`, `hdrSub();`],
    ["show", `function show(v){`, `function show(v){if(v!=="c")tyClose();if(EP)emoClose(false);`],
    ["shut", `function shut(fromPop){`, `function shut(fromPop){tyClose();`],
    [
      "inbox",
      `async function loadInbox(){try{INB=await rpc("chat_inbox")}catch(e){return}`,
      `async function loadInbox(){var nx;try{nx=await rpc("chat_inbox")}catch(e){return}INB=nx;var js=JSON.stringify(nx);`,
    ],
    [
      "inbox2",
      `drawTabs();drawList();badge(INB.reduce(`,
      `if(js!==INBS){INBS=js;drawTabs();drawList()}badge(INB.reduce(`,
    ],
    ["open84", `rtStart();await loadInbox();`, `rtStart();INBS="";await loadInbox();`],
    [
      "balas",
      `it("Balas",IC.reply,function(){editing=0;reply=m;rpBar();$("ta83").focus()});`,
      `it("Balas",IC.reply,function(){editing=0;reply=m;rpBar();$("ta83").focus()});if(m.kind==="text"||!m.kind||m.media_path)it("Teruskan",IC.fwd,function(){fwd86(m)});`,
    ],
    [
      "picker",
      `ALL.forEach(function(e){var b=el("button","",e);b.onclick=function(ev2){ev2.stopPropagation();pick(e)};pk.appendChild(b)});`,
      `emoFill(pk,function(e){pick(e)});`,
    ],
    [
      "c1",
      `if(!confirm("Hapus dari kontak? Riwayat chat tidak akan tampil lagi."))return;`,
      `if(!(await ask86("Hapus dari kontak?","Riwayat chat tidak akan tampil lagi di layarmu.","Hapus")))return;`,
    ],
    [
      "c2",
      `if(!confirm("Blokir "+p.name+"? Kalian tidak akan saling melihat dan tidak bisa berkirim pesan."))return;`,
      `if(!(await ask86("Blokir "+p.name+"?","Kalian tidak akan saling melihat dan tidak bisa berkirim pesan.","Blokir")))return;`,
    ],
    [
      "c3",
      `var why=prompt("Alasan laporan (singkat):","");`,
      `var why=await ask86("Laporkan","Ceritakan singkat alasannya. Laporan dikirim ke admin.","Laporkan","Alasan laporan");`,
    ],
    [
      "c4",
      `if(!confirm("Hapus dari kontak?"))return;`,
      `if(!(await ask86("Hapus dari kontak?","Riwayat chat tidak akan tampil lagi di layarmu.","Hapus")))return;`,
    ],
    [
      "c5",
      `if(!confirm("Hapus pesan ini untuk saya saja? Pesan tetap ada di HP lawan bicara."))return;`,
      `if(!(await ask86("Hapus untuk saya?","Pesan hanya hilang dari layarmu. Pesan tetap ada di HP lawan bicara.","Hapus")))return;`,
    ],
    [
      "c6",
      `if(!confirm("Hapus pesan ini untuk semua orang?"))return;`,
      `if(!(await ask86("Hapus untuk semua?","Pesan akan hilang dari layarmu dan layar lawan bicara. Yang tersisa hanya tulisan Pesan ini dihapus.","Hapus")))return;`,
    ],
    ["send", `if(!t)return;busy=true;`, `if(!t)return;busy=true;tySend(0);`],
    [
      "rec1",
      `$("cm83").style.display="none";$("rc83").classList.add("on");`,
      `$("cm83").style.display="none";if(EP)emoClose(false);tySend(2);$("rc83").classList.add("on");`,
    ],
    [
      "rec2",
      `$("rc83").classList.remove("on");$("cm83").style.display="";`,
      `$("rc83").classList.remove("on");$("cm83").style.display="";tySend(0);`,
    ],
    ["cek", `document.body.appendChild(d);setTimeout(function(){d.remove()},4000)`, ``],
    [
      "akhir",
      `setInterval(function(){if(!document.hidden)pollBadge()},30000);`,
      `setInterval(function(){if(!document.hidden)pollBadge()},30000);
/* ===== langkah 86 ===== */
IC.fwd=S('<path d="M15 7l5 5-5 5"/><path d="M20 12H9a5 5 0 0 0-5 5"/>');
IC.emo=S('<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.6 2.2 2.3 3.5 2.3s2.5-.7 3.5-2.3"/><path d="M9 9.5v.5M15 9.5v.5"/>');
IC.kbd=S('<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>');
IC.clip=S('<path d="M20 11.5l-8 8a5 5 0 0 1-7-7l9-9a3.3 3.3 0 0 1 4.7 4.7l-9 9a1.7 1.7 0 0 1-2.4-2.4l8-8"/>');
IC.bks=S('<path d="M21 6H9l-6 6 6 6h12z"/><path d="M13 9.5l5 5M18 9.5l-5 5"/>');
var MYID="",ONL={},PC=null,INBS="",TY=null,TYS=0,TYT=0,TYL=0,TYI=0,LIN=-1,OBT=0,EP=false,EOK=null,ECA=null,ETAB=0,RC86="anderla:emo86";
/* --- emoji --- */
function rng(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r}
function hexl(s){var r=[];s.split(" ").forEach(function(x){if(!x)return;var p=x.split("-");if(p.length>1)r=r.concat(rng(parseInt(p[0],16),parseInt(p[1],16)));else r.push(parseInt(x,16))});return r}
function es(c){return c<0x3000?cp(c)+cp(0xFE0F):cp(c)}
function emoOk(){if(EOK)return EOK;var c=document.createElement("canvas");c.width=c.height=28;var x=c.getContext("2d");x.font="20px sans-serif";x.textBaseline="top";
function h(s){x.clearRect(0,0,28,28);x.fillText(s,2,2);var d=x.getImageData(0,0,28,28).data,v=0;for(var i=0;i<d.length;i+=4){if(d[i+3])v=(v*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3]*13+i)>>>0}return v}
var bad={0:1};[0x10FFFD,0xFFFF,0x1FFFD,0x1F8FF,0x2FFFF,0x1FAFF].forEach(function(z){bad[h(cp(z))]=1});
EOK=function(s){return !bad[h(s)]};return EOK}
function flags(){var cc="ID MY SG TH VN PH BN KH LA MM TL CN JP KR KP IN PK BD LK NP AF IR IQ SA AE QA KW BH OM YE JO LB SY IL PS TR EG LY TN DZ MA SD ET KE TZ UG NG GH ZA SN CI CM AO MZ ZW ZM MG RU UA BY PL DE FR GB IE ES PT IT NL BE LU CH AT SE NO DK FI IS GR CZ SK HU RO BG RS HR SI BA AL MK ME LT LV EE GE AM AZ KZ UZ TM KG TJ MN US CA MX BR AR CL CO PE VE EC BO PY UY CU DO HT JM PA CR NI HN SV GT AU NZ FJ PG WS TO VU SB KI TV NR MV BT MT CY MC SM VA LI AD DJ SO RW BI SS ER MR ML NE TD BF GN SL LR GM GW CV ST GQ GA CG CD CF NA BW LS SZ MW MU SC KM HK MO TW".split(" ");
var r=[cp(0x1F3C1),cp(0x1F6A9),cp(0x1F3F4)];cc.forEach(function(c){r.push(cp(0x1F1E6+c.charCodeAt(0)-65)+cp(0x1F1E6+c.charCodeAt(1)-65))});return r}
function emoCats(){
if(ECA)return ECA;
var ok=emoOk(),C=[];
function add(ic,s,isStr){var l=isStr?s:hexl(s).map(es);var o=l.filter(function(e){return ok(e)});C.push({ic:cp(ic),l:o.length>=Math.min(8,l.length*0.2)?o:l})}
add(0x1F600,"1F600-1F644 1F910-1F92F 1F970-1F97B 1F978 1F979 1F9D0 1F479-1F47F 1F4A9 1F648-1F64A");
add(0x1F44D,"1F44A-1F450 1F446-1F449 1F590 1F595 1F596 1F918-1F91F 1F64C 1F64F 1F4AA 1F440-1F445 1F645-1F64B 1F64D 1F64E 1F930-1F939 1F464-1F487 1F57A 1F6B6 1F9CD-1F9CF 1F9D1-1F9DF 1F9B0-1F9BB 1F9B8 1F9B9 261D 270A-270D");
add(0x1F43B,"1F400-1F43E 1F980-1F9AE 1F331-1F344 1F337-1F33F 1F490 1F300-1F321 1F324-1F32C 1F330 1F54A 1F577 1F578 1F525 1F4A7 1F30A 2600-2604 2614 2618 26A1 26C4 26C5 2744 2B50");
add(0x1F354,"1F345-1F37F 1F32D-1F32F 1F950-1F96F 1F9C0-1F9CB");
add(0x26BD,"1F380-1F393 1F3A0-1F3CA 1F3CF-1F3D3 1F3F8 1F3F9 1F93A-1F94F 26BD 26BE 26F3 26F7 26F8");
add(0x1F697,"1F680-1F6C5 1F6CB-1F6D7 1F6E0-1F6EC 1F6F0-1F6FC 1F3D4-1F3DF 1F3E0-1F3F0 1F5FA-1F5FF 1F30D-1F310 2708 26F4 26F5 26F2-26FA");
add(0x1F4A1,"1F4A1 1F4B0-1F4FD 1F4FF 1F507-1F516 1F517-1F52E 1F9E0 1F9E2-1F9FF 1F451-1F463 1F484-1F48E 1F489 1F48A 1F5E1 1F6AA 1F6BD 1F6BF-1F6C1 231A 231B 2328 260E 2692-2699 2702 2709 270F 2712");
add(0x2764,"1F493-1F49F 1F5A4 1F90D 1F90E 1F9E1 1F4A2-1F4AF 1F500-1F53D 1F550-1F567 1F7E0-1F7EB 1F18E 1F191-1F19A 1F201 1F202 1F21A 1F22F 1F232-1F23A 1F250 1F251 A9 AE 203C 2049 2122 2139 2194-2199 21A9 21AA 23E9-23F3 23F8-23FA 24C2 25AA 25AB 25B6 25C0 25FB-25FE 2611 2620 2622 2623 2626 262A 262E 262F 2638-263A 2640 2642 2648-2653 265F 2660 2663 2665 2666 2668 267B 267E 267F 26A0 26A7 26AA 26AB 26CE 26D4 2705 2714 2716 271D 2721 2728 2733 2734 2747 274C 274E 2753-2755 2757 2763 2764 2795-2797 27A1 27B0 27BF 2934 2935 2B05-2B07 2B1B 2B1C 2B55 3030 303D 3297 3299");
var fl=flags();C.push({ic:cp(0x1F3C1),l:fl.filter(function(e){return ok(e)}).length>20?fl.filter(function(e){return ok(e)}):fl});
ECA=C;return C}
function recentE(){try{return JSON.parse(localStorage.getItem(RC86)||"[]")||[]}catch(e){return[]}}
function addRecent(e){var r=recentE().filter(function(x){return x!==e});r.unshift(e);try{localStorage.setItem(RC86,JSON.stringify(r.slice(0,24)))}catch(x){}}
function insEmo(e){var ta=$("ta83");if(ta.value.length+e.length>2000)return;var s=ta.selectionStart==null?ta.value.length:ta.selectionStart,en=ta.selectionEnd==null?s:ta.selectionEnd;ta.value=ta.value.slice(0,s)+e+ta.value.slice(en);var p=s+e.length;try{ta.setSelectionRange(p,p)}catch(x){}ta.dispatchEvent(new Event("input"));addRecent(e)}
function bkEmo(){var ta=$("ta83"),a=Array.from(ta.value);if(!a.length)return;a.pop();while(a.length&&(a[a.length-1]===cp(0xFE0F)||a[a.length-1]===cp(0x200D)))a.pop();ta.value=a.join("");ta.dispatchEvent(new Event("input"))}
function drawEmo(){
var p=$("ep86");p.innerHTML="";var g=el("div","eg"),t=el("div","et");p.appendChild(g);p.appendChild(t);
var C=emoCats();
function fill(i){ETAB=i;g.innerHTML="";g.scrollTop=0;var l=i===0?recentE():C[i-1].l;
if(!l.length)g.appendChild(el("div","eh","Belum ada emoji terbaru"));
var f=document.createDocumentFragment();l.forEach(function(e){var b=el("button","",e);f.appendChild(b)});g.appendChild(f);
[].forEach.call(t.querySelectorAll(".tb2"),function(b,k){b.classList.toggle("on",k===i)})}
g.onclick=function(ev){var b=ev.target.closest?ev.target.closest("button"):null;if(b)insEmo(b.textContent)};
var tabs=[cp(0x1F552)].concat(C.map(function(c){return c.ic}));
tabs.forEach(function(ic,i){var b=el("button","tb2",ic);b.onclick=function(){fill(i)};t.appendChild(b)});
var bk=el("button","bk");bk.innerHTML=IC.bks;bk.onclick=bkEmo;t.appendChild(bk);
fill(recentE().length?0:1)}
function emoOpen(){var ta=$("ta83");ta.blur();EP=true;$("ep86").classList.add("on");$("cm83").classList.add("epo");$("em86").innerHTML=IC.kbd;drawEmo();var h=$("th83");h.scrollTop=h.scrollHeight}
function emoClose(foc){EP=false;var p=$("ep86");if(p)p.classList.remove("on");var c=$("cm83");if(c)c.classList.remove("epo");var b=$("em86");if(b)b.innerHTML=IC.emo;if(foc===true)$("ta83").focus()}
function emoToggle(){if(EP)emoClose(true);else emoOpen()}
function emoFill(box,fn){var C=emoCats(),f=document.createDocumentFragment();C.forEach(function(c){c.l.forEach(function(e){f.appendChild(el("button","",e))})});box.appendChild(f);box.onclick=function(ev){var b=ev.target.closest?ev.target.closest("button"):null;if(b){ev.stopPropagation();fn(b.textContent)}}}
/* --- dialog sendiri --- */
function ask86(title,msg,okl,inp){
return new Promise(function(res){
var d=$("dg86");if(d)d.remove();d=el("div","dg");d.id="dg86";var cd=el("div","dc");cd.appendChild(el("h4","",title));cd.appendChild(el("p","",msg));
var fi=null;if(inp){fi=el("input","fi");fi.maxLength=200;fi.placeholder=inp;cd.appendChild(fi)}
var row=el("div","dr"),no=el("button","","Batal"),ye=el("button","y"+(/^(Hapus|Blokir|Laporkan)/.test(okl)?" red":""),okl||"Ya");
function end(v){d.remove();res(v)}
no.onclick=function(){end(inp?null:false)};ye.onclick=function(){end(inp?fi.value:true)};
d.onclick=function(e){if(e.target===d)end(inp?null:false)};
row.appendChild(no);row.appendChild(ye);cd.appendChild(row);d.appendChild(cd);root.appendChild(d);if(fi)setTimeout(function(){fi.focus()},60)})}
/* --- teruskan --- */
async function fwdTo(m,p){
if(m.kind&&m.kind!=="text"){
if(!ME)ME=await rpc("chat_me");
var d=await sb.storage.from(BK).download(m.media_path);if(d.error||!d.data)throw new Error("Berkas tidak bisa diambil.");
var mime=(m.media_mime||d.data.type||"").split(";")[0],ext=EX[mime];if(!ext)throw new Error("Format tidak didukung.");
var path=ME.user_id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
var up=await sb.storage.from(BK).upload(path,d.data,{contentType:mime,upsert:false});if(up.error)throw new Error("Gagal mengunggah.");
try{await rpc("chat_send_media",{p_to:p.user_id,p_kind:m.kind,p_path:path,p_mime:mime,p_dur:m.media_dur||null,p_wave:m.media_wave||null,p_caption:m.body||"",p_reply:null})}
catch(e){try{await sb.storage.from(BK).remove([path])}catch(x){}throw e}}
else await rpc("chat_send",{p_to:p.user_id,p_body:m.body,p_reply:null});
if(cur&&cur.user_id===p.user_id){sig="";loadTh(false)}loadInbox()}
function fwd86(m){
var c=$("shc83");c.innerHTML="";c.appendChild(el("h3","","Teruskan ke"));
var q=el("input","fi");q.placeholder="Cari teman";q.maxLength=40;c.appendChild(q);
var box=el("div","fl");c.appendChild(box);var sent={};
function draw(){box.innerHTML="";var s=q.value.trim().toLowerCase();
var L=INB.filter(function(x){return x.rel==="teman"&&(!s||(x.name||"").toLowerCase().indexOf(s)>=0||(x.username||"").toLowerCase().indexOf(s)>=0)});
if(!L.length)box.appendChild(el("div","empty","Belum ada teman untuk dituju."));
L.forEach(function(p){var r=el("div","row");r.appendChild(ava(p));var md=el("div","mid");md.innerHTML="<b><span></span></b><small></small>";md.querySelector("span").textContent=p.name;md.querySelector("small").textContent="@"+p.username;r.appendChild(md);
var st=sent[p.user_id];var b=el("button","chip"+(st?"":" ok"),st===2?"Terkirim":st===1?"Mengirim...":"Kirim");
b.onclick=async function(e){e.stopPropagation();if(sent[p.user_id])return;sent[p.user_id]=1;draw();try{await fwdTo(m,p);sent[p.user_id]=2}catch(x){sent[p.user_id]=0;toast(x.message)}draw()};
r.appendChild(b);box.appendChild(r)})}
q.oninput=draw;draw();
var b=el("button","btn","Selesai");b.onclick=closeSheet;c.appendChild(b);$("sh83").classList.add("on")}
/* --- mengetik / merekam --- */
function mine(){return (ME&&ME.user_id)||MYID}
function tyOpen(p){tyClose();TYS=0;LIN=-1;if(!sb.channel)return;var a=mine(),b=p.user_id;if(!a)return;
try{var ch=sb.channel("ty86:"+(a<b?a+":"+b:b+":"+a),{config:{broadcast:{self:false}}});
ch.on("broadcast",{event:"ty"},function(m){var d=m&&m.payload?m.payload:m;if(!d||d.u!==b||!cur||cur.user_id!==b)return;tyRecv(d.k)});
ch.subscribe();TY={ch:ch,k:0,vi:0}}catch(e){TY=null}}
function tyClose(){clearTimeout(TYT);clearTimeout(TYI);TYS=0;if(TY){clearInterval(TY.vi);try{sb.removeChannel(TY.ch)}catch(e){}TY=null}}
function tySend(k){if(!TY)return;clearInterval(TY.vi);TY.vi=0;if(TY.k===k&&k===0)return;TY.k=k;
function s(){try{TY.ch.send({type:"broadcast",event:"ty",payload:{u:mine(),k:k}})}catch(e){}}
s();if(k===2)TY.vi=setInterval(s,3000)}
function tyRecv(k){clearTimeout(TYT);TYS=k?(k===2?2:1):0;tyDraw();if(TYS)TYT=setTimeout(function(){TYS=0;tyDraw()},5500)}
function hdrSub(){var u=$("c83u");if(!u||!cur)return;u.innerHTML="";
if(TYS){u.appendChild(el("span","tyl",TYS===2?"merekam suara...":"mengetik..."));return}
var d=el("i","od inl");d.setAttribute("data-u",cur.user_id);u.appendChild(d);u.appendChild(document.createTextNode("@"+cur.username));paintOnline()}
function tyDraw(){
var h=$("th83");if(!h)return;var n=h.querySelector(".ty86");hdrSub();
if(!TYS){if(n)n.remove();return}
var near=h.scrollHeight-h.scrollTop-h.clientHeight<170;
if(!n||n._k!==TYS){var nn=el("div","mw th2 ty86");nn._k=TYS;var b=el("div","bb ty"+(TYS===2?" vc":""));
b.innerHTML=TYS===2?IC.mic+'<span class="eq"><i></i><i></i><i></i><i></i><i></i></span>':'<span class="dts"><i></i><i></i><i></i></span>';
nn.appendChild(b);if(n)n.replaceWith(nn);else h.appendChild(nn);n=nn}
else if(n!==h.lastChild)h.appendChild(n);
if(near)h.scrollTop=h.scrollHeight}
/* --- online --- */
function paintOnline(){var r=$("ms83");if(!r)return;var n=r.querySelectorAll(".od");for(var i=0;i<n.length;i++){var on=!!ONL[n[i].getAttribute("data-u")];if(n[i].classList.contains("on")!==on)n[i].classList.toggle("on",on)}}
async function presStart(){
if(PC)return;
try{var r=await sb.auth.getSession(),s=r&&r.data&&r.data.session;if(!s||!s.user||!sb.channel)return;MYID=s.user.id;
var pc=sb.channel("anderla-online",{config:{presence:{key:MYID}}});
pc.on("presence",{event:"sync"},function(){var st=pc.presenceState(),o={};Object.keys(st).forEach(function(k){o[k]=1});ONL=o;paintOnline()});
pc.subscribe(function(z){if(z==="SUBSCRIBED"){try{pc.track({t:Date.now()})}catch(e){}}});PC=pc;
document.addEventListener("visibilitychange",function(){try{if(document.hidden)pc.untrack();else pc.track({t:Date.now()})}catch(e){}})}catch(e){PC=null}}
setTimeout(presStart,3000);setInterval(function(){if(!PC)presStart();if(!RT)rtStart()},15000);
function x86init(){
var ta=$("ta83");
$("em86").onclick=emoToggle;$("cam86").onclick=function(){pickF("image/*","environment")};
ta.addEventListener("focus",function(){if(EP)emoClose(false)});
ta.addEventListener("input",function(){if(!ta.value.trim()){tySend(0);return}var n=Date.now();if(n-TYL>2500){TYL=n;tySend(1)}clearTimeout(TYI);TYI=setTimeout(function(){tySend(0);TYL=0},4000)});
new MutationObserver(function(){if(OBT)return;OBT=requestAnimationFrame(function(){OBT=0;paintOnline()})}).observe(root,{childList:true,subtree:true})}
window.MS.ask=ask86;window.__ms86=1;
`,
    ],
  ];
  var DT = `function msig(m){return m.id+":"+(m.edited_at||"")+":"+m.read+":"+m.deleted+":"+(m.pending?1:0)+":"+(ld(SK)[m.id]?1:0)+":"+((m.rx||[]).map(function(r){return r.e+r.n+r.me}).join(","))}
function drawTh(first){
var h=$("th83");var near=first||(h.scrollHeight-h.scrollTop-h.clientHeight<140);
var pe=pend.filter(function(p){return !TH.some(function(m){return m.mine&&m.body===p.body&&Math.abs(new Date(m.created_at)-new Date(p.created_at))<20000})});
var all=TH.concat(pe),want=[],last="",li=0;
TH.forEach(function(m){if(!m.mine&&m.id>li)li=m.id});if(li>LIN){if(LIN!==-1)TYS=0;LIN=li}
all.forEach(function(m){var l=dayLbl(m.created_at);if(l!==last){want.push({k:"d"+l,l:l});last=l}want.push({k:"m"+m.id,m:m,s:msig(m)})});
var ex={},ch=h.children,i;
for(i=ch.length-1;i>=0;i--){var n0=ch[i];if(n0._k)ex[n0._k]=n0;else if(!n0.classList.contains("ty86"))n0.remove()}
var prev=null;
want.forEach(function(w){
var n=ex[w.k];
if(n&&(w.l||n._s===w.s)){delete ex[w.k]}
else{var nn;if(w.l)nn=el("div","day",w.l);else{nn=bubble(w.m,false);attachLP(nn,w.m)}nn._k=w.k;nn._s=w.s;if(n){n.replaceWith(nn);delete ex[w.k]}n=nn}
var ref=prev?prev.nextSibling:h.firstChild;if(n!==ref)h.insertBefore(n,ref);prev=n});
Object.keys(ex).forEach(function(k){ex[k].remove()});
if(!all.length)h.appendChild(el("div","empty","Belum ada pesan. Sapa "+(cur?cur.name:"")+"!"));
tyDraw();
if(near)h.scrollTop=h.scrollHeight;rebind()}
`;
  var CSS = `
#ms83 .av{position:relative;overflow:visible}
#ms83 .av img{border-radius:50%}
#ms83 .od{position:absolute;right:0;bottom:0;width:13px;height:13px;border-radius:50%;background:#22c55e;border:2.5px solid #0b0c12;display:none}
#ms83 .od.on{display:block}
#ms83 .sheet .av .od,#ms83 .pbody .av .od{width:20px;height:20px;border-width:3px;right:4px;bottom:4px}
#ms83 .od.inl{position:static;display:none;width:9px;height:9px;border:0;margin-right:6px;vertical-align:middle;box-shadow:0 0 7px #22c55e}
#ms83 .od.inl.on{display:inline-block}
#ms83 .tyl{color:#34d399;font-weight:600}
#ms83 .bb.pend{opacity:1}
#ms83 .cm{align-items:flex-end;gap:8px;padding:8px 10px calc(env(safe-area-inset-bottom) + 10px)}
#ms83 .cm.epo{padding-bottom:8px}
#ms83 .cm .pill{flex:1;min-width:0;display:flex;align-items:flex-end;gap:0;min-height:52px;padding:0 6px;border-radius:30px;background:linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.22);box-shadow:inset 0 2px 4px rgba(255,255,255,.14),inset 0 -5px 9px rgba(0,0,0,.28),0 5px 16px rgba(0,0,0,.4)}
#ms83 .cm .pill textarea{flex:1;min-width:0;min-height:50px;max-height:110px;border:0;background:none;border-radius:0;padding:15px 4px 13px;color:#fff;font-size:16px;line-height:1.3;outline:0;resize:none;font-family:inherit}
#ms83 .cm .pill textarea::placeholder{color:#9aa0ae}
#ms83 .cm .pi{width:42px;height:50px;border:0;background:none;color:#c9ccd6;display:flex;align-items:center;justify-content:center;flex:none;padding:0}
#ms83 .cm .pi svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#ms83 .cm .pi:active{color:#fff}
#ms83 .cm .snd{width:52px;height:52px}
#ms83 .att{left:auto;right:12px;bottom:calc(env(safe-area-inset-bottom) + 76px)}
#ms83 .ep{display:none;flex:none;height:292px;flex-direction:column;background:rgba(10,11,18,.97);border-top:1px solid rgba(255,255,255,.1);padding-bottom:env(safe-area-inset-bottom)}
#ms83 .ep.on{display:flex}
#ms83 .eg{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(8,1fr);grid-auto-rows:44px;padding:6px 6px 0;align-content:start}
#ms83 .eg::-webkit-scrollbar{width:0}
#ms83 .eg button{border:0;background:none;font-size:26px;padding:0;color:#fff;border-radius:12px}
#ms83 .eg button:active{background:rgba(255,255,255,.16)}
#ms83 .eg .eh{grid-column:1/-1;padding:18px;text-align:center;color:#9aa0ae;font-size:14px}
#ms83 .et{display:flex;align-items:center;justify-content:space-around;height:48px;border-top:1px solid rgba(255,255,255,.08);flex:none;padding:0 4px}
#ms83 .et button{width:33px;height:33px;border-radius:50%;border:0;background:none;font-size:19px;opacity:.55;padding:0;color:#fff;display:flex;align-items:center;justify-content:center}
#ms83 .et button.on{opacity:1;background:rgba(255,255,255,.17)}
#ms83 .et .bk{opacity:.9}
#ms83 .et .bk svg{width:22px;height:22px;fill:none;stroke:#c9ccd6;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#ms83 .pk button{font-size:23px}
#ms83 .ty86 .bb{padding:15px 19px;display:flex;align-items:center;gap:10px;min-width:70px}
#ms83 .dts{display:flex;gap:5px;align-items:center;height:12px}
#ms83 .dts i{width:8px;height:8px;border-radius:50%;background:#e1e4ee;animation:tyb 1.15s infinite ease-in-out}
#ms83 .dts i:nth-child(2){animation-delay:.18s}
#ms83 .dts i:nth-child(3){animation-delay:.36s}
@keyframes tyb{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-6px);opacity:1}}
#ms83 .ty86 .vc{padding:12px 20px}
#ms83 .ty86 .vc svg{width:20px;height:20px;fill:none;stroke:#ff8d8d;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;animation:tyv 1s infinite}
@keyframes tyv{50%{opacity:.35}}
#ms83 .eq{display:flex;align-items:center;gap:3px;height:24px}
#ms83 .eq i{width:3px;border-radius:2px;background:#fff;height:6px;animation:eqb .9s infinite ease-in-out}
#ms83 .eq i:nth-child(2){animation-delay:.15s}
#ms83 .eq i:nth-child(3){animation-delay:.3s}
#ms83 .eq i:nth-child(4){animation-delay:.45s}
#ms83 .eq i:nth-child(5){animation-delay:.6s}
@keyframes eqb{0%,100%{height:5px}50%{height:22px}}
#ms83 .dg{position:absolute;inset:0;z-index:30;background:rgba(3,4,8,.68);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:24px}
#ms83 .dc{width:100%;max-width:330px;border-radius:28px;background:linear-gradient(180deg,#252734,#171822);border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 50px rgba(0,0,0,.6);padding:24px 20px 18px;text-align:center;animation:dgi .18s ease-out}
@keyframes dgi{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
#ms83 .dc h4{margin:0 0 8px;font-size:19px;font-weight:700}
#ms83 .dc p{margin:0;color:#c4c7d2;font-size:14.5px;line-height:1.45}
#ms83 .dr{display:flex;gap:10px;margin-top:20px}
#ms83 .dr button{flex:1;padding:13px;border-radius:99px;border:1px solid rgba(255,255,255,.22);background:none;color:#fff;font-size:15px;font-weight:600}
#ms83 .dr button.y{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:#fff}
#ms83 .dr button.y.red{background:#ff5f5f;color:#fff;border-color:#ff5f5f}
#ms83 .sheet .fl{text-align:left;margin-top:8px}
#ms83 .sheet .fl .av{width:42px;height:42px;font-size:17px;margin:0}
#ms83 .sheet .fl .row{padding:8px 4px}
`;
  var bad = [];
  var ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("if(window.__ms85)return;") < 0 || s.indexOf("if(window.__ms86)return;") >= 0) continue;
    var a = s.indexOf("function drawTh(first){"),
      b = s.indexOf("/* ===== tekan lama ===== */");
    if (a < 0 || b < a) {
      bad.push("drawTh");
      continue;
    }
    var t = s.slice(0, a) + DT + s.slice(b);
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        bad.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (bad.length) continue;
    t = t.replace("</style>", function () {
      return CSS + "</style>";
    });
    ADDON[i] = t;
    ok++;
  }
  if (!ok || bad.length)
    ADDON.push("<script>console.warn('langkah86 gagal: " + bad.join(",") + "')</script>");
})();
