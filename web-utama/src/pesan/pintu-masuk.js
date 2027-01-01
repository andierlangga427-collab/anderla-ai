// Pintu masuk pesan dari AI Chat
ADDON.push(`<style>
.ngm .ngb{padding:13px 19px 9px;border-radius:28px;line-height:1.4}
.ngm .ngb.a{border-bottom-left-radius:9px;background:linear-gradient(180deg,rgba(62,66,82,.88),rgba(22,24,36,.92));border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 3px 5px rgba(255,255,255,.12),inset 0 -5px 9px rgba(0,0,0,.32),0 6px 16px rgba(0,0,0,.4)}
.ngm .ngb.u{border-bottom-right-radius:9px;background:linear-gradient(180deg,#f6f6f8,#b9bcc6);box-shadow:inset 0 3px 5px rgba(255,255,255,.8),inset 0 -5px 9px rgba(0,0,0,.18),0 6px 16px rgba(0,0,0,.4)}
.ngh .nga,.ngh .ngt{cursor:pointer}
</style><script>
(function(){
if(window.__d83)return;window.__d83=1;
document.addEventListener("click",function(e){
var t=e.target;if(!t||!t.closest)return;
if(t.closest("#ngb .nga")||t.closest("#ngb .ngt")){
if(window.openPesan){e.stopImmediatePropagation();e.preventDefault();window.openPesan()}return}
if(t.closest("#ms83 .row.ai")){window.__fm83=1;setTimeout(function(){window.__fm83=0},700)}},true);
var oc=window.openChat;
if(typeof oc==="function"){window.openChat=function(){
if(window.__fm83&&window.openNgobrol){window.__fm83=0;return window.openNgobrol()}
return oc.apply(this,arguments)}}
})();
</script>`);
