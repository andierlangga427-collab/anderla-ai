// Ikon masukan
if (typeof ADMIN_ADDON !== "undefined") {
  ADMIN_ADDON.push(`<style>
#mk111{position:fixed;right:12px;bottom:92px;z-index:99998;width:52px;height:52px;border-radius:50%;border:0;background:#25d366;color:#04210f;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer;text-decoration:none;display:flex;align-items:center;justify-content:center}
#mk111 small{position:absolute;bottom:-14px;font-size:10px;color:#9aa3b8;white-space:nowrap}
</style><script>
(function(){
if(window.__mk111)return;window.__mk111=1;
function add(){if(document.getElementById("mk111")||!document.body)return;
var a=document.createElement("a");a.id="mk111";a.href="https://support.anderla-help.my.id/kelola";a.target="_blank";a.rel="noopener";a.title="Masukan pengguna";a.setAttribute("aria-label","Masukan pengguna");
a.textContent=String.fromCharCode(9993);document.body.appendChild(a)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();
setTimeout(add,1500);
})();
</script>`);
}
