// TIDAK DIPAKAI (arsip): Skrip pesan versi lama
globalThis.__m83 =
  (globalThis.__m83 || "") +
  `var ac=el("div","acts");var ok=el("button","chip ok","Terima"),no=el("button","chip","Tolak");
ok.onclick=function(e){e.stopPropagation();respond(p,true)};no.onclick=function(e){e.stopPropagation();respond(p,false)};ac.appendChild(ok);ac.appendChild(no);r.appendChild(ac);r.onclick=function(){openSheet(p,"masuk")};rq.appendChild(r)})}
if(b.length){cv.appendChild(el("div","sec","Percakapan"));b.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;
var t=p.last_at?(p.last_deleted?"Pesan dihapus":(p.last_mine?"Kamu: ":"")+(p.last_body||"")):"Belum ada pesan - ketuk untuk menyapa";m.querySelector("small").textContent=t;r.appendChild(m);
var mt=el("div","meta");mt.appendChild(el("span","",lstTime(p.last_at)));if(p.unread>0)mt.appendChild(el("span","bdg",p.unread>99?"99+":""+p.unread));r.appendChild(mt);
r.onclick=function(){openThread(p)};cv.appendChild(r)})}
if(c.length){pd.appendChild(el("div","sec","Menunggu persetujuan"));c.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small>Permintaan terkirim</small>";m.querySelector("span").textContent=p.name;r.appendChild(m);r.onclick=function(){openSheet(p,"kirim")};pd.appendChild(r)})}}
async function loadDir(reset){
if(reset){DOFF=0;DIR=[]}
var d;try{d=await rpc("chat_directory",{p_q:DQ,p_lim:30,p_off:DOFF})}catch(e){toast(e.message);return}
DIR=DIR.concat(d);DOFF+=d.length;drawDir(d.length>=30)}
function drawDir(more){
var h=$("dr83");h.innerHTML="";h.appendChild(el("div","sec","Semua akun"));
if(!DIR.length){h.appendChild(el("div","empty",DQ?"Tidak ada akun yang cocok.":"Belum ada akun lain yang tampil."));return}
DIR.forEach(function(p){
var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b><small></small>";m.querySelector("span").textContent=p.name;m.querySelector("small").textContent="@"+p.username+(p.bio?" - "+p.bio:"");r.appendChild(m);
var lb={teman:"Chat",kirim:"Menunggu",masuk:"Terima?",ditolak:"Ditolak",baru:"Tambah"}[p.rel];var c=el("span","chip"+(p.rel==="baru"||p.rel==="teman"?" ok":""),lb);r.appendChild(c);
r.onclick=function(){if(p.rel==="teman")openThread(p);else openSheet(p,p.rel)};h.appendChild(r)});
if(more){var b=el("button","more","Muat lebih banyak");b.onclick=function(){loadDir(false)};h.appendChild(b)}}
function setBadge(list){var n=0;list.forEach(function(x){n+=(x.unread||0)+(x.rel==="masuk"?1:0)});badge(n)}
function badge(n){var b=document.querySelector(".ni[data-k=pesan] .bg83");if(b){b.textContent=n>99?"99+":""+n;b.classList.toggle("on",n>0)}var d=document.querySelector("#menuBtn .dot83");if(d)d.classList.toggle("on",n>0)}
async function respond(p,ok){try{await rpc("chat_respond",{p_other:p.user_id,p_accept:ok});toast(ok?"Permintaan diterima.":"Permintaan ditolak.");closeSheet();await loadInbox();loadDir(true)}catch(e){toast(e.message)}}
/* ===== lembar profil orang lain ===== */
function closeSheet(){$("sh83").classList.remove("on")}
function openSheet(p,rel){
var c=$("shc83");c.innerHTML="";c.appendChild(ava(p));c.appendChild(el("h3","",p.name));c.appendChild(el("div","un","@"+p.username));
if(p.bio)c.appendChild(el("p","",p.bio));
function btn(t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.onclick=fn;c.appendChild(b);return b}
if(rel==="teman"){btn("Buka chat","pri",function(){closeSheet();openThread(p)});btn("Hapus dari kontak","",async function(){if(!confirm("Hapus dari kontak? Riwayat chat tidak akan tampil lagi."))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();loadInbox();loadDir(true)}catch(e){toast(e.message)}})}
else if(rel==="masuk"){if(p.intro)c.appendChild(el("p","",'"'+p.intro+'"'));btn("Terima","pri",function(){respond(p,true)});btn("Tolak","",function(){respond(p,false)})}
else if(rel==="kirim"){c.appendChild(el("p","","Menunggu persetujuan dari "+p.name+"."));btn("Batalkan permintaan","",async function(){try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();loadInbox();loadDir(true)}catch(e){toast(e.message)}})}
else if(rel==="ditolak"){c.appendChild(el("p","","Permintaan sebelumnya ditolak. Kamu bisa mencoba lagi setelah 7 hari."))}
else{var inp=el("input","fi");inp.placeholder="Pesan perkenalan (opsional)";inp.maxLength=200;c.appendChild(inp);
btn("Kirim permintaan chat","pri",async function(){try{var r=await rpc("chat_request",{p_other:p.user_id,p_intro:inp.value});toast(r==="teman"?"Kalian sudah terhubung.":"Permintaan terkirim.");closeSheet();loadInbox();loadDir(true)}catch(e){toast(e.message)}})}
btn("Laporkan","red",function(){reportUser(p)});
btn("Blokir","red",function(){blockUser(p)});
btn("Tutup","",closeSheet);
$("sh83").classList.add("on")}
async function blockUser(p){if(!confirm("Blokir "+p.name+"? Kalian tidak akan saling melihat dan tidak bisa berkirim pesan."))return;try{await rpc("chat_block",{p_other:p.user_id});toast("Akun diblokir.");closeSheet();if(cur&&cur.user_id===p.user_id)hb();loadInbox();loadDir(true)}catch(e){toast(e.message)}}
async function reportUser(p,mid){var why=prompt("Alasan laporan (singkat):","");if(why===null)return;try{await rpc("chat_report",{p_other:p.user_id,p_reason:why,p_msg:mid||null});toast("Laporan terkirim ke admin.")}catch(e){toast(e.message)}}
/* ===== percakapan ===== */
async function openThread(p){
cur=p;TH=[];sig="";reply=null;editing=0;pend=[];
go("c");
var a=$("c83a");a.innerHTML="";a.appendChild(ava(p));
$("c83n").textContent=p.name;$("c83u").textContent="@"+p.username;
$("th83").innerHTML="";$("ta83").value="";$("ta83").style.height="auto";rpBar();
await loadTh(true);
clearInterval(pT);pT=setInterval(function(){if(cur&&!document.hidden&&stack[stack.length-1]==="c")loadTh(false)},3000)}
async function loadTh(first){
if(!cur)return;var who=cur.user_id,d;
try{d=await rpc("chat_thread",{p_other:who,p_lim:80})}catch(e){if(first)toast(e.message);return}
if(!cur||cur.user_id!==who)return;
TH=d;
var unread=d.some(function(m){return !m.mine&&!m.read&&!m.deleted});
var s=d.map(function(m){return m.id+":"+(m.edited_at||"")+":"+m.read+":"+m.deleted+":"+m.rx.map(function(r){return r.e+r.n+r.me}).join(",")}).join("|")+"#"+pend.length;
if(s!==sig){sig=s;drawTh(first)}
if(unread){try{await rpc("chat_read",{p_other:who});loadInbox()}catch(e){}}}
function bubble(m,inMenu){
var w=el("div","mw "+(m.mine?"me":"th2"));w.setAttribute("data-id",m.id);
var b=el("div","bb"+(m.deleted?" del":"")+(m.pending?" pend":""));
if(m.deleted){b.textContent="Pesan ini dihapus"}
else{
if(m.reply_to&&m.reply_body!=null){var q=el("div","rq");q.appendChild(el("b","",m.reply_mine?"Kamu":(cur?cur.name:"")));q.appendChild(el("span","",m.reply_body));b.appendChild(q)}
b.appendChild(el("span","",m.body))}
var mt=el("div","mt");
if(m.edited_at&&!m.deleted)mt.appendChild(el("span","","diedit"));
mt.appendChild(el("span","",hm(m.created_at)));
if(m.mine&&!m.deleted){var t=el("span",m.read?"rd":"");t.innerHTML=m.read?TICK2:TICK1;mt.appendChild(t)}
b.appendChild(mt);w.appendChild(b);
if(!inMenu&&m.rx&&m.rx.length&&!m.deleted){var rs=el("div","rxs");m.rx.forEach(function(r){var c=el("button","rxc"+(r.me?" me":""));c.appendChild(document.createTextNode(r.e));if(r.n>1)c.appendChild(el("i","",""+r.n));c.onclick=function(e){e.stopPropagation();react(m,r.e)};rs.appendChild(c)});w.appendChild(rs)}
return w}
function drawTh(first){
var h=$("th83");var near=first||(h.scrollHeight-h.scrollTop-h.clientHeight<140);
h.innerHTML="";var last="";
var all=TH.concat(pend.map(function(x){return x}));
all.forEach(function(m){var l=dayLbl(m.created_at);if(l!==last){h.appendChild(el("div","day",l));last=l}
var w=bubble(m,false);attachLP(w,m);h.appendChild(w)});
if(!all.length)h.appendChild(el("div","empty","Belum ada pesan. Sapa "+(cur?cur.name:"")+"!"));
if(near)h.scrollTop=h.scrollHeight}
/* ===== tekan lama ===== */
function attachLP(w,m){
if(m.pending)return;
var t=0,x=0,y=0,b=w.querySelector(".bb");
function clr(){clearTimeout(t);t=0}
b.addEventListener("pointerdown",function(e){x=e.clientX;y=e.clientY;clr();t=setTimeout(function(){t=0;openMenu(w,m)},430)});
`;
