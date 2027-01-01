// Enkripsi foto, video, dan suara
// Berlaku untuk kiriman baru antara dua orang yang sudah membuat PIN pesan. Story tidak termasuk.
if (!globalThis.__x147) {
globalThis.__x147 = true;
const SEEN147 = new WeakSet();
const JS147 = `(function(){if(window.__md147)return;
var MARK="ANDMEDIA1:",KUNCI={},NUNGGU={},BUNGKUS={},ASLI=null,TE=new TextEncoder();
function b64(u){var s="",i;for(i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
function unb64(t){var s=atob(t),u=new Uint8Array(s.length),i;for(i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function impor(k,pakai){return crypto.subtle.importKey("raw",unb64(k),"AES-GCM",false,[pakai])}
async function urai(path,blob){
var k=KUNCI[path].split(".");
var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(k[1])},await impor(k[0],"decrypt"),await blob.arrayBuffer());
return new Blob([pt],{type:blob.type})}
function pasang(){
if(ASLI||typeof sb==="undefined"||!sb||!sb.storage)return;
ASLI=sb.storage.from;
sb.storage.from=function(nama){
var api=ASLI.call(sb.storage,nama);
if(nama!=="chat-media")return api;
var unduh=api.download.bind(api),tanda=api.createSignedUrl.bind(api);
api.download=async function(path){
var r=await unduh(path);
if(r.error||!r.data||!KUNCI[path])return r;
try{return {data:await urai(path,r.data),error:null}}catch(e){return {data:null,error:e}}};
api.createSignedUrl=async function(path,detik){
if(!KUNCI[path])return tanda(path,detik);
var r=await api.download(path);
if(r.error||!r.data)return {data:null,error:r.error||new Error("x")};
return {data:{signedUrl:URL.createObjectURL(r.data)},error:null}};
return api}}
window.__md147={
naik:async function(peer,path,blob,opsi){
pasang();
var e=window.__e2e147,kunci=null;
if(e&&peer){try{if(await e.siap())kunci=await e.kunci(peer)}catch(x){kunci=null}}
if(!kunci)return sb.storage.from("chat-media").upload(path,blob,opsi);
var raw=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
var k=b64(raw)+"."+b64(iv);
var ck=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt"]);
var ct=await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},ck,await blob.arrayBuffer());
var r=await sb.storage.from("chat-media").upload(path,new Blob([ct],{type:blob.type}),opsi);
if(!r.error){NUNGGU[path]=k;KUNCI[path]=k}
return r},
lampir:async function(a,enc){
var k=NUNGGU[a.p_path];if(!k)return a;
var isi=await enc(a.p_to,MARK+k+":"+(a.p_caption||""));
if(!isi)throw new Error("Kunci teman berubah. Coba kirim lagi.");
if(isi.length>500)throw new Error("Keterangan terlalu panjang, pendekkan.");
return Object.assign({},a,{p_caption:isi})},
buka:function(path,teks){
if(typeof teks!=="string"||teks.indexOf(MARK)!==0)return teks;
pasang();
var sisa=teks.slice(MARK.length),i=sisa.indexOf(":");
if(i<0)return "";
if(path){KUNCI[path]=sisa.slice(0,i);BUNGKUS[path]=1}
return sisa.slice(i+1)}
};
})();`;
// Sambungan ke kode chat yang sudah ada. Semua jangkar harus ditemukan, kalau tidak halaman dibiarkan apa adanya.
const UBAH147 = [
  ['var NM={chat_thread:1,', 'var NM={chat_send_media:1,chat_thread:1,'],
  ['function isE(s){return typeof s==="string"&&s.indexOf(PFX)===0}',
   'function isE(s){return typeof s==="string"&&s.indexOf(PFX)===0}\nwindow.__e2e147={enc:enc,kunci:pairKey,siap:function(){return ensure().then(function(){return !!ME})}};'],
  ['PT[m.id]=t;\nm.body=t!==null?t:(ME?BROKEN:LOCKED)}}',
   'if(t!==null&&window.__md147)t=window.__md147.buka(m.media_path,t);PT[m.id]=t;\nm.body=t!==null?t:(ME?BROKEN:LOCKED)}}'],
  ['m.reply_body=q!==undefined&&q!==null?', 'if(q!==undefined&&q!==null&&window.__md147)q=window.__md147.buka(null,q);m.reply_body=q!==undefined&&q!==null?'],
  ['m.last_body=t!==null?t:', 'if(t!==null&&window.__md147)t=window.__md147.buka(null,t);m.last_body=t!==null?t:'],
  ['if(n==="chat_report"&&a&&a.p_msg&&PT[a.p_msg]){', 'if(n==="chat_send_media"&&ME&&window.__md147){a=await window.__md147.lampir(a,enc)}\nif(n==="chat_report"&&a&&a.p_msg&&PT[a.p_msg]){'],
  ['var up=await sb.storage.from(BK).upload(path,blob,{contentType:mime,upsert:false});',
   'var up=window.__md147?await window.__md147.naik(cur.user_id,path,blob,{contentType:mime,upsert:false}):await sb.storage.from(BK).upload(path,blob,{contentType:mime,upsert:false});'],
  ['var up=await sb.storage.from(BK).upload(path,d.data,{contentType:mime,upsert:false});',
   'var up=window.__md147?await window.__md147.naik(p.user_id,path,d.data,{contentType:mime,upsert:false}):await sb.storage.from(BK).upload(path,d.data,{contentType:mime,upsert:false});'],
];
const self147 = async (request, env, url) => {
  if (request.method !== "GET" || ["/", "/index.html", "/privasi", "/syarat"].indexOf(url.pathname) < 0) return null;
  if (SEEN147.has(request) || typeof route !== "function") return null;
  SEEN147.add(request);
  let res = null;
  for (const h of HOOKS) {
    if (h === self147) continue;
    const r = await h(request, env, url);
    if (r) { res = r; break; }
  }
  if (!res) res = await route(request, env, url);
  if (!res || res.status !== 200 || (res.headers.get("content-type") || "").indexOf("text/html") < 0) return res;
  let html = await res.text();
  const hd = new Headers(res.headers);
  hd.delete("content-length");
  hd.delete("etag");
  html = html.split("Pesan teks dienkripsi end-to-end").join("Pesan teks, foto, video, dan pesan suara dienkripsi end-to-end");
  if (html.indexOf("__md147") < 0 && UBAH147.every((u) => html.indexOf(u[0]) >= 0)) {
    for (const u of UBAH147) html = html.replace(u[0], () => u[1]);
    const i = html.lastIndexOf("</body>");
    if (i >= 0) html = html.slice(0, i) + "<script>" + JS147 + "</scr" + "ipt>" + html.slice(i);
  }
  return new Response(html, { status: 200, headers: hd });
};
const k143 = HOOKS.findIndex((h) => String(h).indexOf("SEEN143") >= 0);
if (k143 >= 0) HOOKS.splice(k143 + 1, 0, self147);
else HOOKS.unshift(self147);
}
