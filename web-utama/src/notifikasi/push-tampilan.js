// Kartu aktifkan notifikasi
ADDON.push(`<style>#pn99{position:fixed;left:12px;right:12px;bottom:84px;z-index:99990;background:#161826;color:#f3f4f8;border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:14px 14px 12px;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:420px;margin:0 auto;font-family:inherit}
#pn99 .pt{font-weight:700;font-size:15px;margin-bottom:4px}
#pn99 .pb{font-size:13px;line-height:1.45;opacity:.8;margin-bottom:10px}
#pn99 .pr{display:flex;gap:8px;justify-content:flex-end}
#pn99 button{border:0;border-radius:12px;padding:9px 16px;font:inherit;font-size:14px;background:rgba(255,255,255,.1);color:inherit;cursor:pointer}
#pn99 button.y{background:#6d5efc;color:#fff;font-weight:600}</style><script>
(function(){
if(window.__pn99)return;window.__pn99=1;
var $=function(i){return document.getElementById(i)};
var KEY="pn99";
function ok(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window}
function lsg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function tok(){try{return sb.auth.getSession().then(function(r){return r&&r.data&&r.data.session?r.data.session.access_token:null})}catch(e){return Promise.resolve(null)}}
function api(p,b,m){return tok().then(function(t){if(!t)throw new Error("login");return fetch(p,{method:m||"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:m==="GET"?undefined:JSON.stringify(b||{})})}).then(function(r){return r.json()})}
function u8(s){s=s.split("-").join("+").split("_").join("/");while(s.length%4)s+="=";var r=atob(s),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
function same(a,b){if(!a||a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
var busy=false,done=false;
function subscribe(){
if(busy||!ok()||Notification.permission!=="granted")return Promise.resolve(false);
busy=true;
var want=null;
return fetch("/api/push/key").then(function(r){return r.json()}).then(function(k){
if(!k||!k.key)throw new Error("key");
want=u8(k.key);
return navigator.serviceWorker.ready}).then(function(reg){
return reg.pushManager.getSubscription().then(function(s){
if(s&&s.options&&s.options.applicationServerKey&&!same(new Uint8Array(s.options.applicationServerKey),want))return s.unsubscribe().then(function(){return null});
return s}).then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want})})
}).then(function(s){return api("/api/push/sub",{sub:s.toJSON()})}).then(function(r){done=!!(r&&r.ok);return done}).catch(function(e){try{console.warn("push gagal",e&&e.message)}catch(x){}return false}).then(function(v){busy=false;return v})
}
function unsub(){
try{if(!ok())return;navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(s){if(!s)return;var ep=s.endpoint;return api("/api/push/unsub",{endpoint:ep}).catch(function(){}).then(function(){return s.unsubscribe()})}).catch(function(){})}catch(e){}}
// kirim pemicu push setelah pesan / panggilan sukses
var PN={chat_send:"msg",chat_send_media:"msg",chat_call_start:"call"};
function fire(n,a,r){
try{if(!a||!a.p_to||r&&r.error)return;
var k=PN[n];if(k==="call")k=a.p_kind==="video"?"video":"voice";
api("/api/push/send",{to:a.p_to,kind:k}).catch(function(){})}catch(e){}}
function hook(){
if(window.__pnh99||typeof sb==="undefined"||!sb||!sb.rpc)return;window.__pnh99=1;
var o=sb.rpc;
sb.rpc=function(n,a,opt){
var q=o.call(sb,n,a,opt);
if(!PN[n])return q;
return {then:function(res,rej){return q.then(function(r){fire(n,a,r);return r}).then(res,rej)}}};
if(sb.auth&&sb.auth.signOut){var so=sb.auth.signOut;sb.auth.signOut=function(){unsub();return so.apply(sb.auth,arguments)}}
}
// kartu ajakan
function card(){
if($("pn99"))return;
var d=document.createElement("div");d.id="pn99";
d.innerHTML='<div class="pt">Aktifkan notifikasi?</div><div class="pb">Dapat kabar pesan dan panggilan masuk walau Anderla sedang ditutup. Isi pesan tidak ditampilkan di server notifikasi.</div><div class="pr"><button id="pn99n" type="button">Nanti</button><button id="pn99y" type="button" class="y">Aktifkan</button></div>';
document.body.appendChild(d);
$("pn99n").onclick=function(){lss(KEY,String(Date.now()));d.remove()};
$("pn99y").onclick=function(){
$("pn99y").disabled=true;
var p;try{p=Notification.requestPermission()}catch(e){p=Promise.resolve("denied")}
Promise.resolve(p).then(function(v){
d.remove();lss(KEY,String(Date.now()));
if(v==="granted"){subscribe().then(function(ok){try{window.toast&&window.toast(ok?"Notifikasi aktif.":"Notifikasi belum bisa diaktifkan.")}catch(e){}})}
else{try{window.toast&&window.toast("Notifikasi tidak diizinkan. Bisa diubah lewat pengaturan situs di browser.")}catch(e){}}
})}}
function msgrOpen(){var n=$("bn94"),c=$("cl91");return !!(n&&n.offsetParent)&&!(c&&c.className.indexOf("on")>-1)}
var tried=false;
setInterval(function(){
if(!ok()||!msgrOpen())return;
hook();
if(Notification.permission==="granted"){if(!tried&&!done){tried=true;subscribe()}return}
if(Notification.permission==="denied")return;
var l=parseInt(lss&&lsg(KEY)||"0",10)||0;
if(Date.now()-l<3*86400000)return;
card();
},2500);
// buka pesan saat notifikasi diketuk
function bukaPesan(){var n=0,t=setInterval(function(){n++;if(typeof window.openPesan==="function"&&msgrOpen()||n>40){clearInterval(t)}if(typeof window.openPesan==="function"&&n<=40&&!window.__pnopen){window.__pnopen=1;try{window.openPesan()}catch(e){}setTimeout(function(){window.__pnopen=0},1500);clearInterval(t)}},500)}
if(/[?&]pesan=1/.test(location.search))bukaPesan();
try{navigator.serviceWorker.addEventListener("message",function(e){if(e.data&&e.data.t==="pesan")bukaPesan()})}catch(e){}
window.MS=window.MS||{};window.MS.pn99=function(){return {done:done,perm:ok()?Notification.permission:"x"}};
})();
</script>`);
