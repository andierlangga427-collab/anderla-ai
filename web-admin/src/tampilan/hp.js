// Tampilan HP
if (!globalThis.__x133b) {
  globalThis.__x133b = true;

  // 1) Buang potongan lama yang membuat error di halaman (memang tidak pernah jalan).
  for (let i = ADMIN_ADDON.length - 1; i >= 0; i--)
    if (/^\s*</.test(String(ADMIN_ADDON[i]))) ADMIN_ADDON.splice(i, 1);

  // 2) Catatan "banjir" salah dari sebelum perbaikan (31 permintaan/10 detik) tidak lagi memicu blokir otomatis.
  if (typeof secUpsert === "function" && typeof SEC88_AUTO !== "undefined") {
    const UP133 = secUpsert;
    // @ts-ignore
    secUpsert = async function (env, x) {
      let skip = false;
      try {
        const db = secDb(env);
        if (db && x && x.kind === "Banjir permintaan (DoS)") {
          const real = await db
            .prepare(
              "SELECT 1 AS y FROM sec_events WHERE ip = ?1 AND kind = 'banjir' AND at >= ?2 AND COALESCE(detail,'') <> '31 permintaan/10 detik' LIMIT 1",
            )
            .bind(x.ip, secNow() - 86400)
            .first();
          skip = !real;
        }
      } catch (e) {}
      const k = skip ? SEC88_AUTO.indexOf("Banjir permintaan (DoS)") : -1;
      if (k >= 0) SEC88_AUTO.splice(k, 1);
      try {
        return await UP133(env, x);
      } finally {
        if (k >= 0) SEC88_AUTO.push("Banjir permintaan (DoS)");
      }
    };
  }

  // 3) Tampilan: kartu pengguna tidak melebar keluar layar, tulisan di kotak teks terbaca, angka grafik tidak dobel.
  ADMIN_ADDON.push(`(function(){
if(window.__x133)return;window.__x133=1;
var st=document.createElement("style");
st.textContent="textarea{color:#eef2ff}.lst{grid-template-columns:minmax(0,1fr)!important}.lst>*{min-width:0}@media(min-width:900px){.lst{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}}";
document.head.appendChild(st);
function rapikan(){
var s=document.querySelectorAll(".cv svg");
for(var i=0;i<s.length;i++){
var t=s[i].querySelectorAll("text"),seen={},n;
for(n=t.length-1;n>=0;n--){
if(t[n].getAttribute("text-anchor")!=="end")continue;
var v=t[n].textContent;
if(v==="0")continue;
if(seen[v]){if(t[n].style.display!=="none")t[n].style.display="none"}else seen[v]=1}}}
var q=0;
new MutationObserver(function(){if(q)return;q=1;setTimeout(function(){q=0;rapikan()},60)}).observe(document.body,{childList:true,subtree:true});
rapikan();
})();`);
}
