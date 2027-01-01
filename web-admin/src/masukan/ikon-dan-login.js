// Ikon masukan dan tampilan login
if (typeof ADMIN_ADDON !== "undefined") {
  ADMIN_ADDON.push(`<style>
body{background:radial-gradient(900px 500px at 85% -10%,#2a1b6e 0%,transparent 60%),radial-gradient(800px 500px at -10% 40%,#12306b 0%,transparent 55%),#070a18 !important}
form,.login,.card,[class*=login],[class*=card]{border-radius:24px}
input{border-radius:14px !important;border:1px solid rgba(139,123,255,.35) !important;background:rgba(5,6,20,.75) !important;color:#eceaff !important;transition:box-shadow .2s,border-color .2s}
input:focus{outline:none !important;border-color:#8b7bff !important;box-shadow:0 0 0 3px rgba(139,123,255,.28) !important}
button[type=submit],form button{background:linear-gradient(90deg,#6ea0ff,#8b7bff) !important;box-shadow:0 8px 24px rgba(110,160,255,.35) !important;font-weight:700 !important}
h1{letter-spacing:.02em}
#mk111{position:fixed;right:12px;bottom:92px;z-index:99998;width:52px;height:52px;border-radius:50%;background:#25d366;color:#04210f;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.45);text-decoration:none;display:flex;align-items:center;justify-content:center}
</style><script>
(function(){
if(window.__mk111)return;window.__mk111=1;
function add(){if(document.getElementById("mk111")||!document.body)return;
var a=document.createElement("a");a.id="mk111";a.href="https://support.anderla-help.my.id/admin";a.target="_blank";a.rel="noopener";a.title="Masukan pengguna";a.setAttribute("aria-label","Masukan pengguna");
a.textContent=String.fromCharCode(9993);document.body.appendChild(a)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();
setTimeout(add,1500);
})();
</script>`);
}
