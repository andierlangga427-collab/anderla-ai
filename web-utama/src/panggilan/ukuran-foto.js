// Ukuran foto di layar panggilan
(function () {
  var CSS = `#cl91 .cav{width:124px;height:124px;padding:4px}
#cl91 .cav .av{font-size:50px;border-width:4px}
#cl91.inc .cav{width:136px;height:136px}
#cl91.wait .cav:after,#cl91.inc .cav:after{inset:-8px;border-width:2px}
#cl91.inc h2{font-size:30px;margin-top:4vh}`;
  var ok = 0;
  for (var i = 0; i < ADDON.length; i++) {
    var s = ADDON[i];
    if (s.indexOf("function callMsg91(") < 0 || s.indexOf("cav97b") >= 0) continue;
    ADDON[i] = s.replace("</style>", function () {
      return "/*cav97b*/" + CSS + "</style>";
    });
    ok++;
  }
  if (!ok) ADDON.push("<script>console.warn('langkah97b gagal')</script>");
})();
