// Tombol blokir di log
(function () {
  var P = [
    [
      "css",
      `.s81 .term .t{color:#6f7da8}"`,
      `.s81 .term .t{color:#6f7da8}"
+".s81 .lb81{margin-left:8px;padding:3px 12px;border-radius:9px;border:1px solid rgba(255,90,110,.6);background:rgba(255,38,56,.14);color:#ff9aa5;font:inherit;font-size:12px}.s81 .lb81:active{background:rgba(255,38,56,.3)}.s81 .term .bl{color:#ff8a94}"`,
    ],
    [
      "baris",
      `d.feed.forEach(function(f){var k=KL[f.kind]||["o",f.kind];`,
      `var BL81={};d.blokir.forEach(function(x){BL81[x.ip]=1});d.feed.forEach(function(f){var k=KL[f.kind]||["o",f.kind];`,
    ],
    [
      "tombol",
      `esc(f.ip)+' '+esc(f.country||"")+(f.actor`,
      `esc(f.ip)+' '+esc(f.country||"")+(f.ip&&f.ip!=="-"&&f.ip!=="x"?(BL81[f.ip]?' <span class="bl">[diblokir]</span>':' <button class="lb81" type="button" data-ip="'+esc(f.ip)+'" data-k="'+esc(f.kind)+'">Blokir</button>'):"")+(f.actor`,
    ],
    [
      "klik",
      `function blokir(i){`,
      `document.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest(".lb81"):null;if(b){e.preventDefault();blokir({ip:b.getAttribute("data-ip"),kind:b.getAttribute("data-k")||"log"})}});
function blokir(i){`,
    ],
    [
      "teks",
      `Alamat ini tidak bisa lagi masuk ke web admin. Pilih lama blokir.`,
      `Alamat ini tidak bisa lagi membuka web admin maupun web utama Anderla AI. Pilih lama blokir.`,
    ],
  ];
  var ok = 0,
    bad = [];
  for (var i = 0; i < ADMIN_ADDON.length; i++) {
    var s = ADMIN_ADDON[i];
    if (s.indexOf("window.__sek81=1") < 0 || s.indexOf("lb81") >= 0) continue;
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
  if (!ok) ADMIN_ADDON.push("console.warn('langkah87d gagal: " + bad.join(",") + "')");
})();
