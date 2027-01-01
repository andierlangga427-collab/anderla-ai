// Daftar IP terblokir
ADMIN_ADDON.push(`(function(){
if(window.__pd126)return;window.__pd126=1;
function sembunyi(e){if(e&&e.style.display!=="none")e.style.display="none"}
function rapikan(){
var sc=document.querySelectorAll(".sc");
for(var i=0;i<sc.length;i++){if(sc[i].textContent==="IP diblokir"){sembunyi(sc[i]);var n=sc[i].nextElementSibling;if(n&&n.classList.contains("cd"))sembunyi(n)}}
var bl=document.querySelectorAll(".loc span.bl");
for(var k=0;k<bl.length;k++){if(bl[k].textContent==="[diblokir]")sembunyi(bl[k].closest(".loc"))}
}
new MutationObserver(rapikan).observe(document.body,{childList:true,subtree:true,characterData:true});
rapikan();
})();`);
