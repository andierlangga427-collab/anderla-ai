// Peta ancaman dan panel Cloudflare
let SEC93_CF = { t: 0, d: null };
async function sec93Gql(env, query, vars) {
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.CF_API_TOKEN,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables: vars }),
  });
  let j = null;
  try {
    j = await r.json();
  } catch (e) {}
  if (!r.ok && !j) throw new Error("HTTP " + r.status);
  if (j && j.errors && j.errors.length) throw new Error(String(j.errors[0].message || "error").slice(0, 160));
  const z = j && j.data && j.data.viewer && j.data.viewer.zones && j.data.viewer.zones[0];
  if (!z) throw new Error("Zone tidak ditemukan. Periksa CF_ZONE_ID dan izin token.");
  return z;
}
async function sec93Cf(env, db) {
  const now = Date.now();
  if (SEC93_CF.d && now - SEC93_CF.t < 55000) return SEC93_CF.d;
  const end = new Date(now).toISOString().replace(/\.\d+Z$/, "Z");
  const start = new Date(now - 86400000).toISOString().replace(/\.\d+Z$/, "Z");
  const vars = { z: String(env.CF_ZONE_ID), a: start, b: end };
  const out = { ok: true, total: 0, fw: { n: 0, actions: {}, ips: [] }, top: [], e1: "", e2: "" };
  try {
    const z = await sec93Gql(
      env,
      "query($z:string,$a:Time,$b:Time){viewer{zones(filter:{zoneTag:$z}){fw:firewallEventsAdaptive(filter:{datetime_geq:$a,datetime_leq:$b},limit:300,orderBy:[datetime_DESC]){action clientIP clientCountryName clientRequestPath datetime source}}}}",
      vars,
    );
    const ev = z.fw || [];
    out.fw.n = ev.length;
    const m = {};
    const hourAgo = now - 3600000;
    ev.forEach((e) => {
      out.fw.actions[e.action] = (out.fw.actions[e.action] || 0) + 1;
      const k = e.clientIP;
      if (!m[k])
        m[k] = {
          ip: k,
          country: e.clientCountryName || "",
          n: 0,
          h: 0,
          action: e.action,
          path: e.clientRequestPath || "",
        };
      m[k].n++;
      if (Date.parse(e.datetime) >= hourAgo) m[k].h++;
    });
    out.fw.ips = Object.keys(m)
      .map((k) => m[k])
      .sort((x, y) => y.n - x.n)
      .slice(0, 8);
    if (db) {
      let any = false;
      for (const x of out.fw.ips) {
        if (x.h < 15 || !secIpOk(x.ip)) continue;
        const had = await db
          .prepare("SELECT 1 AS y FROM sec_events WHERE ip = ?1 AND kind = 'banjir' AND at >= ?2 LIMIT 1")
          .bind(x.ip, secNow() - 1800)
          .first();
        if (had) continue;
        await db
          .prepare(
            "INSERT INTO sec_events (at, kind, ip, country, city, lat, lon, actor, detail) VALUES (?1,'banjir',?2,?3,'',NULL,NULL,'cloudflare',?4)",
          )
          .bind(
            secNow(),
            x.ip,
            String(x.country || "").slice(0, 2),
            ("Cloudflare menindak " + x.h + " permintaan/jam (" + x.action + ")").slice(0, 150),
          )
          .run();
        any = true;
      }
      if (any) {
        try {
          await secScan(env, true);
        } catch (e) {}
      }
    }
  } catch (e) {
    out.e1 = String(e && e.message ? e.message : e).slice(0, 160);
  }
  try {
    const z2 = await sec93Gql(
      env,
      "query($z:string,$a:Time,$b:Time){viewer{zones(filter:{zoneTag:$z}){tot:httpRequestsAdaptiveGroups(filter:{datetime_geq:$a,datetime_leq:$b},limit:1){count} top:httpRequestsAdaptiveGroups(filter:{datetime_geq:$a,datetime_leq:$b},limit:8,orderBy:[count_DESC]){count dimensions{clientIP clientCountryName}}}}}",
      vars,
    );
    out.total = (z2.tot && z2.tot[0] && z2.tot[0].count) || 0;
    out.top = (z2.top || []).map((t) => ({
      ip: t.dimensions.clientIP,
      country: t.dimensions.clientCountryName || "",
      n: t.count,
    }));
  } catch (e) {
    out.e2 = String(e && e.message ? e.message : e).slice(0, 160);
  }
  SEC93_CF = { t: now, d: out };
  return out;
}
const SEC93_API0 = api;
// @ts-ignore
api = async function (request, env, url) {
  const p = url.pathname;
  if (p === "/api/sec/cf") {
    if (request.headers.get("X-Admin") !== "1") return send({ error: "Permintaan ditolak" }, 403);
    const ip = request.headers.get("CF-Connecting-IP") || "x";
    if (!hit("sec:" + ip, 200, 60000)) return send({ error: "Terlalu cepat. Tunggu sebentar." }, 429);
    const a = await authenticate(request, env);
    if (!a) return send({ error: "Belum masuk" }, 401);
    const out = (d, st = 200) => send(d, st, a.set);
    if (!env.CF_API_TOKEN || !env.CF_ZONE_ID) return out({ setup: true });
    try {
      return out(await sec93Cf(env, secDb(env)));
    } catch (e) {
      return out({ ok: false, e1: "Gagal memuat Cloudflare" });
    }
  }
  const res = await SEC93_API0(request, env, url);
  if (p === "/api/sec/status" && res.status === 200) {
    try {
      const db = secDb(env);
      const d = await res.clone().json();
      if (db && d && Array.isArray(d.geo)) {
        const now = secNow(),
          since = now - 86400;
        const r = await db
          .prepare(
            "SELECT ROUND(lat, 1) AS lat, ROUND(lon, 1) AS lon, MAX(country) AS country, MAX(city) AS city, COUNT(*) AS n, SUM(CASE WHEN kind = 'login_ok' THEN 0 ELSE 1 END) AS bad FROM sec_events WHERE at >= ?1 AND lat IS NOT NULL AND (kind = 'login_ok' OR (ip NOT IN (SELECT ip FROM sec_block WHERE until > ?2) AND ip NOT IN (SELECT ip FROM sec_incidents WHERE status IN ('ditangani','selesai') AND sim = 0))) GROUP BY ROUND(lat, 1), ROUND(lon, 1) ORDER BY n DESC LIMIT 60",
          )
          .bind(since, now)
          .all();
        d.geo = ((r && r.results) || []).concat(d.geo.filter((g) => g.sim));
        const h = new Headers(res.headers);
        h.delete("content-length");
        return new Response(JSON.stringify(d), { status: res.status, headers: h });
      }
    } catch (e) {}
  }
  return res;
};
(function () {
  var X = `var CF93=null,CF93T=0,CF93B=false;
function cf93fmt(n){n=+n||0;return n>=1000000?(n/1000000).toFixed(1)+"jt":n>=1000?(n/1000).toFixed(1)+"rb":""+n}
function cf93row(x,lab){return '<div class="loc"><span>'+esc(x.ip)+' '+esc(x.country||"")+'<br><small style="opacity:.7">'+esc(lab)+'</small></span>'+((window.__bl93||{})[x.ip]?'<span class="bl">[diblokir]</span>':'<button class="lb81" type="button" data-ip="'+esc(x.ip)+'" data-k="cloudflare">Blokir</button>')+'</div>'}
function cf93html(c){
if(c.setup)return '<div class="none">Belum disambungkan ke Cloudflare. Buat token "Read analytics and logs", lalu simpan Secret CF_API_TOKEN dan CF_ZONE_ID di worker admin (lihat langkah 93).</div>';
if(c.ok===false)return '<div class="none">'+esc(c.e1||"Gagal memuat")+'</div>';
var h='<div class="cfk"><div class="gn"><b>'+cf93fmt(c.total)+'</b><small>Permintaan 24 jam</small></div><div class="'+(c.fw.n?"rd":"gn")+'"><b>'+cf93fmt(c.fw.n)+'</b><small>Ditindak Cloudflare</small></div></div>';
if(c.e1||c.e2)h+='<div class="none">Cloudflare menjawab: '+esc(c.e1||c.e2)+'</div>';
var ac=Object.keys(c.fw.actions||{}).map(function(k){return k+" "+c.fw.actions[k]}).join(" - ");
if(c.fw.ips.length){h+='<div class="sc" style="margin:10px 0 4px">Diblokir / ditantang Cloudflare'+(ac?' ('+esc(ac)+')':'')+'</div>';c.fw.ips.forEach(function(x){h+=cf93row(x,x.n+"x - "+x.action+(x.path?" - "+x.path.slice(0,28):""))})}
else if(!c.e1)h+='<div class="none">Cloudflare tidak menindak apa pun dalam 24 jam.</div>';
if(c.top.length){h+='<div class="sc" style="margin:12px 0 4px">IP terbanyak</div>';c.top.slice(0,5).forEach(function(x){h+=cf93row(x,cf93fmt(x.n)+" permintaan")})}
return h}
function cf93(){var e=$("cf93");if(!e)return;if(!document.getElementById("css93")){var st=document.createElement("style");st.id="css93";st.textContent=".cfk{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px}.cfk div{padding:12px 8px;border-radius:14px;background:rgba(255,255,255,.05);text-align:center}.cfk b{display:block;font-size:21px}.cfk small{opacity:.7;font-size:11.5px}.cfk .rd b{color:#ff6b78}.cfk .gn b{color:#35e0a1}";document.head.appendChild(st)}
if(CF93)e.innerHTML=cf93html(CF93);
if(CF93B||Date.now()-CF93T<55000)return;CF93B=true;
api("/api/sec/cf").then(function(r){CF93=r;CF93T=Date.now();var e2=$("cf93");if(e2)e2.innerHTML=cf93html(r)}).catch(function(){var e2=$("cf93");if(e2&&!CF93)e2.innerHTML='<div class="none">Gagal memuat data Cloudflare.</div>'}).then(function(){CF93B=false})}
setInterval(cf93,60000);
`;
  var P = [
    [
      "kartu",
      `h+='<div class="sc">Sensor</div>`,
      `h+='<div class="sc">Cloudflare (24 jam)</div><div class="cd" id="cf93"><div class="none">Memuat...</div></div>';h+='<div class="sc">Sensor</div>`,
    ],
    [
      "panggil",
      `drawMap($("mp81"),d.geo);`,
      `window.__bl93={};d.blokir.forEach(function(b){window.__bl93[b.ip]=1});drawMap($("mp81"),d.geo);cf93();`,
    ],
    ["fungsi", `function drawMap(cv,geo){`, X + `function drawMap(cv,geo){`],
    [
      "peta",
      `if(!gg.length)h+='<div class="none">Belum ada kejadian yang tercatat dengan lokasi.</div>';`,
      `if(!gg.length)h+='<div class="none">Tidak ada ancaman aktif. IP yang sudah diblokir atau diarsipkan tidak ditampilkan di sini.</div>';`,
    ],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("cf93") >= 0) continue;
    var t = s,
      miss = [];
    for (var k = 0; k < P.length; k++) {
      if (t.indexOf(P[k][1]) < 0) {
        miss.push(P[k][0]);
        continue;
      }
      t = t.split(P[k][1]).join(P[k][2]);
    }
    if (miss.length) {
      bad = bad.concat(miss);
      continue;
    }
    ADMIN_ADDON[i] = t;
    ok++;
  }
  if (!ok) ADMIN_ADDON.push("console.warn('langkah93 gagal: " + bad.join(",") + "')");
})();
