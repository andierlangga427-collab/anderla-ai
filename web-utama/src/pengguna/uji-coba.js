// Masa uji coba akses penuh
// Selama uji coba aktif: kuota harian pengguna = kuota Plus dan fitur Go/Plus terbuka.
// Paket asli, login, dan Supabase tidak diubah. Lama hari diatur dari web admin (menu Uji Coba).
let TRIAL_C = { t: 0, v: null };
async function trialInfo(env) {
  const now = Date.now();
  if (TRIAL_C.v && now - TRIAL_C.t < 20000) return TRIAL_C.v;
  let v = { active: false, days: 0, start: 0, end: 0, left: 0 };
  try {
    if (env && env.DB && typeof env.DB.prepare === "function") {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER)",
      ).run();
      const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'trial'").first();
      if (r && r.v) {
        const o = JSON.parse(r.v);
        const days = parseInt(o.days, 10) || 0;
        const start = Number(o.start) || 0;
        const end = start + days * 86400000;
        v.days = days;
        if (days > 0 && start > 0 && end > now)
          v = { active: true, days, start, end, left: Math.ceil((end - now) / 86400000) };
      }
    }
  } catch (e) {}
  TRIAL_C = { t: now, v };
  return v;
}
{
  const planLimit113 = planLimit;
  // @ts-ignore
  planLimit = async function (request, env) {
    try {
      const t = await trialInfo(env);
      if (t.active && (request.headers.get("Authorization") || "")) {
        return PLAN_TABLE.v && PLAN_TABLE.v.plus > 0 ? PLAN_TABLE.v.plus : PLAN_DEFAULT.plus;
      }
    } catch (e) {}
    return planLimit113(request, env);
  };
}
{
  const SEEN = new WeakSet();
  const selfT = async (request, env, url) => {
    try {
      const p = url.pathname;
      if (p === "/api/trial" && request.method === "GET") {
        const t = await trialInfo(env);
        return new Response(JSON.stringify({ active: t.active, left: t.left, end: t.end, days: t.days }), {
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        });
      }
      if (request.method !== "GET" || p.indexOf("/sb/rest/v1/subscriptions") !== 0) return null;
      if (SEEN.has(request)) return null;
      const t = await trialInfo(env);
      if (!t.active) return null;
      SEEN.add(request);
      let res = null;
      for (const h of HOOKS) {
        if (h === selfT) continue;
        const r = await h(request, env, url);
        if (r) {
          res = r;
          break;
        }
      }
      if (!res) res = await route(request, env, url);
      if (!res || res.status === 401 || res.status === 403 || res.status >= 500) return res;
      try {
        const arr = JSON.parse(await res.clone().text());
        if (
          Array.isArray(arr) &&
          arr[0] &&
          arr[0].plan === "plus" &&
          new Date(arr[0].expires_at).getTime() > t.end
        )
          return res;
      } catch (e) {}
      return new Response(JSON.stringify([{ plan: "plus", expires_at: new Date(t.end).toISOString() }]), {
        status: 200,
        headers: { "content-type": "application/json", "cache-control": "no-store" },
      });
    } catch (e) {
      return null;
    }
  };
  HOOKS.unshift(selfT);
}
ADDON.push(`<script>
(function(){
if(window.__tr113)return;window.__tr113=1;
var T=null;
function fix(){
var b=document.getElementById("pbadge");
if(!b||!T)return;
if(b.textContent.indexOf("Uji Coba")>=0)return;
b.textContent="";
b.appendChild(document.createTextNode("Uji Coba: "));
var x=document.createElement("b");x.textContent="Akses penuh";b.appendChild(x);
b.appendChild(document.createTextNode(" (sisa "+T.left+" hari)"));
b.className="pbadge pro"}
fetch("/api/trial").then(function(r){return r.json()}).then(function(d){if(d&&d.active){T=d;fix();try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}}}).catch(function(){});
})();
</script>`);
