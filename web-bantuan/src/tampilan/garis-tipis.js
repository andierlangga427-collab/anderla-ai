// Garis tipis
if (!globalThis.__h140 && typeof page === "function") {
  globalThis.__h140 = 1;
  {
    const TITIK140 = (() => {
      const S = 14,
        N = 420;
      let c = "";
      for (let j = 0, y = 4; y < N; j++, y += S) {
        for (let x = 4 + (j % 2) * (S / 2); x < N; x += S) {
          const d = Math.sqrt(x * x + y * y) / 400;
          const r = (1 - d) * 4.4;
          if (r >= 0.6) c += "<circle cx='" + x + "' cy='" + y + "' r='" + r.toFixed(1) + "'/>";
        }
      }
      const svg =
        "<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><g fill='#3b82f6' fill-opacity='.3'>" +
        c +
        "</g></svg>";
      return (
        ':root{--bg140:url("data:image/svg+xml,' +
        encodeURIComponent(svg) +
        '"),radial-gradient(circle at 0 0,rgba(37,99,235,.2),rgba(37,99,235,0) 440px)}'
      );
    })();

    const CSS140 =
      "html[data-tema] body{background-image:var(--bg140)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:420px 420px,100% 100%!important}html[data-tema] a,html[data-tema] button{box-shadow:none!important}";
    const H_PAGE140 = page;
    // @ts-ignore
    page = function (/** @type {string} */ html) {
      return Promise.resolve(H_PAGE140(html)).then((/** @type {any} */ r) =>
        r.text().then((/** @type {string} */ t) => {
          if (t.indexOf('id="s140"') < 0 && t.indexOf("</head>") >= 0) {
            t = t
              .replace(/box-shadow:0 [2-5]px 0 var\(--(?:ln|line|ac|ac2)\)/g, "box-shadow:none")
              .replace(/#e5e7eb/g, "rgba(9,9,11,.075)")
              .replace(/#27272a/g, "rgba(255,255,255,.085)")
              .replace("</head>", () => '<style id="s140">' + TITIK140 + CSS140 + "</style></head>");
          }
          return new Response(t, { status: r.status, headers: r.headers });
        }),
      );
    };
  }
}
