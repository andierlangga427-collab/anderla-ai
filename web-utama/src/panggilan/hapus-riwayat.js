// Hapus semua riwayat panggilan
// Catatan: riwayat disembunyikan di perangkat ini (panggilan baru tetap muncul).
ADDON.push(`<script>
(function(){
if(window.__cc113)return;window.__cc113=1;
if(typeof sb==="undefined"||!sb||typeof sb.rpc!=="function")return;
var KEY="cc113_clear";
function cleared(){try{return parseInt(localStorage.getItem(KEY),10)||0}catch(e){return 0}}
var orp=sb.rpc.bind(sb);
sb.rpc=function(n,a){
var q=orp(n,a);
if(n!=="chat_call_history")return q;
return q.then(function(r){
var c=cleared();
if(c&&r&&Array.isArray(r.data)){r=Object.assign({},r,{data:r.data.filter(function(x){var t=new Date(x.at).getTime();return isNaN(t)||t>c})})}
return r})};
function btn(){
var ft=document.querySelector("#rw94 .hf94");
if(!ft||ft.querySelector(".hp113"))return;
var b=document.createElement("button");b.type="button";b.className="chip hp113";b.textContent="Hapus semua";
b.style.marginLeft="auto";b.style.color="#ff7b7b";
b.onclick=function(){
if(!window.confirm("Hapus semua riwayat panggilan di perangkat ini?"))return;
try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}
var rows=document.querySelectorAll("#rw94 .hr94");
for(var i=0;i<rows.length;i++)rows[i].parentNode.removeChild(rows[i]);
var box=document.getElementById("rw94");
if(box&&!box.querySelector(".empty")){var e=document.createElement("div");e.className="empty";e.textContent="Belum ada panggilan.";box.appendChild(e)}};
ft.appendChild(b)}
try{new MutationObserver(btn).observe(document.body,{childList:true,subtree:true})}catch(e){}
setInterval(btn,1500);
})();
</script>`);
