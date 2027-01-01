// Menu samping bisa digeser
ADDON.unshift(`<script>
(function(){
if(window.__dr122)return;window.__dr122=1;
var CSS="#drawer{overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}#drawer::-webkit-scrollbar{width:0}#drawer>*{flex:none!important}#drawer .nav{margin-bottom:14px}#drawer #hist{flex:none!important;overflow:visible!important;max-height:none!important;min-height:0!important;margin:0 -4px;padding:0 4px 8px}#drawer .foot{margin-top:10px}";
var st=document.createElement("style");st.id="css122";st.textContent=CSS;document.head.appendChild(st);
})();
</script>`);
