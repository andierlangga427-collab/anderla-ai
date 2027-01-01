// Enkripsi pesan teks ujung ke ujung
ADDON.push(`<script>
(function(){
if(window.__e2e101)return;window.__e2e101=1;
var $=function(i){return document.getElementById(i)};
var TE=new TextEncoder(),TD=new TextDecoder();
var PFX="e2e1:";
var LOCKED="Pesan terenkripsi. Buka dengan PIN pesan.";
var BROKEN="Pesan terenkripsi, tidak bisa dibuka (kunci berubah).";
function b64(u){var s="",i;u=new Uint8Array(u);for(i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
function unb64(s){var r=atob(s),o=new Uint8Array(r.length),i;for(i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
function cat(a,b){var o=new Uint8Array(a.length+b.length);o.set(a,0);o.set(b,a.length);return o}
function say(t){try{if(typeof toast==="function")toast(t);else if(window.toast)window.toast(t)}catch(e){}}
/* ---------- penyimpanan kunci di perangkat (IndexedDB, kunci tidak bisa diekspor) ---------- */
function idb(){return new Promise(function(res,rej){var r=indexedDB.open("anderla-e2e",1);r.onupgradeneeded=function(){r.result.createObjectStore("k")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function idbGet(k){return idb().then(function(d){return new Promise(function(res){var q=d.transaction("k").objectStore("k").get(k);q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)}})}).catch(function(){return null})}
function idbSet(k,v){return idb().then(function(d){return new Promise(function(res,rej){var t=d.transaction("k","readwrite");t.objectStore("k").put(v,k);t.oncomplete=function(){res()};t.onerror=function(){rej(t.error)}})})}
function idbDel(k){return idb().then(function(d){return new Promise(function(res){var t=d.transaction("k","readwrite");t.objectStore("k").delete(k);t.oncomplete=function(){res()};t.onerror=function(){res()}})}).catch(function(){})}
/* ---------- state ---------- */
var O=null,ME=null,STATE="",UID="",INIT=null,CURP="",PUBC={},KC={},PT={},DC={},WARN={},SKIP=false;
function R(n,a){return Promise.resolve(O.call(sb,n,a||{})).then(function(r){if(r&&r.error)throw new Error(r.error.message||"Gagal");return r.data})}
function myUid(){try{return sb.auth.getSession().then(function(r){return r&&r.data&&r.data.session?r.data.session.user.id:""})}catch(e){return Promise.resolve("")}}
function init(){
return myUid().then(function(u){
if(!u){ME=null;STATE="none";UID="";return}
if(u===UID&&STATE&&STATE!=="none")return;
UID=u;ME=null;PUBC={};KC={};
return idbGet(u).then(function(s){
if(s&&s.priv&&s.pub){ME={priv:s.priv,pub:s.pub,uid:u};STATE="ok";return}
return R("chat_key_mine").then(function(k){STATE=k?"buka":"buat"}).catch(function(){STATE="err"})})})}
function ensure(){if(!INIT)INIT=init().catch(function(){STATE="err"}).then(function(){});return INIT}
function resetInit(){INIT=null}
/* ---------- kriptografi ---------- */
var EC={name:"ECDH",namedCurve:"P-256"};
function pbk(pin,salt,iters){return crypto.subtle.importKey("raw",TE.encode(pin),"PBKDF2",false,["deriveKey"]).then(function(k){return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:salt,iterations:iters},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])})}
async function makeKeys(pin,fn){
var kp=await crypto.subtle.generateKey(EC,true,["deriveBits"]);
var pub=b64(await crypto.subtle.exportKey("raw",kp.publicKey));
var p8=new Uint8Array(await crypto.subtle.exportKey("pkcs8",kp.privateKey));
var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=310000;
var wk=await pbk(pin,salt,it);
var ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},wk,p8));
await R(fn,{p_pub:pub,p_wrapped:b64(cat(iv,ct)),p_salt:b64(salt),p_iters:it});
var priv=await crypto.subtle.importKey("pkcs8",p8,EC,false,["deriveBits"]);
await idbSet(UID,{priv:priv,pub:pub});
ME={priv:priv,pub:pub,uid:UID};STATE="ok";KC={};PT={};DC={}}
async function openKeys(pin){
var k=await R("chat_key_mine");
if(!k)throw new Error("Kunci belum dibuat.");
var wk=await pbk(pin,unb64(k.salt),k.iters),raw=unb64(k.wrapped),p8;
try{p8=await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},wk,raw.slice(12))}catch(e){throw new Error("PIN salah.")}
var priv=await crypto.subtle.importKey("pkcs8",p8,EC,false,["deriveBits"]);
await idbSet(UID,{priv:priv,pub:k.pub});
ME={priv:priv,pub:k.pub,uid:UID};STATE="ok";KC={};PT={};DC={}}
async function peerPub(p){
var c=PUBC[p];if(c&&Date.now()-c.t<(c.pub?600000:15000))return c.pub;
var pub=null;try{pub=await R("chat_key_pub",{p_user:p})}catch(e){pub=c?c.pub:null}
PUBC[p]={pub:pub||null,t:Date.now()};return pub||null}
async function pairKey(p){
var pub=await peerPub(p);if(!pub||!ME)return null;
var c=KC[p];if(c&&c.pub===pub&&c.me===ME.pub)return c.key;
var pk=await crypto.subtle.importKey("raw",unb64(pub),EC,false,[]);
var bits=await crypto.subtle.deriveBits({name:"ECDH",public:pk},ME.priv,256);
var hk=await crypto.subtle.importKey("raw",bits,"HKDF",false,["deriveKey"]);
var ps=[ME.pub,pub].sort(),info=TE.encode(ps[0]+"|"+ps[1]);
var key=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:TE.encode("anderla-e2e-v1"),info:info},hk,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
KC[p]={pub:pub,me:ME.pub,key:key};return key}
async function enc(p,text){
var key=await pairKey(p);if(!key)return null;
var iv=crypto.getRandomValues(new Uint8Array(12));
var ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,TE.encode(text)));
return PFX+b64(cat(iv,ct))}
async function dec1(p,body){
var key=await pairKey(p);if(!key)return null;
var raw=unb64(body.slice(PFX.length));
var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},key,raw.slice(12));
return TD.decode(pt)}
async function dec(p,body){
if(DC[body]!==undefined)return DC[body];
var t=null;
try{t=await dec1(p,body)}catch(e){
try{delete PUBC[p];delete KC[p];t=await dec1(p,body)}catch(e2){t=null}}
if(t!==null){if(Object.keys(DC).length>3000)DC={};DC[body]=t}
return t}
function isE(s){return typeof s==="string"&&s.indexOf(PFX)===0}
/* ---------- bungkus sb.rpc ---------- */
async function decRows(peer,rows){
var i,m,t;
for(i=0;i<rows.length;i++){m=rows[i];
if(isE(m.body)){
if(!ME)t=null;else t=await dec(peer,m.body);
PT[m.id]=t;
m.body=t!==null?t:(ME?BROKEN:LOCKED)}}
for(i=0;i<rows.length;i++){m=rows[i];
if(isE(m.reply_body)){var q=PT[m.reply_to];m.reply_body=q!==undefined&&q!==null?String(q).slice(0,80):"Pesan terenkripsi"}}}
async function runRpc(n,a,opt){
await ensure();
if(n==="chat_send"||n==="chat_edit"){
var peer=n==="chat_send"?a.p_to:CURP;
if(ME&&peer&&typeof a.p_body==="string"&&!isE(a.p_body)&&a.p_body.length){
var e=null;try{e=await enc(peer,a.p_body)}catch(x){e=null}
if(e){a=Object.assign({},a,{p_body:e})}
else if(!WARN[peer]){WARN[peer]=1;say("Teman ini belum mengaktifkan enkripsi, pesan dikirim tanpa enkripsi ujung-ke-ujung.")}}}
if(n==="chat_report"&&a&&a.p_msg&&PT[a.p_msg]){
var sn=String(PT[a.p_msg]).slice(0,140),rs=String(a.p_reason||"").slice(0,120);
a=Object.assign({},a,{p_reason:rs+" | isi pesan: "+sn})}
var r=await O.call(sb,n,a,opt);
if(r&&!r.error&&r.data&&Array.isArray(r.data)){
if(n==="chat_thread"){CURP=a.p_other;await decRows(a.p_other,r.data)}
else if(n==="chat_inbox"){
var rows=r.data,i,m,t;
for(i=0;i<rows.length;i++){m=rows[i];
if(isE(m.last_body)){t=ME?await dec(m.user_id,m.last_body):null;m.last_body=t!==null?t:(ME?"Pesan terenkripsi":"Pesan terenkripsi (kunci belum dibuka)")}}}}
return r}
function hook(){
if(O||typeof sb==="undefined"||!sb||!sb.rpc)return false;
O=sb.rpc;
var NM={chat_thread:1,chat_inbox:1,chat_send:1,chat_edit:1,chat_report:1};
sb.rpc=function(n,a,opt){
if(!NM[n])return O.call(sb,n,a,opt);
var p=null;function go(){if(!p)p=runRpc(n,a,opt);return p}
return {then:function(x,y){return go().then(x,y)},catch:function(y){return go().catch(y)}}};
return true}
var hv=setInterval(function(){if(hook())clearInterval(hv)},100);
/* ---------- kode keamanan ---------- */
async function safety(p){
var pub=await peerPub(p);if(!pub||!ME)return "";
var ps=[ME.pub,pub].sort();
var h=new Uint8Array(await crypto.subtle.digest("SHA-256",TE.encode(ps[0]+"|"+ps[1])));
var out=[],i,n;for(i=0;i<20;i+=2){n=(h[i]*256+h[i+1])%100000;out.push(("00000"+n).slice(-5))}
return out.slice(0,6).join(" ")}
/* ---------- tampilan ---------- */
var css=document.createElement("style");
css.textContent="#e2e101{position:fixed;inset:0;z-index:99996;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:18px}"
+"#e2e101 .bx{width:100%;max-width:400px;background:#12141f;color:#f3f4f8;border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.6);font-family:inherit}"
+"#e2e101 h3{margin:0 0 6px;font-size:18px}"
+"#e2e101 p{margin:0 0 12px;font-size:13.5px;line-height:1.5;opacity:.82}"
+"#e2e101 input{width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#0b0d16;color:#fff;font:inherit;font-size:16px;letter-spacing:.12em}"
+"#e2e101 .er{color:#ff8a8a;font-size:13px;min-height:18px;margin:0 0 8px}"
+"#e2e101 .rw{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}"
+"#e2e101 button{border:0;border-radius:12px;padding:11px 16px;font:inherit;font-size:14.5px;background:rgba(255,255,255,.1);color:inherit;cursor:pointer}"
+"#e2e101 button.y{background:#6d5efc;color:#fff;font-weight:600}"
+"#e2e101 button.lk{background:none;text-decoration:underline;padding:11px 4px;opacity:.75}"
+"#e2e101 button:disabled{opacity:.5}"
+"#lb101{display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 12px;font-size:12px;color:#9aa0ae;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.06)}"
+"#lb101 svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}"
+"#lb101.on{color:#7ddc9b}#lb101.off{color:#e6b85c}";
document.head.appendChild(css);
var LOCK='<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function close(){var d=$("e2e101");if(d)d.remove()}
function modal(html){close();var d=document.createElement("div");d.id="e2e101";d.innerHTML='<div class="bx">'+html+'</div>';document.body.appendChild(d);return d}
function busy(b,on,t){b.disabled=on;if(t)b.textContent=t}
function showBuat(reset){
var d=modal('<h3>'+(reset?"Setel ulang PIN pesan":"Amankan pesanmu")+'</h3><p>'+(reset?"Kunci baru dibuat. Pesan lama yang terenkripsi TIDAK bisa dibuka lagi. ":"Buat PIN pesan (minimal 6 karakter). ")+'PIN ini tidak bisa dipulihkan oleh siapa pun, termasuk Anderla. Jika lupa, pesan lama tidak bisa dibuka lagi. Kamu juga butuh PIN ini untuk membuka pesan di HP lain.</p><input id="e2p1" type="password" autocomplete="new-password" placeholder="PIN pesan"><input id="e2p2" type="password" autocomplete="new-password" placeholder="Ulangi PIN pesan"><div class="er" id="e2er"></div><div class="rw"><button type="button" id="e2n">Nanti</button><button type="button" class="y" id="e2y">Aktifkan</button></div>');
$("e2n").onclick=function(){SKIP=true;close()};
$("e2y").onclick=async function(){
var a=$("e2p1").value,b=$("e2p2").value,er=$("e2er"),btn=$("e2y");
if(a.length<6){er.textContent="PIN minimal 6 karakter.";return}
if(a!==b){er.textContent="Kedua PIN tidak sama.";return}
busy(btn,true,"Memproses...");er.textContent="";
try{await makeKeys(a,reset?"chat_key_reset":"chat_key_put");close();say("Pesan teks kini terenkripsi ujung-ke-ujung.");if(reset)setTimeout(function(){location.reload()},900)}
catch(e){er.textContent=e.message||"Gagal.";busy(btn,false,"Aktifkan")}}}
function showBuka(){
var d=modal('<h3>Buka pesan terenkripsi</h3><p>Masukkan PIN pesanmu untuk membaca dan mengirim pesan terenkripsi di perangkat ini.</p><input id="e2p1" type="password" autocomplete="current-password" placeholder="PIN pesan"><div class="er" id="e2er"></div><div class="rw"><button type="button" class="lk" id="e2l">Lupa PIN?</button><button type="button" id="e2n">Nanti</button><button type="button" class="y" id="e2y">Buka</button></div>');
$("e2n").onclick=function(){SKIP=true;close()};
$("e2l").onclick=function(){showBuat(true)};
$("e2y").onclick=async function(){
var er=$("e2er"),btn=$("e2y");
if(!$("e2p1").value){er.textContent="Isi PIN pesan.";return}
busy(btn,true,"Memeriksa...");er.textContent="";
try{await openKeys($("e2p1").value);close();say("Pesan terbuka.");setTimeout(function(){location.reload()},700)}
catch(e){er.textContent=e.message||"Gagal.";busy(btn,false,"Buka")}}}
function msgrOpen(){var n=$("bn94"),c=$("cl91");return !!(n&&n.offsetParent)&&!(c&&c.className.indexOf("on")>-1)}
function bar(){
var th=$("th83");if(!th||!th.offsetParent||!CURP)return;
var b=$("lb101");
if(!b){b=document.createElement("div");b.id="lb101";th.parentNode.insertBefore(b,th)}
if(b._p===CURP&&b._m===(ME?ME.pub:"")&&b._t&&Date.now()-b._t<8000)return;
b._p=CURP;b._m=ME?ME.pub:"";b._t=Date.now();
var p=CURP;
(ME?peerPub(p):Promise.resolve(null)).then(function(pub){
if(b._p!==p)return;
if(ME&&pub){b.className="on";b.innerHTML=LOCK+"<span>Terenkripsi ujung-ke-ujung. Ketuk untuk kode keamanan.</span>"}
else if(ME){b.className="off";b.innerHTML=LOCK+"<span>Belum terenkripsi: teman belum mengaktifkan.</span>"}
else{b.className="off";b.innerHTML=LOCK+"<span>Aktifkan PIN pesan untuk enkripsi. Ketuk untuk mengatur.</span>"}})}
document.addEventListener("click",function(e){
var t=e.target;while(t&&t!==document.body&&t.id!=="lb101")t=t.parentNode;
if(!t||t.id!=="lb101")return;
if(!ME){ensure().then(function(){if(STATE==="buka")showBuka();else if(STATE==="buat")showBuat(false)});return}
var p=CURP;
Promise.all([peerPub(p),safety(p)]).then(function(r){
if(!r[0]){modal('<h3>Belum terenkripsi</h3><p>Temanmu belum membuat PIN pesan, jadi pesan teks dikirim tanpa enkripsi ujung-ke-ujung sampai dia mengaktifkannya.</p><div class="rw"><button type="button" class="y" id="e2n">Tutup</button></div>');$("e2n").onclick=close;return}
modal('<h3>Kode keamanan</h3><p>Pesan teks antara kamu dan temanmu terenkripsi ujung-ke-ujung. Untuk memastikan tidak ada pihak ketiga di tengah, cocokkan kode ini dengan kode di HP temanmu lewat jalur lain (misalnya bertemu langsung atau telepon). Kodenya harus sama persis.</p><p style="font-size:20px;letter-spacing:.08em;text-align:center;opacity:1;font-weight:700;line-height:1.6" id="e2code">'+r[1]+'</p><div class="rw"><button type="button" class="y" id="e2n">Tutup</button></div>');$("e2n").onclick=close})},true);
var cnt=0;
setInterval(function(){
bar();
if(!msgrOpen()||SKIP||$("e2e101"))return;
if(!window.__sbOk&&typeof sb==="undefined")return;
ensure().then(function(){
if($("e2e101")||SKIP||!msgrOpen())return;
if(STATE==="buat")showBuat(false);else if(STATE==="buka")showBuka()})},2500);
try{if(sb&&sb.auth&&sb.auth.onAuthStateChange)sb.auth.onAuthStateChange(function(ev){if(ev==="SIGNED_OUT"){var u=UID;resetInit();ME=null;STATE="";UID="";SKIP=false;if(u)idbDel(u)}else if(ev==="SIGNED_IN"){resetInit()}})}catch(e){}
window.MS=window.MS||{};window.MS.e2e101=function(){return {state:STATE,me:!!ME}};
})();
</script>`);
