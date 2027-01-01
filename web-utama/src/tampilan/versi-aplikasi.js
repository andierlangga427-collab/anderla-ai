// Tulisan versi aplikasi
// Nomor versi diatur di APP_VERSI di bawah (dinaikkan tiap paket tambalan).
// Kalau di Cloudflare ditambahkan binding "Version metadata" bernama CF_VERSION_METADATA,
const APP_VERSI = "2.0";
HOOKS.unshift(async (request, env, url) => {
  if (url.pathname !== "/api/versi" || request.method !== "GET") return null;
  let id = "";
  let waktu = "";
  try {
    const m = env.CF_VERSION_METADATA;
    if (m) {
      id = String(m.id || "").slice(0, 8);
      waktu = String(m.timestamp || "");
    }
  } catch (e) {}
  return new Response(JSON.stringify({ v: APP_VERSI, id: id, waktu: waktu }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
});
ADDON.push(`<style id="vrcss76">
                                          .vr76{margin:14px 0 4px;text-align:center;font-size:12.5px;color:var(--muted);line-height:1.5}
                                          </style><script>
                                          (function(){
                                          if(window.__vr76)return;window.__vr76=1;
                                          function g(i){return document.getElementById(i)}
                                          var teks=null;
                                          async function ambil(){
                                          if(teks)return teks;
                                          try{
                                          var r=await fetch("/api/versi",{cache:"no-store"});
                                          var d=await r.json();
                                          var t="Anderla AI versi "+d.v;
                                          if(d.waktu){
                                          var w=new Date(d.waktu);
                                          if(!isNaN(w.getTime())){
                                          t+=" - diperbarui "+w.toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",timeZone:"Asia/Makassar"})+" WITA"}}
                                          if(d.id)t+=" ("+d.id+")";
                                          teks=t}catch(e){teks="Anderla AI"}
                                          return teks}
                                          async function pasang(){
                                          var st=g("prSet");if(!st)return false;
                                          if(st.querySelector(".vr76"))return true;
                                          var d=document.createElement("div");d.className="vr76";d.textContent="Memuat versi...";
                                          st.appendChild(d);
                                          d.textContent=await ambil();
                                          return true}
                                          var c=0,iv=setInterval(function(){c++;pasang().then(function(ok){if(ok)clearInterval(iv)});if(c>60)clearInterval(iv)},700);
                                          })();
                                          </script>`);
