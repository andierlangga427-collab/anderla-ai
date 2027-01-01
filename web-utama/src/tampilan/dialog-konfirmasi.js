// Dialog konfirmasi sendiri
ADDON.push(`<script>
(function(){
if(window.__cf86)return;window.__cf86=1;
var st=document.createElement("style");
st.textContent="#cf86{position:fixed;inset:0;z-index:2147483000;background:rgba(3,4,8,.7);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit}#cf86 .c{width:100%;max-width:330px;border-radius:28px;background:linear-gradient(180deg,#252734,#171822);border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 50px rgba(0,0,0,.6);padding:24px 20px 18px;text-align:center;color:#f4f5f8;animation:cf86i .18s ease-out}@keyframes cf86i{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}#cf86 h4{margin:0;font-size:19px;font-weight:700;line-height:1.3}#cf86 p{margin:8px 0 0;color:#c4c7d2;font-size:14.5px;line-height:1.45}#cf86 .r{display:flex;gap:10px;margin-top:20px}#cf86 button{flex:1;padding:13px;border-radius:99px;border:1px solid rgba(255,255,255,.22);background:none;color:#fff;font-size:15px;font-weight:600;font-family:inherit}#cf86 button.y{background:linear-gradient(180deg,#fff,#c9ced8);color:#0a0c12;border-color:#fff}#cf86 button.y.red{background:#ff5f5f;color:#fff;border-color:#ff5f5f}";
document.head.appendChild(st);
var PASS=0;
function box(title,sub,okl,red,cancel,onok){
var o=document.getElementById("cf86");if(o)o.remove();
var d=document.createElement("div");d.id="cf86";
var c=document.createElement("div");c.className="c";
var h=document.createElement("h4");h.textContent=title;c.appendChild(h);
if(sub){var p=document.createElement("p");p.textContent=sub;c.appendChild(p)}
var r=document.createElement("div");r.className="r";
function end(){d.remove()}
if(cancel){var n=document.createElement("button");n.textContent="Batal";n.onclick=end;r.appendChild(n)}
var y=document.createElement("button");y.className="y"+(red?" red":"");y.textContent=okl;y.onclick=function(){end();if(onok)onok()};r.appendChild(y);
c.appendChild(r);d.appendChild(c);if(cancel)d.onclick=function(e){if(e.target===d)end()};
document.body.appendChild(d)}
window.confirm=function(m){
if(PASS){PASS=0;return true}
m=String(m||"Yakin?");
var ev=window.event,t=ev&&ev.target,ty=ev&&ev.type||"click";
var del=/^(Hapus|Blokir|Keluar|Reset)/i.test(m);
var sub=/^Hapus/i.test(m)?"Tindakan ini tidak bisa dibatalkan.":"";
box(m,sub,/^Hapus/i.test(m)?"Hapus":/^Blokir/i.test(m)?"Blokir":/^Keluar/i.test(m)?"Keluar":"Ya, lanjut",del,true,function(){
if(!t)return;PASS=1;try{if(ty==="click"&&t.click)t.click();else t.dispatchEvent(new Event(ty,{bubbles:true,cancelable:true}))}catch(e){}PASS=0});
return false};
window.alert=function(m){box(String(m||""),"","Oke",false,false,null)};
})();

</script>`);
