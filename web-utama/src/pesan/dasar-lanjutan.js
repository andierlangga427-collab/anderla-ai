// Skrip dasar pesan
globalThis.__m83 =
  (globalThis.__m83 || "") +
  `b.addEventListener("pointermove",function(e){if(t&&(Math.abs(e.clientX-x)>9||Math.abs(e.clientY-y)>9))clr()});
["pointerup","pointercancel","pointerleave"].forEach(function(n){b.addEventListener(n,clr)});
b.addEventListener("contextmenu",function(e){e.preventDefault();clr();openMenu(w,m)})}
function closeMenu(){var mm=$("mm83");if(mm){mm.classList.remove("on");mm.innerHTML=""}}
function openMenu(w,m){
var mm=$("mm83");mm.innerHTML="";var r=w.getBoundingClientRect(),vh=root.clientHeight;
var col=el("div","mcol "+(m.mine?"me":"th2"));
if(!m.deleted){var bar=el("div","rbar");RX.forEach(function(e){var mine=(m.rx||[]).filter(function(x){return x.e===e&&x.me}).length;var b=el("button",mine?"on":"",e);b.onclick=function(){closeMenu();react(m,e)};bar.appendChild(b)});col.appendChild(bar)}
var cl=bubble(m,true);cl.style.width=Math.min(r.width,root.clientWidth-28)+"px";col.appendChild(cl);
var am=el("div","amen");
function it(lb,ic,fn,cls){var b=el("button",cls||"");b.innerHTML="<span>"+lb+"</span>"+ic;b.onclick=function(){closeMenu();fn()};am.appendChild(b)}
if(!m.deleted){
it("Balas",IC.reply,function(){editing=0;reply=m;rpBar();$("ta83").focus()});
it("Salin",IC.copy,function(){copyTxt(m.body)});
if(m.mine&&Date.now()-new Date(m.created_at).getTime()<15*60000)it("Edit",IC.edit,function(){reply=null;editing=m.id;$("ta83").value=m.body;rpBar();$("ta83").focus();$("ta83").dispatchEvent(new Event("input"))});
if(m.mine)it("Hapus",IC.trash,async function(){if(!confirm("Hapus pesan ini untuk semua orang?"))return;try{await rpc("chat_delete",{p_id:m.id});loadTh(false)}catch(e){toast(e.message)}},"red");
else it("Laporkan",IC.x,function(){reportUser(cur,m.id)},"red")}
col.appendChild(am);mm.appendChild(col);mm.classList.add("on");
var h=col.getBoundingClientRect().height;var top=r.top-(m.deleted?0:56);top=Math.max(10,Math.min(top,vh-h-14));col.style.top=top+"px";
mm.onclick=function(e){if(e.target===mm)closeMenu()};
try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function copyTxt(t){try{navigator.clipboard.writeText(t).then(function(){toast("Disalin.")},function(){toast("Gagal menyalin.")})}catch(e){toast("Gagal menyalin.")}}
async function react(m,e){try{await rpc("chat_react",{p_id:m.id,p_emoji:e});loadTh(false)}catch(x){toast(x.message)}}
function rpBar(){
var b=$("rp83");
if(editing){b.classList.add("on");$("rpn83").textContent="Mengedit pesan";$("rpt83").textContent="Ubah teks lalu kirim"}
else if(reply){b.classList.add("on");$("rpn83").textContent="Membalas "+(reply.mine?"dirimu":cur.name);$("rpt83").textContent=reply.body}
else b.classList.remove("on")}
async function sendMsg(){
if(busy||!cur)return;var ta=$("ta83"),t=ta.value.trim();if(!t)return;busy=true;
var who=cur.user_id,rid=reply?reply.id:null,ed=editing;
try{
if(ed){await rpc("chat_edit",{p_id:ed,p_body:t})}
else{pend.push({id:"p"+Date.now(),mine:true,body:t,created_at:new Date().toISOString(),pending:true,rx:[],read:false,deleted:false});drawTh(true);await rpc("chat_send",{p_to:who,p_body:t,p_reply:rid})}
ta.value="";ta.style.height="auto";reply=null;editing=0;rpBar();pend=[];sig="";await loadTh(true)}
catch(e){pend=[];sig="";drawTh(false);toast(e.message)}
busy=false}
function chatMenu(){
if(!cur)return;var p=cur;
var c=$("shc83");c.innerHTML="";c.appendChild(ava(p));c.appendChild(el("h3","",p.name));c.appendChild(el("div","un","@"+p.username));
function btn(t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.onclick=fn;c.appendChild(b)}
btn("Hapus dari kontak","",async function(){if(!confirm("Hapus dari kontak?"))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();hb();loadInbox()}catch(e){toast(e.message)}});
btn("Laporkan","red",function(){reportUser(p)});btn("Blokir","red",function(){blockUser(p)});btn("Tutup","",closeSheet);
$("sh83").classList.add("on")}
/* ===== profil saya ===== */
function resizeImg(file,cb){
var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){
var c=document.createElement("canvas");c.width=c.height=96;var x=c.getContext("2d");var s=Math.min(im.width,im.height);
x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);
var q=.8,d=c.toDataURL("image/webp",q);
if(d.indexOf("data:image/webp")!==0){d=c.toDataURL("image/jpeg",q);while(d.length>12000&&q>.3){q-=.12;d=c.toDataURL("image/jpeg",q)}}
else{while(d.length>12000&&q>.3){q-=.12;d=c.toDataURL("image/webp",q)}}
cb(d.length>12000?null:d)};im.onerror=function(){cb(null)};im.src=fr.result};fr.readAsDataURL(file)}
async function drawProfile(){
var h=$("pb83");h.innerHTML="";
try{ME=await rpc("chat_me")}catch(e){toast(e.message);return}
var av=ava(ME),pic=ME.avatar||"",vis=!!ME.visible;
var file=document.createElement("input");file.type="file";file.accept="image/*";file.style.display="none";
function pick(){file.click()}
av.onclick=pick;h.appendChild(av);
var cam=el("button","cam","Ganti foto");cam.onclick=pick;h.appendChild(cam);
file.onchange=function(){var f=file.files&&file.files[0];if(!f)return;resizeImg(f,function(d){if(!d){toast("Foto tidak bisa dipakai, coba foto lain.");return}pic=d;var n=ava({name:nm.value,avatar:pic});av.innerHTML=n.innerHTML;av.style.background=n.style.background})};
h.appendChild(file);
h.appendChild(el("label","lb","Nama (bebas diubah)"));var nm=el("input","fi");nm.value=ME.name;nm.maxLength=30;h.appendChild(nm);
h.appendChild(el("label","lb","Username (huruf kecil, angka, _)"));var un=el("input","fi");un.value=ME.username;un.maxLength=20;un.autocapitalize="none";h.appendChild(un);
h.appendChild(el("label","lb","Bio singkat"));var bio=el("input","fi");bio.value=ME.bio||"";bio.maxLength=80;h.appendChild(bio);
var tg=el("div","tg");tg.innerHTML="<div>Tampil di daftar akun<small>Jika dimatikan, orang lain tidak bisa menemukanmu. Email tidak pernah ditampilkan.</small></div>";
var sw=el("button","sw"+(vis?" on":""));sw.innerHTML="<i></i>";sw.onclick=function(){vis=!vis;sw.classList.toggle("on",vis)};tg.appendChild(sw);h.appendChild(tg);
var sv=el("button","btn pri","Simpan");sv.onclick=async function(){try{ME=await rpc("chat_save_profile",{p_name:nm.value,p_username:un.value,p_bio:bio.value,p_avatar:pic,p_visible:vis});toast("Profil disimpan.")}catch(e){toast(e.message)}};h.appendChild(sv);
var bl=el("div");h.appendChild(bl);
try{var L=await rpc("chat_blocked_list");if(L.length){bl.appendChild(el("div","sec","Akun diblokir"));L.forEach(function(p){var r=el("div","row");r.appendChild(ava(p));var m=el("div","mid");m.innerHTML="<b><span></span></b>";m.querySelector("span").textContent=p.name;r.appendChild(m);var b=el("button","chip","Buka blokir");b.onclick=async function(){try{await rpc("chat_unblock",{p_other:p.user_id});r.remove();toast("Blokir dibuka.")}catch(e){toast(e.message)}};r.appendChild(b);bl.appendChild(r)})}}catch(e){}}
/* ===== pintu masuk ===== */
document.addEventListener("click",function(e){
var t=e.target&&e.target.closest?e.target:null;if(!t)return;
var ni=t.closest(".ni[data-k=pesan]");
if(ni||t.closest("#chat .top .ttl")){e.stopImmediatePropagation();e.preventDefault();open83()}},true);
function addItem(){
var n=document.querySelector(".nav");if(!n||n.querySelector(".ni[data-k=pesan]"))return;
var b=document.createElement("button");b.type="button";b.className="ni rip";b.setAttribute("data-k","pesan");
b.innerHTML=IC.chat+'Pesan<span class="bg83"></span>';
var sp=n.querySelector(".nsep");n.insertBefore(b,sp||null)}
function addDot(){var m=$("menuBtn");if(m&&!m.querySelector(".dot83")){var d=document.createElement("i");d.className="dot83";m.appendChild(d)}}
addItem();addDot();
new MutationObserver(function(){addItem();addDot()}).observe(document.body,{childList:true,subtree:true});
async function pollBadge(){try{if(root&&root.classList.contains("on"))return;if(!(await loggedIn()))return;var n=await rpc("chat_badge");badge(n)}catch(e){}}
setTimeout(pollBadge,4000);bT=setInterval(function(){if(!document.hidden)pollBadge()},30000);
})();
`;
ADDON.push(
  "<style>" +
    globalThis.__m83.slice(0, 11371) +
    "</style><script>" +
    globalThis.__m83.slice(11371) +
    "</script>",
);

ADDON.push(
  `<style>.m{padding:14px 20px!important;border-radius:28px!important;line-height:1.42}.m.u{border-bottom-right-radius:10px!important;background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.16))!important;border:1px solid rgba(255,255,255,.38)!important;box-shadow:inset 0 3px 5px rgba(255,255,255,.38),inset 0 -5px 9px rgba(0,0,0,.2),0 6px 16px rgba(0,0,0,.35)}.m.a{border-bottom-left-radius:10px!important;background:linear-gradient(180deg,rgba(60,64,80,.8),rgba(20,22,34,.88))!important;box-shadow:inset 0 3px 5px rgba(255,255,255,.1),inset 0 -5px 9px rgba(0,0,0,.3),0 6px 16px rgba(0,0,0,.35)}</style>`,
);
