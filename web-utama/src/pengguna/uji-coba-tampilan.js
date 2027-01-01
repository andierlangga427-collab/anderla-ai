// Uji coba di tampilan aplikasi
// Penyebab sebelumnya: aplikasi bertanya paket langsung ke Supabase, tidak lewat worker.
// Sekarang pertanyaan paket di browser dibelokkan: kalau Uji Coba aktif, jawabannya "Plus".
ADDON.push(`<script>
(function(){
if(window.__tr113c)return;window.__tr113c=1;
if(typeof sb==="undefined"||!sb||typeof sb.from!=="function")return;
var CT=0,CV=null;
function trial(){
var now=Date.now();
if(CV&&now-CT<15000)return CV;
CV=fetch("/api/trial",{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){
if(d&&d.active&&d.end)return{plan:"plus",expires_at:new Date(d.end).toISOString()};
return null}).catch(function(){return null});
CT=now;return CV}
function wrap(inner){
return{then:function(a,b){
return trial().then(function(t){
if(t)return{data:[t],error:null};
return inner}).then(a,b)}}}
var of=sb.from.bind(sb);
sb.from=function(name){
var q=of(name);
if(name!=="subscriptions")return q;
return{select:function(c){
var s=q.select(c);
var w=wrap(s);
w.limit=function(n){return wrap(s.limit(n))};
return w}}};
})();
</script>`);
