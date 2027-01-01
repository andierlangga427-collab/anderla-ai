// Menu titik tiga
(function () {
  var P = [
    ["klik", `$("c83m").onclick=chatMenu;`, `$("c83m").onclick=chatPop87;`],
    [
      "hook",
      `window.MS.ask=ask86;window.__ms86=1;`,
      `window.MS.ask=ask86;window.__ms86=1;
IC.ban=S('<circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/>');
function chatPop87(e){
if(e)e.stopPropagation();
var o=$("pm87");if(o){popX87();return}
if(!cur)return;var p=cur;
var sc=el("div","pscrim");sc.id="ps87";sc.onclick=popX87;
var m=el("div","amen pop");m.id="pm87";
function it(l,ic,fn,cls){var b=el("button",cls||"");b.innerHTML="<span>"+l+"</span>"+ic;b.onclick=function(ev){ev.stopPropagation();popX87();fn()};m.appendChild(b)}
it("Lihat profil",IC.user,function(){openSheet(p,"teman")});
it("Pesan berbintang",IC.star,function(){starList()});
it("Hapus dari kontak",IC.trash,async function(){if(!(await ask86("Hapus dari kontak?","Riwayat chat tidak akan tampil lagi di layarmu.","Hapus")))return;try{await rpc("chat_remove",{p_other:p.user_id});closeSheet();hb();loadInbox()}catch(x){toast(x.message)}},"red");
it("Laporkan",IC.x,function(){reportUser(p)},"red");
it("Blokir",IC.ban,function(){blockUser(p)},"red");
$("v83c").appendChild(sc);$("v83c").appendChild(m)}
function popX87(){var a=$("pm87"),b=$("ps87");if(a)a.remove();if(b)b.remove()}
`,
    ],
    ["tutup", `function show(v){`, `function show(v){popX87();`],
  ];
  var CSS = `#ms83 .pscrim{position:absolute;inset:0;z-index:7;background:transparent}
#ms83 .amen.pop{z-index:8;left:auto;right:10px;top:calc(env(safe-area-inset-top) + 58px);bottom:auto;width:246px;transform-origin:top right;animation:pop87 .16s ease-out;background:linear-gradient(180deg,#262836,#1b1d29)}
@keyframes pop87{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
`;
  var bad = [],
    ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("window.__ms86=1;") < 0 || s.indexOf("chatPop87") >= 0) continue;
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
    t = t.replace("</style>", function () {
      return CSS + "</style>";
    });
    ADDON[i] = t;
    ok++;
  }
  if (!ok) ADDON.push("<script>console.warn('langkah87a gagal: " + bad.join(",") + "')</script>");
})();
